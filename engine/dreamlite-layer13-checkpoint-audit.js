(() => {
"use strict";

/*
 * DreamLite Layer 13 Checkpoint Audit
 * Version 1.0.0
 *
 * READ ONLY:
 * - 不执行 GPU
 * - 不写入 IndexedDB
 * - 不删除或覆盖检查点
 * - 检查 Layer 1 / 12 / 13 / 14
 */

const VERSION = "1.0.0";
const DB_NAME = "dreamlite-layer-state-v1";
const STORE_NAME = "states";
const HIDDEN_SIZE = 2048;

let running = false;

const $ = id => document.getElementById(id);

function log(message) {
    const line =
        new Date().toLocaleTimeString() +
        " | L13 CHECKPOINT AUDIT | " +
        message;

    console.log(line);

    const box = $("dreamliteCheckpointAuditLog");

    if (box) {
        box.textContent +=
            (box.textContent ? "\n" : "") + line;

        box.scrollTop = box.scrollHeight;
    }
}

function assert(condition, message) {
    if (!condition) {
        throw new Error(message);
    }
}

function openReadOnlyDB() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME);

        request.onupgradeneeded = () => {
            request.transaction.abort();
            reject(
                new Error(
                    "数据库不存在或版本异常。为防止修改数据，审计已停止。"
                )
            );
        };

        request.onsuccess = () => {
            const db = request.result;

            if (!db.objectStoreNames.contains(STORE_NAME)) {
                db.close();
                reject(
                    new Error("找不到检查点数据表：" + STORE_NAME)
                );
                return;
            }

            resolve(db);
        };

        request.onerror = () => {
            reject(request.error || new Error("IndexedDB 打开失败"));
        };

        request.onblocked = () => {
            reject(new Error("IndexedDB 被其他操作阻塞"));
        };
    });
}

async function readAllRecords() {
    const db = await openReadOnlyDB();

    try {
        return await new Promise((resolve, reject) => {
            const tx = db.transaction(
                [STORE_NAME],
                "readonly"
            );

            const store = tx.objectStore(STORE_NAME);

            const request = store.getAll();

            request.onsuccess = () => {
                resolve(request.result || []);
            };

            request.onerror = () => {
                reject(request.error || new Error("读取记录失败"));
            };

            tx.onerror = () => {
                reject(tx.error || new Error("只读事务失败"));
            };
        });
    } finally {
        db.close();
    }
}

function toFloat32(record) {
    if (!record || !record.hiddenStates) {
        throw new Error("缺少 Hidden States");
    }

    const data = record.hiddenStates;

    if (data instanceof Float32Array) {
        return data;
    }

    if (data instanceof ArrayBuffer) {
        assert(
            data.byteLength % 4 === 0,
            "Hidden States 字节长度不是 Float32 对齐"
        );

        return new Float32Array(data);
    }

    if (ArrayBuffer.isView(data)) {
        assert(
            data.byteLength % 4 === 0,
            "TypedArray 字节长度异常"
        );

        return new Float32Array(
            data.buffer,
            data.byteOffset,
            data.byteLength / 4
        );
    }

    throw new Error("不支持的 Hidden States 数据类型");
}

function inspectRecord(record, expectedLayer) {
    assert(record, "检查点不存在");

    assert(
        Number(record.layerIndex) === expectedLayer,
        "层号不匹配，实际值：" + record.layerIndex
    );

    assert(
        record.key === "layer-" + expectedLayer,
        "检查点 Key 不匹配"
    );

    assert(
        Number(record.hiddenSize) === HIDDEN_SIZE,
        "Hidden Size 不等于 2048"
    );

    const seq = Number(record.sequenceLength);

    assert(
        Number.isInteger(seq) && seq > 0,
        "Sequence Length 无效"
    );

    const values = toFloat32(record);

    assert(
        values.length === seq * HIDDEN_SIZE,
        "Hidden States 长度与 Shape 不匹配"
    );

    if (Array.isArray(record.outputShape)) {
        assert(
            Number(record.outputShape[0]) === seq &&
            Number(record.outputShape[1]) === HIDDEN_SIZE,
            "Output Shape 与数据不匹配"
        );
    }

    assert(
        Array.isArray(record.tokenIds),
        "Token IDs 缺失"
    );

    assert(
        record.tokenIds.length === seq,
        "Token IDs 数量与 Token 数不匹配"
    );

    let nonzero = 0;
    let invalid = 0;
    let min = Infinity;
    let max = -Infinity;
    let sum = 0;

    for (let i = 0; i < values.length; i++) {
        const value = values[i];

        if (!Number.isFinite(value)) {
            invalid++;
            continue;
        }

        if (value !== 0) nonzero++;

        if (value < min) min = value;
        if (value > max) max = value;

        sum += value;
    }

    assert(
        invalid === 0,
        "Hidden States 存在 NaN 或 Infinity：" + invalid
    );

    assert(
        nonzero > 0,
        "Hidden States 全部为零"
    );

    return {
        layer: expectedLayer,
        valid: true,
        sequenceLength: seq,
        hiddenSize: HIDDEN_SIZE,
        elements: values.length,
        nonzero,
        min,
        max,
        mean: sum / values.length,
        tokenIds: record.tokenIds.slice(),
        version: record.version || "unknown",
        savedAt: record.savedAt || "unknown",
        ropeType: record.ropeType || "unknown",
        numericalParityVerified:
            record.numericalParityVerified === true,
        outputShape: record.outputShape || [
            seq,
            HIDDEN_SIZE
        ]
    };
}

