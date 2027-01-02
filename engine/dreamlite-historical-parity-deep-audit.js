(() => {
"use strict";

/*
 * DreamLite Layer 12-14 Historical Recovery Audit
 * V1.2.0
 *
 * READ ONLY
 *
 * 检查：
 * 1. Layer 12/13/14 全部历史检查点
 * 2. 同批次 Parity 12/13/14
 * 3. Hidden States 实际二进制结构
 * 4. Float32 数据有限性
 * 5. Token / Shape / 时间关联
 * 6. Parity 指标与容差
 * 7. 当前恢复目标键冲突
 *
 * 禁止：
 * GPU Forward
 * CPU Forward
 * IndexedDB 写入
 * IndexedDB 删除
 * IndexedDB 覆盖
 * 自动恢复
 */

const VERSION = "1.2.0";
const DB_NAME = "dreamlite-layer-state-v1";
const STORE_NAME = "states";

const TARGET_LAYERS = [12, 13, 14];

const TARGET_KEYS = [
    "layer-12",
    "layer-13",
    "layer-14",
    "parity-12",
    "parity-13",
    "parity-14"
];

let running = false;

const $ = id => document.getElementById(id);

const reportState = {
    lastReport: null
};

/* =========================================
   LOG
========================================= */

function log(message) {
    const line =
        new Date().toLocaleTimeString() +
        " | L12-14 RECOVERY AUDIT | " +
        message;

    console.log(line);

    const box = $("dreamliteHistoryParityLog");

    if (box) {
        box.textContent +=
            (box.textContent ? "\n" : "") + line;

        box.scrollTop = box.scrollHeight;
    }
}

/* =========================================
   READ ONLY DATABASE
========================================= */

function openReadOnlyDB() {
    return new Promise((resolve, reject) => {
        let settled = false;

        const request = indexedDB.open(DB_NAME);

        request.onupgradeneeded = () => {
            try {
                request.transaction.abort();
            } catch (_) {}

            if (!settled) {
                settled = true;
                reject(new Error(
                    "数据库不存在或需要升级，已停止扫描。"
                ));
            }
        };

        request.onsuccess = () => {
            const db = request.result;

            if (!db.objectStoreNames.contains(STORE_NAME)) {
                db.close();

                if (!settled) {
                    settled = true;
                    reject(new Error(
                        "数据库缺少 states 数据表。"
                    ));
                }

                return;
            }

            if (!settled) {
                settled = true;
                resolve(db);
            } else {
                db.close();
            }
        };

        request.onerror = () => {
            if (!settled) {
                settled = true;
                reject(request.error);
            }
        };

        request.onblocked = () => {
            if (!settled) {
                settled = true;
                reject(new Error(
                    "IndexedDB 打开被阻塞。"
                ));
            }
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
                reject(
                    request.error ||
                    new Error("读取数据库记录失败。")
                );
            };

            tx.onerror = () => {
                reject(
                    tx.error ||
                    new Error("IndexedDB 只读事务失败。")
                );
            };
        });
    } finally {
        db.close();
    }
}

/* =========================================
   BASIC HELPERS
========================================= */

function getKey(record) {
    return String(
        record?.key ??
        record?.id ??
        ""
    );
}

function getTime(value) {
    if (!value) return null;

    const n = Date.parse(value);

    return Number.isFinite(n) ? n : null;
}

function sameArray(a, b) {
    if (!Array.isArray(a) || !Array.isArray(b)) {
        return false;
    }

    if (a.length !== b.length) return false;

    return a.every((value, index) =>
        value === b[index]
    );
}

function finiteNumber(value) {
    return (
        typeof value === "number" &&
        Number.isFinite(value)
    );
}

function findNested(record, names) {
    if (!record || typeof record !== "object") {
        return null;
    }

    const candidates = [
        record,
        record.parity,
        record.result,
        record.metrics,
        record.summary,
        record.audit
    ];

    for (const object of candidates) {
        if (!object || typeof object !== "object") {
            continue;
        }

        for (const name of names) {
            if (object[name] !== undefined) {
                return object[name];
            }
        }
    }

    return null;
}

/* =========================================
   ARCHIVE BATCH IDENTIFICATION
========================================= */

function getArchiveBatch(key) {
    const match = String(key).match(
        /^(archive-.+?)-(?:layer|parity)-\d+$/i
    );

    return match ? match[1] : null;
}

function getRecordLayer(record) {
    const key = getKey(record);

    const match = key.match(
        /(?:layer|parity)-(\d+)$/i
    );

    if (match) {
        return Number(match[1]);
    }

    const value =
        record.layerIndex ??
        record.targetLayer ??
        record.layer ??
        null;

    return Number.isFinite(Number(value))
        ? Number(value)
        : null;
}

function isCheckpoint(record) {
    const key = getKey(record);

    return /(?:^|-)layer-(12|13|14)$/i.test(key);
}

function isParity(record) {
    const key = getKey(record);

    return /(?:^|-)parity-(12|13|14)$/i.test(key);
}

/* =========================================
   HIDDEN STATES VALIDATION
========================================= */

function getHiddenStates(record) {
    return (
        record?.hiddenStates ??
        record?.hidden_state ??
        record?.hidden ??
        null
    );
}

function inspectHiddenStates(record) {
    const value = getHiddenStates(record);

    const result = {
        exists: value !== null && value !== undefined,
        type: null,
        byteLength: null,
        expectedByteLength: 8192,
        length: null,
        finiteCount: null,
        nanCount: null,
        infinityCount: null,
        nonzeroCount: null,
        min: null,
        max: null,
        mean: null,
        valid: false,
        reason: null
    };

    if (!result.exists) {
        result.reason = "Hidden States 不存在";
        return result;
    }

    let array = null;

    if (value instanceof ArrayBuffer) {
        result.type = "ArrayBuffer";
        result.byteLength = value.byteLength;

        if (value.byteLength % 4 !== 0) {
            result.reason = "ArrayBuffer 长度不是 Float32 对齐";
            return result;
        }

        array = new Float32Array(value);
    } else if (ArrayBuffer.isView(value)) {
        result.type = value.constructor.name;
        result.byteLength = value.byteLength;

        if (value instanceof Float32Array) {
            array = value;
        } else if (
            value instanceof Uint8Array ||
            value instanceof DataView
        ) {
            result.reason =
                "发现非 Float32 视图，不能直接认定为 Float32 数据";
            return result;
        } else {
            result.reason =
                "数据类型不是预期 Float32Array";
            return result;
        }
    } else {
        result.type = typeof value;
        result.reason = "Hidden States 类型不受支持";
        return result;
    }

    result.length = array.length;

    let finiteCount = 0;
    let nanCount = 0;
    let infinityCount = 0;
    let nonzeroCount = 0;

    let min = Infinity;
    let max = -Infinity;
    let sum = 0;

    for (let i = 0; i < array.length; i++) {
        const x = array[i];

        if (Number.isNaN(x)) {
            nanCount++;
            continue;
        }

        if (!Number.isFinite(x)) {
            infinityCount++;
            continue;
        }

        finiteCount++;

        if (x !== 0) nonzeroCount++;

        if (x < min) min = x;
        if (x > max) max = x;

        sum += x;
    }

    result.finiteCount = finiteCount;
    result.nanCount = nanCount;
    result.infinityCount = infinityCount;
    result.nonzeroCount = nonzeroCount;

    result.min = finiteCount ? min : null;
    result.max = finiteCount ? max : null;
    result.mean = finiteCount
        ? sum / finiteCount
        : null;

    result.valid =
        result.byteLength === 8192 &&
        result.length === 2048 &&
        finiteCount === 2048 &&
        nanCount === 0 &&
        infinityCount === 0;

    if (!result.valid) {
        result.reason =
            "长度、元素数量或有限数值检查未全部通过";
    } else {
        result.reason = "结构与有限数值检查通过";
    }

    return result;
}

/* =========================================
   CHECKPOINT VALIDATION
========================================= */

function inspectCheckpoint(record, expectedLayer) {
    const hidden = inspectHiddenStates(record);

    const tokenIds =
        record.tokenIds ??
        record.token_ids ??
        record.inputTokenIds ??
        null;

    const outputShape =
        record.outputShape ??
        record.shape ??
        null;

    const layerIndex = Number(
        record.layerIndex ??
        getRecordLayer(record)
    );

    const sequenceLength = Number(
        record.sequenceLength ?? 0
    );

    const hiddenSize = Number(
        record.hiddenSize ?? 0
    );

    const tokenValid =
        Array.isArray(tokenIds) &&
        tokenIds.length === sequenceLength;

    const shapeValid =
        Array.isArray(outputShape) &&
        outputShape.length === 2 &&
        outputShape[0] === sequenceLength &&
        outputShape[1] === hiddenSize;

    const valid =
        layerIndex === expectedLayer &&
        sequenceLength === 1 &&
        hiddenSize === 2048 &&
        shapeValid &&
        tokenValid &&
        hidden.valid;

    return {
        key: getKey(record),
        layer: expectedLayer,
        version: record.version ?? null,
        savedAt: record.savedAt ?? null,
        archivedAt: record.archivedAt ?? null,
        archivedFrom: record.archivedFrom ?? null,
        layerIndex,
        sequenceLength,
        hiddenSize,
        outputShape,
        tokenIds,
        numericalParityVerified:
            record.numericalParityVerified === true,
        hidden,
        valid
    };
}

/* =========================================
   PARITY METRICS
========================================= */

function inspectParity(record, expectedLayer) {
    const elements = Number(
        findNested(record, ["elements", "totalElements"]) ?? 0
    );

    const passCount = Number(
        findNested(record, [
            "passCount",
            "passedElements"
        ]) ?? 0
    );

    const failCount = Number(
        findNested(record, [
            "failCount",
            "failedElements"
        ]) ?? 0
    );

    const maxAbs = findNested(record, [
        "maxAbs",
        "maxAbsoluteError"
    ]);

    const maxRel = findNested(record, [
        "maxRel",
        "maxRelativeError"
    ]);

    const rmse = findNested(record, ["rmse"]);
    const p99 = findNested(record, ["p99"]);

    const absTolerance = findNested(record, [
        "absTolerance",
        "absoluteTolerance"
    ]);

    const relativeTolerance = findNested(record, [
        "relativeTolerance",
        "relTolerance"
    ]);

    const passed = findNested(record, [
        "passed",
        "success"
    ]);

    const inputSource =
        record.inputSource ??
        record.inputKey ??
        record.sourceKey ??
        null;

    const outputSource =
        record.outputSource ??
        record.outputKey ??
        record.resultKey ??
        null;

    const tokenIds =
        record.tokenIds ??
        record.inputTokenIds ??
        null;

    const numericalFieldsValid =
        finiteNumber(Number(maxAbs)) &&
        finiteNumber(Number(maxRel)) &&
        finiteNumber(Number(rmse)) &&
        finiteNumber(Number(p99)) &&
        finiteNumber(Number(absTolerance)) &&
        finiteNumber(Number(relativeTolerance));

    const countsValid =
        elements > 0 &&
        passCount + failCount === elements;

    const sourceExpected =
        inputSource ===
            "saved-gpu-checkpoint-layer-" + (expectedLayer - 1) &&
        outputSource ===
            "saved-gpu-checkpoint-layer-" + expectedLayer;

    const structurallyValid =
        countsValid &&
        numericalFieldsValid &&
        sourceExpected &&
        passed === true;

    return {
        key: getKey(record),
        layer: expectedLayer,
        elements,
        passCount,
        failCount,
        maxAbs: Number(maxAbs),
        maxRel: Number(maxRel),
        rmse: Number(rmse),
        p99: Number(p99),
        absTolerance: Number(absTolerance),
        relativeTolerance: Number(relativeTolerance),
        passed,
        inputSource,
        outputSource,
        tokenIds,
        countsValid,
        numericalFieldsValid,
        sourceExpected,
        structurallyValid
    };
}

/* =========================================
   PARITY QUALITY
========================================= */

function inspectParityQuality(parity) {
    if (!parity) {
        return {
            available: false,
            acceptable: false,
            reason: "Parity 记录不存在"
        };
    }

    const finite =
        finiteNumber(parity.maxAbs) &&
        finiteNumber(parity.maxRel) &&
        finiteNumber(parity.rmse) &&
        finiteNumber(parity.p99);

    if (!finite) {
        return {
            available: true,
            acceptable: false,
            reason: "Parity 数值指标缺失或不是有限数值"
        };
    }

    const toleranceValid =
        parity.absTolerance >= 0 &&
        parity.relativeTolerance >= 0;

    const absWithin =
        parity.maxAbs <= parity.absTolerance;

    const rmseWithin =
        parity.rmse <= parity.absTolerance;

    const p99Within =
        parity.p99 <= parity.absTolerance;

    /*
     * MaxRel 不单独作为硬性淘汰条件：
     * 近零分母可能放大相对误差。
     * 但会完整报告，供人工核对。
     */

    const acceptable =
        parity.structurallyValid &&
        toleranceValid &&
        absWithin &&
        rmseWithin &&
        p99Within;

    return {
        available: true,
        acceptable,
        absWithin,
        rmseWithin,
        p99Within,
        toleranceValid,
        maxRelReported: parity.maxRel,
        reason: acceptable
            ? "指标满足记录中声明的容差"
            : "指标、来源或容差检查未全部通过"
    };
}

/* =========================================
   BATCH BUILD
========================================= */

function buildBatches(records) {
    const map = new Map();

    for (const record of records) {
        const key = getKey(record);
        const batch = getArchiveBatch(key);

        if (!batch) continue;

        const layer = getRecordLayer(record);

        if (!TARGET_LAYERS.includes(layer)) {
            continue;
        }

        if (!map.has(batch)) {
            map.set(batch, {
                batch,
                checkpoints: {},
                parities: {}
            });
        }

        const item = map.get(batch);

        if (isCheckpoint(record)) {
            item.checkpoints[layer] = record;
        } else if (isParity(record)) {
            item.parities[layer] = record;
        }
    }

    return Array.from(map.values());
}

function evaluateBatch(batch) {
    const checkpointResults = {};
    const parityResults = {};
    const parityQuality = {};

    for (const layer of TARGET_LAYERS) {
        const checkpoint = batch.checkpoints[layer];
        const parity = batch.parities[layer];

        checkpointResults[layer] = checkpoint
            ? inspectCheckpoint(checkpoint, layer)
            : null;

        parityResults[layer] = parity
            ? inspectParity(parity, layer)
            : null;

        parityQuality[layer] =
            inspectParityQuality(parityResults[layer]);
    }

    const checkpointComplete =
        TARGET_LAYERS.every(layer =>
            Boolean(checkpointResults[layer])
        );

    const parityComplete =
        TARGET_LAYERS.every(layer =>
            Boolean(parityResults[layer])
        );

    const checkpointValid =
        checkpointComplete &&
        TARGET_LAYERS.every(layer =>
            checkpointResults[layer].valid
        );

    const parityStructurallyValid =
        parityComplete &&
        TARGET_LAYERS.every(layer =>
            parityResults[layer].structurallyValid
        );

    const parityAcceptable =
        parityComplete &&
        TARGET_LAYERS.every(layer =>
            parityQuality[layer].acceptable
        );

    const cp12 = checkpointResults[12];
    const cp13 = checkpointResults[13];
    const cp14 = checkpointResults[14];

    const tokenMatch =
        Boolean(cp12 && cp13 && cp14) &&
        sameArray(cp12.tokenIds, cp13.tokenIds) &&
        sameArray(cp13.tokenIds, cp14.tokenIds);

    const time12 = cp12 ? getTime(cp12.savedAt) : null;
    const time13 = cp13 ? getTime(cp13.savedAt) : null;
    const time14 = cp14 ? getTime(cp14.savedAt) : null;

    const timeOrder =
        time12 !== null &&
        time13 !== null &&
        time14 !== null &&
        time13 >= time12 &&
        time14 >= time13;

    const parityTokenMatch =
        TARGET_LAYERS.every(layer => {
            const p = parityResults[layer];
            const cp = checkpointResults[layer];

            if (!p || !cp) return false;

            return sameArray(
                p.tokenIds,
                cp.tokenIds
            );
        });

    const score =
        (checkpointComplete ? 20 : 0) +
        (checkpointValid ? 20 : 0) +
        (parityComplete ? 15 : 0) +
        (parityStructurallyValid ? 15 : 0) +
        (parityAcceptable ? 15 : 0) +
        (tokenMatch ? 10 : 0) +
        (parityTokenMatch ? 5 : 0);

    return {
        batch: batch.batch,
        checkpointResults,
        parityResults,
        parityQuality,
        checkpointComplete,
        checkpointValid,
        parityComplete,
        parityStructurallyValid,
        parityAcceptable,
        tokenMatch,
        parityTokenMatch,
        timeOrder,
        score,
        candidateReady:
            checkpointValid &&
            parityStructurallyValid &&
            tokenMatch &&
            parityTokenMatch
    };
}

/* =========================================
   CURRENT KEY CONFLICT AUDIT
========================================= */

function inspectCurrentKeys(records) {
    const keys = new Set(records.map(getKey));

    const result = {};

    for (const key of TARGET_KEYS) {
        result[key] = {
            exists: keys.has(key),
            actionAllowed: false
        };
    }

    return result;
}

/* =========================================
   MAIN
========================================= */

async function run() {
    if (running) {
        log("WARN | 审计正在运行");
        return null;
    }

    running = true;

    const button = $("dreamliteHistoryParityStart");
    const status = $("dreamliteHistoryParityStatus");
    const box = $("dreamliteHistoryParityLog");

    if (button) button.disabled = true;
    if (box) box.textContent = "";

    try {
        log("========== START ==========");
        log("VERSION | " + VERSION);
        log("MODE | STRICT READ ONLY");
        log("GPU EXECUTED | false");
        log("CPU FORWARD | false");
        log("DATABASE WRITE | false");
        log("DATABASE DELETE | false");
        log("DATABASE OVERWRITE | false");
        log("AUTO RESTORE | false");

        const records = await readAllRecords();

        log("PASS | DATABASE READ | records=" + records.length);

        const relevant = records.filter(record => {
            const key = getKey(record);

            return (
                /archive-/i.test(key) &&
                /(?:layer|parity)-(12|13|14)$/i.test(key)
            ) || TARGET_KEYS.includes(key);
        });

        log("RELATED RECORDS | " + relevant.length);

        const batches = buildBatches(records);

        log("ARCHIVE BATCHES | " + batches.length);

        const evaluated = batches
            .map(evaluateBatch)
            .sort((a, b) =>
                b.score - a.score
            );

        for (const item of evaluated) {
            log("========== BATCH ==========");
            log("BATCH | " + item.batch);
            log("SCORE | " + item.score + "/100");

            log(
                "CHECKPOINT COMPLETE | " +
                item.checkpointComplete
            );

            log(
                "CHECKPOINT VALID | " +
                item.checkpointValid
            );

            log(
                "PARITY COMPLETE | " +
                item.parityComplete
            );

            log(
                "PARITY STRUCTURALLY VALID | " +
                item.parityStructurallyValid
            );

            log(
                "PARITY WITHIN DECLARED TOLERANCE | " +
                item.parityAcceptable
            );

            log(
                "TOKEN MATCH | " +
                item.tokenMatch
            );

            log(
                "PARITY TOKEN MATCH | " +
                item.parityTokenMatch
            );

            log(
                "SAVE TIME ORDER | " +
                item.timeOrder
            );

            for (const layer of TARGET_LAYERS) {
                const cp = item.checkpointResults[layer];
                const p = item.parityResults[layer];
                const q = item.parityQuality[layer];

                log(
                    "LAYER " + layer +
                    " CHECKPOINT | " +
                    JSON.stringify(cp)
                );

                log(
                    "LAYER " + layer +
                    " PARITY | " +
                    JSON.stringify(p)
                );

                log(
                    "LAYER " + layer +
                    " PARITY QUALITY | " +
                    JSON.stringify(q)
                );
            }

            log(
                "CANDIDATE READY | " +
                item.candidateReady
            );
        }

        const currentKeys =
            inspectCurrentKeys(records);

        log("========== CURRENT KEY CONFLICTS ==========");

        for (const key of TARGET_KEYS) {
            log(
                "CURRENT KEY | " +
                key +
                " | EXISTS=" +
                currentKeys[key].exists
            );
        }

        const readyCandidates =
            evaluated.filter(item =>
                item.candidateReady
            );

        const bestCandidate =
            readyCandidates[0] || null;

        log("========== FINAL SUMMARY ==========");

        log("TOTAL RECORDS | " + records.length);
        log("RELATED RECORDS | " + relevant.length);
        log("BATCH COUNT | " + batches.length);
        log("READY CANDIDATES | " + readyCandidates.length);

        log(
            "BEST CANDIDATE | " +
            (bestCandidate
                ? bestCandidate.batch
                : "NONE")
        );

        log(
            "RESTORE EXECUTED | false"
        );

        log(
            "DATABASE WRITE | false"
        );

        log(
            "PASS | READ ONLY RECOVERY AUDIT COMPLETE"
        );

        const report = {
            version: VERSION,
            timestamp: new Date().toISOString(),
            readOnly: true,
            gpuExecuted: false,
            cpuForwardExecuted: false,
            databaseWritten: false,
            databaseDeleted: false,
            databaseOverwritten: false,
            autoRestore: false,
            totalRecords: records.length,
            relevantRecords: relevant.length,
            batchCount: batches.length,
            batches: evaluated,
            currentKeys,
            readyCandidateCount: readyCandidates.length,
            bestCandidate,
            restoreApproved: false
        };

        reportState.lastReport = report;

        window.DreamLiteHistoricalParityAudit.lastReport =
            report;

        if (status) {
            status.textContent =
                "Layer 12–14 历史恢复深度审计完成\n\n" +
                "IndexedDB 总记录：" + records.length + "\n" +
                "相关记录：" + relevant.length + "\n" +
                "历史批次：" + batches.length + "\n" +
                "结构完整候选：" + readyCandidates.length + "\n\n" +
                "最佳候选：" +
                (bestCandidate
                    ? bestCandidate.batch
                    : "暂无合格候选") +
                "\n\n" +
                "恢复执行：否\n" +
                "数据库写入：否\n" +
                "GPU 执行：否\n" +
                "CPU Forward：否\n\n" +
                "注意：候选合格不等于已经批准恢复。";
        }

        return report;

    } catch (error) {
        log(
            "FATAL | " +
            (error?.stack || error?.message || String(error))
        );

        if (status) {
            status.textContent =
                "审计失败：" +
                (error?.message || String(error));
        }

        return null;

    } finally {
        running = false;

        if (button) button.disabled = false;
    }
}

/* =========================================
   EXISTING UI COMPATIBILITY
========================================= */

function install() {
    const button = $("dreamliteHistoryParityStart");

    if (button && !button.dataset.recoveryAuditBound) {
        button.addEventListener("click", run);
        button.dataset.recoveryAuditBound = "true";
    }
}

window.DreamLiteHistoricalParityAudit = {
    version: VERSION,
    run,
    install,
    lastReport: null,
    getLastReport() {
        return reportState.lastReport;
    }
};

if (document.readyState === "loading") {
    document.addEventListener(
        "DOMContentLoaded",
        install,
        { once: true }
    );
} else {
    install();
}

console.log(
    "DreamLite Layer 12-14 Historical Recovery Audit " +
    VERSION +
    " loaded."
);

})();
