(() => {
"use strict";

/*
 * DreamLite Historical Parity Deep Audit V1.0.0
 * READ ONLY
 * 不执行 GPU，不写入，不删除，不覆盖检查点。
 */

const VERSION = "1.0.0";
const DB_NAME = "dreamlite-layer-state-v1";
const STORE = "states";
let running = false;

const $ = id => document.getElementById(id);

function log(message) {
    const line = new Date().toLocaleTimeString() +
        " | HISTORY PARITY AUDIT | " + message;

    console.log(line);

    const box = $("dreamliteHistoryParityLog");

    if (box) {
        box.textContent +=
            (box.textContent ? "\n" : "") + line;

        box.scrollTop = box.scrollHeight;
    }
}

function openReadOnlyDB() {
    return new Promise((resolve, reject) => {
        const req = indexedDB.open(DB_NAME);

        req.onupgradeneeded = () => {
            req.transaction.abort();
            reject(new Error(
                "数据库不存在或版本异常；只读审计停止。"
            ));
        };

        req.onsuccess = () => {
            const db = req.result;

            if (!db.objectStoreNames.contains(STORE)) {
                db.close();
                reject(new Error("缺少数据表：" + STORE));
                return;
            }

            resolve(db);
        };

        req.onerror = () =>
            reject(req.error || new Error("数据库打开失败"));

        req.onblocked = () =>
            reject(new Error("数据库被其他操作阻塞"));
    });
}

async function readAll() {
    const db = await openReadOnlyDB();

    try {
        return await new Promise((resolve, reject) => {
            const tx = db.transaction([STORE], "readonly");
            const req = tx.objectStore(STORE).getAll();

            req.onsuccess = () =>
                resolve(req.result || []);

            req.onerror = () =>
                reject(req.error || new Error("读取失败"));

            tx.onerror = () =>
                reject(tx.error || new Error("只读事务失败"));
        });
    } finally {
        db.close();
    }
}

function isTypedArray(value) {
    return ArrayBuffer.isView(value) &&
        !(value instanceof DataView);
}

function summarizeValue(value, depth = 0) {
    if (value === null) return null;
    if (value === undefined) return "undefined";

    if (typeof value === "string") {
        return value.length > 240
            ? value.slice(0, 240) + "…"
            : value;
    }

    if (
        typeof value === "number" ||
        typeof value === "boolean"
    ) {
        return value;
    }

    if (value instanceof ArrayBuffer) {
        return {
            type: "ArrayBuffer",
            byteLength: value.byteLength
        };
    }

    if (isTypedArray(value)) {
        let finite = 0;
        let nonzero = 0;
        let min = Infinity;
        let max = -Infinity;
        let sum = 0;

        const step = Math.max(
            1,
            Math.floor(value.length / 50000)
        );

        let sampled = 0;

        for (let i = 0; i < value.length; i += step) {
            const x = Number(value[i]);
            sampled++;

            if (Number.isFinite(x)) {
                finite++;

                if (x !== 0) nonzero++;
                if (x < min) min = x;
                if (x > max) max = x;

                sum += x;
            }
        }

        return {
            type: value.constructor.name,
            length: value.length,
            sampled,
            finiteSampled: finite,
            nonzeroSampled: nonzero,
            minSampled: finite ? min : null,
            maxSampled: finite ? max : null,
            meanSampled: finite ? sum / finite : null
        };
    }

    if (Array.isArray(value)) {
        if (value.length <= 32 && depth < 3) {
            return value.map(v =>
                summarizeValue(v, depth + 1)
            );
        }

        return {
            type: "Array",
            length: value.length,
            sample: value.slice(0, 8).map(v =>
                summarizeValue(v, depth + 1)
            )
        };
    }

    if (typeof value === "object") {
        if (depth >= 4) {
            return {
                type: "Object",
                keys: Object.keys(value).slice(0, 40)
            };
        }

        const out = {};

        for (const key of Object.keys(value).slice(0, 80)) {
            out[key] = summarizeValue(
                value[key],
                depth + 1
            );
        }

        return out;
    }

    return String(value);
}

function extractParity(record) {
    if (!record) return null;

    const p =
        record.parity ||
        record.result ||
        record.metrics ||
        null;

    if (!p || typeof p !== "object") {
        return null;
    }

    const wanted = [
        "elements",
        "passCount",
        "failCount",
        "maxAbs",
        "maxRel",
        "rmse",
        "p99",
        "absTolerance",
        "relativeTolerance",
        "passed"
    ];

    const out = {};

    for (const key of wanted) {
        if (p[key] !== undefined) {
            out[key] = p[key];
        }
    }

    return Object.keys(out).length
        ? out
        : summarizeValue(p, 0);
}

async function run() {
    if (running) return;

    running = true;

    const button = $("dreamliteHistoryParityStart");

    if (button) button.disabled = true;

    const box = $("dreamliteHistoryParityLog");

    if (box) box.textContent = "";

    try {
        log("========== READ ONLY DEEP AUDIT START ==========");
        log("INFO | 只读 IndexedDB");
        log("INFO | 不执行 GPU、不写入、不删除、不覆盖");

        const records = await readAll();

        log(
            "PASS | IndexedDB 读取完成 | Records=" +
            records.length
        );

        const selected = records.filter(record => {
            const key = String(record?.key || "");

            return (
                /^parity-(13|14)$/i.test(key) ||
                (
                    /archive-/i.test(key) &&
                    /-(layer-13|layer-14|parity-13|parity-14)$/i.test(key)
                )
            );
        }).sort((a, b) =>
            String(a.key).localeCompare(String(b.key))
        );

        const report = {
            version: VERSION,
            readOnly: true,
            totalRecords: records.length,
            selectedCount: selected.length,
            records: []
        };

        if (!selected.length) {
            log("WARN | 没有找到 Layer 13/14 历史记录");
        }

        for (const record of selected) {
            const item = {
                key: record.key,
                version: record.version || "unknown",
                layerIndex: record.layerIndex ?? null,
                status: record.status || null,
                checkedAt: record.checkedAt || null,
                savedAt: record.savedAt || null,
                checkedLayers: record.checkedLayers || null,
                failedLayer: record.failedLayer ?? null,
                inputSource: record.inputSource || null,
                outputSource: record.outputSource || null,
                method: record.method || null,
                parity: extractParity(record),
                fields: Object.keys(record),
                details: summarizeValue(record, 0)
            };

            report.records.push(item);

            log(
                "RECORD | " + item.key +
                " | Version=" + item.version +
                " | Layer=" + item.layerIndex +
                " | Status=" + item.status
            );

            if (item.parity) {
                const p = item.parity;

                log(
                    "METRICS | " + item.key +
                    " | Elements=" + (p.elements ?? "?") +
                    " | PASS=" + (p.passCount ?? "?") +
                    " | FAIL=" + (p.failCount ?? "?") +
                    " | MaxAbs=" + (p.maxAbs ?? "?") +
                    " | MaxRel=" + (p.maxRel ?? "?") +
                    " | RMSE=" + (p.rmse ?? "?") +
                    " | P99=" + (p.p99 ?? "?") +
                    " | Passed=" + (p.passed ?? "?")
                );
            } else {
                log(
                    "DETAIL | " + item.key +
                    " | " + JSON.stringify(item.details)
                );
            }
        }

        const direct13 = records.find(
            r => r && r.key === "parity-13"
        );

        const direct14 = records.find(
            r => r && r.key === "parity-14"
        );

        report.directParity = {
            layer13: direct13 ? {
                version: direct13.version,
                status: direct13.status,
                parity: extractParity(direct13),
                tokenIds: direct13.tokenIds || null,
                inputSource: direct13.inputSource || null,
                outputSource: direct13.outputSource || null,
                checkedAt: direct13.checkedAt || null
            } : null,

            layer14: direct14 ? {
                version: direct14.version,
                status: direct14.status,
                parity: extractParity(direct14),
                tokenIds: direct14.tokenIds || null,
                inputSource: direct14.inputSource || null,
                outputSource: direct14.outputSource || null,
                checkedAt: direct14.checkedAt || null
            } : null
        };

        window.DreamLiteHistoricalParityAudit = report;

        log("========== SUMMARY ==========");

        log(
            "RESULT | Layer 13 direct parity record=" +
            Boolean(direct13)
        );

        log(
            "RESULT | Layer 14 direct parity record=" +
            Boolean(direct14)
        );

        log(
            "INFO | 归档记录已逐条列出"
        );

        log(
            "INFO | 结构有效不能代替数值 PASS"
        );

        log("PASS | READ ONLY DEEP AUDIT COMPLETE");

        const status = $("dreamliteHistoryParityStatus");

        if (status) {
            status.textContent =
                "只读深度审计完成\n" +
                "数据库记录：" + records.length + "\n" +
                "Layer 13/14 相关记录：" + selected.length + "\n" +
                "当前 parity-13：" +
                (direct13 ? direct13.status : "不存在") + "\n" +
                "当前 parity-14：" +
                (direct14 ? direct14.status : "不存在") +
                "\n未修改任何检查点或历史记录。";
        }

    } catch (error) {
        log("FATAL | " + (error.message || String(error)));

        const status = $("dreamliteHistoryParityStatus");

        if (status) {
            status.textContent =
                "审计失败：" + (error.message || String(error));
        }

    } finally {
        running = false;

        if (button) button.disabled = false;
    }
}

function install() {
    const target = $("tab-image");

    if (!target) return false;

    if ($("dreamliteHistoryParityCard")) {
        return true;
    }

    const card = document.createElement("section");

    card.id = "dreamliteHistoryParityCard";
    card.className = "card";
    card.style.border = "1px solid #22c55e";
    card.style.marginBottom = "14px";

    card.innerHTML = \`
<h3 style="color:#86efac">
DreamLite Historical Parity Deep Audit V1.0.0
</h3>

<p class="hint">
只读检查 Layer 13/14 的当前 Parity 记录及历史归档。
不会执行 GPU，不会修改或删除任何数据。
</p>

<div
id="dreamliteHistoryParityStatus"
style="
white-space:pre-wrap;
background:#101827;
border:1px solid #334155;
border-radius:10px;
padding:12px;
margin:10px 0;
color:#bbf7d0;
font-size:13px;
line-height:1.6">
等待历史 Parity 深度审计。
</div>

<button
id="dreamliteHistoryParityStart"
type="button"
style="width:100%;background:#15803d">
开始 Layer 13/14 历史 Parity 深度审计
</button>

<pre
id="dreamliteHistoryParityLog"
style="
white-space:pre-wrap;
overflow-wrap:anywhere;
background:#080d18;
color:#bbf7d0;
padding:10px;
border-radius:10px;
max-height:520px;
overflow:auto;
font-size:11px;
line-height:1.55;
margin-top:10px">
等待审计……
</pre>
\`;

    const auditCard = $("dreamliteCheckpointAuditCard");

    if (auditCard && auditCard.parentNode === target) {
        target.insertBefore(card, auditCard.nextSibling);
    } else {
        target.appendChild(card);
    }

    $("dreamliteHistoryParityStart")
        .addEventListener("click", run);

    return true;
}

function boot() {
    if (install()) return;

    const observer = new MutationObserver(() => {
        if (install()) observer.disconnect();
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
    document.addEventListener(
        "DOMContentLoaded",
        boot,
        { once: true }
    );
} else {
    boot();
}

window.DreamLiteHistoricalParityAudit = {
    version: VERSION,
    run
};

})();