function compareTokens(a, b) {
    if (!a || !b) return false;

    if (a.length !== b.length) return false;

    for (let i = 0; i < a.length; i++) {
        if (a[i] !== b[i]) return false;
    }

    return true;
}

function printLayer(result) {
    log(
        "PASS | Layer " + result.layer +
        " | Tokens=" + result.sequenceLength +
        " | Elements=" + result.elements
    );

    log(
        "STATS | Layer " + result.layer +
        " | NonZero=" + result.nonzero +
        " | Min=" + result.min +
        " | Max=" + result.max +
        " | Mean=" + result.mean
    );

    log(
        "META | Layer " + result.layer +
        " | Version=" + result.version +
        " | SavedAt=" + result.savedAt
    );

    log(
        "META | Layer " + result.layer +
        " | NumericalParityVerified=" +
        result.numericalParityVerified
    );
}

async function runAudit() {
    if (running) return;

    running = true;

    const button = $("dreamliteCheckpointAuditStart");

    if (button) button.disabled = true;

    const box = $("dreamliteCheckpointAuditLog");

    if (box) box.textContent = "";

    try {
        log("========== READ ONLY AUDIT START ==========");
        log("INFO | IndexedDB 只读模式");
        log("INFO | 不执行 GPU、不写入、不删除、不覆盖");

        const records = await readAllRecords();

        log(
            "PASS | IndexedDB 读取完成 | Records=" +
            records.length
        );

        const map = new Map();

        for (const record of records) {
            if (record && typeof record.key === "string") {
                map.set(record.key, record);
            }
        }

        const report = {
            version: VERSION,
            readOnly: true,
            database: DB_NAME,
            store: STORE_NAME,
            totalRecords: records.length,
            layers: {},
            tokenComparisons: {},
            extraKeys: [],
            canResumeLayer14: false
        };

        const targets = [1, 12, 13, 14];

        for (const layer of targets) {
            log("STEP | 检查 Layer " + layer);

            const record = map.get("layer-" + layer);

            if (!record) {
                report.layers[layer] = {
                    valid: false,
                    reason: "检查点不存在"
                };

                log("WARN | Layer " + layer + " 检查点不存在");
                continue;
            }

            try {
                const result = inspectRecord(record, layer);

                report.layers[layer] = result;

                printLayer(result);

            } catch (error) {
                report.layers[layer] = {
                    valid: false,
                    reason: error.message
                };

                log(
                    "FAIL | Layer " + layer +
                    " | " + error.message
                );
            }
        }

        log("STEP | 比较 Token IDs");

        const l1 = report.layers[1];
        const l12 = report.layers[12];
        const l13 = report.layers[13];

        if (l1 && l12 && l1.valid && l12.valid) {
            const same = compareTokens(
                l1.tokenIds,
                l12.tokenIds
            );

            report.tokenComparisons.layer1_layer12 = same;

            log(
                (same ? "PASS" : "FAIL") +
                " | Layer 1 / Layer 12 Token IDs"
            );
        } else {
            log("WARN | Layer 1 / 12 Token IDs 无法比较");
        }

        if (l12 && l13 && l12.valid && l13.valid) {
            const same = compareTokens(
                l12.tokenIds,
                l13.tokenIds
            );

            report.tokenComparisons.layer12_layer13 = same;

            log(
                (same ? "PASS" : "FAIL") +
                " | Layer 12 / Layer 13 Token IDs"
            );
        } else {
            log("WARN | Layer 12 / 13 Token IDs 无法比较");
        }

        if (l1 && l13 && l1.valid && l13.valid) {
            const same = compareTokens(
                l1.tokenIds,
                l13.tokenIds
            );

            report.tokenComparisons.layer1_layer13 = same;

            log(
                (same ? "PASS" : "FAIL") +
                " | Layer 1 / Layer 13 Token IDs"
            );
        }

        log("STEP | 检查额外审计记录");

        report.extraKeys = records
            .filter(record => {
                const key = String(record?.key || "");

                return /parity|audit|layer13|layer-13/i.test(key) &&
                    !/^layer-(1|12|13|14)$/.test(key);
            })
            .map(record => ({
                key: record.key,
                version: record.version || "unknown",
                savedAt: record.savedAt || "unknown"
            }));

        for (const item of report.extraKeys) {
            log(
                "INFO | 额外记录 | " +
                item.key +
                " | Version=" +
                item.version
            );
        }

        const valid12 = report.layers[12]?.valid === true;
        const valid13 = report.layers[13]?.valid === true;
        const valid14 = report.layers[14]?.valid === true;

        const token12_13 =
            report.tokenComparisons.layer12_layer13 === true;

        const token1_13 =
            report.tokenComparisons.layer1_layer13 === true;

        report.canResumeLayer14 =
            valid12 &&
            valid13 &&
            token12_13 &&
            token1_13 &&
            !valid14;

        log("========== AUDIT SUMMARY ==========");

        log(
            "RESULT | Layer 13 Structurally Valid=" +
            valid13
        );

        log(
            "RESULT | Layer 12 / 13 Token Match=" +
            token12_13
        );

        log(
            "RESULT | Layer 1 / 13 Token Match=" +
            token1_13
        );

        log(
            "RESULT | Layer 14 Exists=" +
            valid14
        );

        log(
            "RESULT | Can Resume Layer 14=" +
            report.canResumeLayer14
        );

        log(
            "INFO | 结构有效不等于 GPU/CPU 数值对照通过"
        );

        log(
            "INFO | 本次审计没有修改任何检查点"
        );

        window.DreamLiteLayer13CheckpointAudit = report;

        const status = $("dreamliteCheckpointAuditStatus");

        if (status) {
            status.textContent =
                "审计完成\n" +
                "Layer 13 结构有效：" + valid13 + "\n" +
                "Layer 12/13 Token 一致：" + token12_13 + "\n" +
                "Layer 1/13 Token 一致：" + token1_13 + "\n" +
                "Layer 14 已存在：" + valid14 + "\n" +
                "可以从 Layer 14 继续：" +
                report.canResumeLayer14 +
                "\n\n所有检查均为只读操作。";
        }

        log("PASS | READ ONLY AUDIT COMPLETE");

    } catch (error) {
        log("FATAL | " + (error.message || String(error)));

        const status = $("dreamliteCheckpointAuditStatus");

        if (status) {
            status.textContent =
                "审计未完成：\n" +
                (error.message || String(error));
        }

    } finally {
        running = false;

        if (button) button.disabled = false;
    }
}

function installCard() {
    const target = $("tab-image");

    if (!target) return false;

    if ($("dreamliteCheckpointAuditCard")) {
        return true;
    }

    const card = document.createElement("section");

    card.id = "dreamliteCheckpointAuditCard";
    card.className = "card";

    card.style.border = "1px solid #0ea5e9";
    card.style.marginBottom = "14px";

    card.innerHTML = `
<h3 style="color:#7dd3fc">
DreamLite Layer 13 Checkpoint Audit V1.0.0
</h3>

<p class="hint">
只读检查 Layer 1、12、13、14 检查点。
不执行 GPU，不删除、不覆盖、不修改任何已有数据。
</p>

<div
id="dreamliteCheckpointAuditStatus"
style="
white-space:pre-wrap;
background:#101827;
border:1px solid #334155;
border-radius:10px;
padding:12px;
margin:10px 0;
color:#bae6fd;
font-size:13px;
line-height:1.6;
">
等待只读审计。
</div>

<button
id="dreamliteCheckpointAuditStart"
type="button"
style="
width:100%;
background:#0369a1;
">
开始 Layer 13 检查点只读审计
</button>

<pre
id="dreamliteCheckpointAuditLog"
style="
white-space:pre-wrap;
overflow-wrap:anywhere;
background:#080d18;
color:#bae6fd;
padding:10px;
border-radius:10px;
max-height:460px;
overflow:auto;
font-size:11px;
line-height:1.55;
margin-top:10px;
">等待审计……</pre>
`;

    const layer13Card = $("dreamliteLayer13Card");

    if (
        layer13Card &&
        layer13Card.parentNode === target
    ) {
        target.insertBefore(card, layer13Card);
    } else {
        target.appendChild(card);
    }

    $("dreamliteCheckpointAuditStart")
        .addEventListener("click", runAudit);

    return true;
}

function boot() {
    if (installCard()) return;

    const observer = new MutationObserver(() => {
        if (installCard()) observer.disconnect();
    });

    observer.observe(
        document.documentElement,
        {
            childList: true,
            subtree: true
        }
    );

    setTimeout(() => observer.disconnect(), 30000);
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot, {
        once: true
    });
} else {
    boot();
}

window.DreamLiteLayer13CheckpointAudit = {
    version: VERSION,
    run: runAudit
};

})();
