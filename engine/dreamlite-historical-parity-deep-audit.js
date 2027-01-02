(() => {
"use strict";

/*
 * DreamLite Historical Parity Deep Audit V1.1.0
 *
 * READ ONLY
 *
 * 检查：
 * 1. Layer 13 / Layer 14 当前检查点
 * 2. Layer 13 / Layer 14 当前 Parity
 * 3. 历史归档 Parity 记录
 * 4. Layer 2-27 历史 Parity 关联记录
 * 5. Token IDs / 输入输出关联信息
 *
 * 不执行 GPU
 * 不写入 IndexedDB
 * 不删除 IndexedDB
 * 不覆盖任何检查点
 */

const VERSION = "1.1.0";

const DB_NAME = "dreamlite-layer-state-v1";
const STORE = "states";

let running = false;

const $ = id => document.getElementById(id);


/* =====================================================
   LOG
===================================================== */

function log(message) {

    const line =
        new Date().toLocaleTimeString() +
        " | HISTORICAL PARITY AUDIT | " +
        message;

    console.log(line);

    const box = $("dreamliteHistoryParityLog");

    if (box) {

        box.textContent +=
            (box.textContent ? "\n" : "") +
            line;

        box.scrollTop = box.scrollHeight;
    }
}


/* =====================================================
   READ ONLY DATABASE
===================================================== */

function openReadOnlyDB() {

    return new Promise((resolve, reject) => {

        const request = indexedDB.open(DB_NAME);

        request.onupgradeneeded = () => {

            try {
                request.transaction.abort();
            } catch (_) {}

            reject(
                new Error(
                    "数据库不存在或版本异常，停止只读审计。"
                )
            );
        };

        request.onsuccess = () => {

            const db = request.result;

            if (!db.objectStoreNames.contains(STORE)) {

                db.close();

                reject(
                    new Error(
                        "缺少 IndexedDB 数据表：" + STORE
                    )
                );

                return;
            }

            resolve(db);
        };

        request.onerror = () => {

            reject(
                request.error ||
                new Error("IndexedDB 打开失败")
            );
        };

        request.onblocked = () => {

            reject(
                new Error("IndexedDB 被其他操作阻塞")
            );
        };
    });
}


async function readAllRecords() {

    const db = await openReadOnlyDB();

    try {

        return await new Promise((resolve, reject) => {

            const transaction =
                db.transaction([STORE], "readonly");

            const store =
                transaction.objectStore(STORE);

            const request = store.getAll();

            request.onsuccess = () => {

                resolve(request.result || []);
            };

            request.onerror = () => {

                reject(
                    request.error ||
                    new Error("IndexedDB getAll 读取失败")
                );
            };

            transaction.onerror = () => {

                reject(
                    transaction.error ||
                    new Error("只读事务失败")
                );
            };
        });

    } finally {

        db.close();
    }
}


/* =====================================================
   SAFE VALUE SUMMARY
===================================================== */

function isTypedArray(value) {

    return (
        ArrayBuffer.isView(value) &&
        !(value instanceof DataView)
    );
}


function summarizeTypedArray(value) {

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

    for (
        let i = 0;
        i < value.length;
        i += step
    ) {

        const x = Number(value[i]);

        sampled++;

        if (!Number.isFinite(x)) {
            continue;
        }

        finite++;

        if (x !== 0) {
            nonzero++;
        }

        if (x < min) {
            min = x;
        }

        if (x > max) {
            max = x;
        }

        sum += x;
    }

    return {

        type: value.constructor.name,

        length: value.length,

        sampled,

        finiteSampled: finite,

        nonzeroSampled: nonzero,

        minSampled:
            finite ? min : null,

        maxSampled:
            finite ? max : null,

        meanSampled:
            finite ? sum / finite : null
    };
}


function summarizeValue(value, depth = 0) {

    if (value === null) {
        return null;
    }

    if (value === undefined) {
        return "undefined";
    }

    if (
        typeof value === "string" ||
        typeof value === "number" ||
        typeof value === "boolean"
    ) {

        if (
            typeof value === "string" &&
            value.length > 300
        ) {

            return value.slice(0, 300) + "...";
        }

        return value;
    }

    if (value instanceof ArrayBuffer) {

        return {

            type: "ArrayBuffer",

            byteLength: value.byteLength
        };
    }

    if (isTypedArray(value)) {

        return summarizeTypedArray(value);
    }

    if (Array.isArray(value)) {

        if (value.length <= 32 && depth < 3) {

            return value.map(item =>
                summarizeValue(item, depth + 1)
            );
        }

        return {

            type: "Array",

            length: value.length,

            sample: value
                .slice(0, 8)
                .map(item =>
                    summarizeValue(item, depth + 1)
                )
        };
    }

    if (typeof value === "object") {

        if (depth >= 4) {

            return {

                type: "Object",

                keys: Object.keys(value).slice(0, 60)
            };
        }

        const output = {};

        for (
            const key of Object.keys(value).slice(0, 100)
        ) {

            output[key] =
                summarizeValue(
                    value[key],
                    depth + 1
                );
        }

        return output;
    }

    return String(value);
}


/* =====================================================
   RECORD CLASSIFICATION
===================================================== */

function getKey(record) {

    return String(
        record?.key ??
        record?.id ??
        ""
    );
}


function classifyRecord(record) {

    const key = getKey(record);

    if (
        key === "layer-13" ||
        key === "layer-14"
    ) {

        return "CURRENT_CHECKPOINT";
    }

    if (
        key === "parity-13" ||
        key === "parity-14"
    ) {

        return "CURRENT_PARITY";
    }

    if (
        /archive-/i.test(key) &&
        /layer-(13|14)$/i.test(key)
    ) {

        return "ARCHIVED_CHECKPOINT";
    }

    if (
        /archive-/i.test(key) &&
        /parity-(13|14)$/i.test(key)
    ) {

        return "ARCHIVED_TARGET_PARITY";
    }

    if (
        /archive-/i.test(key) &&
        /parity-(2[0-7]|1[0-9]|[2-9])$/i.test(key)
    ) {

        return "ARCHIVED_LAYER_PARITY";
    }

    return null;
}


function extractParity(record) {

    if (!record || typeof record !== "object") {
        return null;
    }

    const candidates = [

        record.parity,

        record.result,

        record.metrics,

        record.summary,

        record.audit,

        record
    ];

    const wanted = [

        "elements",

        "totalElements",

        "passCount",

        "passedElements",

        "failCount",

        "failedElements",

        "maxAbs",

        "maxAbsoluteError",

        "maxRel",

        "maxRelativeError",

        "rmse",

        "p99",

        "absTolerance",

        "relativeTolerance",

        "passed",

        "success",

        "status",

        "result"
    ];

    for (const candidate of candidates) {

        if (
            !candidate ||
            typeof candidate !== "object"
        ) {
            continue;
        }

        const output = {};

        for (const key of wanted) {

            if (candidate[key] !== undefined) {

                output[key] = candidate[key];
            }
        }

        if (Object.keys(output).length) {

            return output;
        }
    }

    return null;
}


/* =====================================================
   TOKEN IDS
===================================================== */

function extractTokenIds(record) {

    if (!record || typeof record !== "object") {
        return null;
    }

    const candidates = [

        record.tokenIds,

        record.inputTokenIds,

        record.tokens,

        record.metadata?.tokenIds,

        record.metadata?.inputTokenIds
    ];

    for (const value of candidates) {

        if (value !== undefined && value !== null) {

            return summarizeValue(value);
        }
    }

    return null;
}


/* =====================================================
   INPUT / OUTPUT REFERENCES
===================================================== */

function extractReferences(record) {

    if (!record || typeof record !== "object") {

        return null;
    }

    return {

        inputSource:
            record.inputSource ??
            record.inputKey ??
            record.sourceKey ??
            record.inputCheckpoint ??
            null,

        outputSource:
            record.outputSource ??
            record.outputKey ??
            record.resultKey ??
            record.outputCheckpoint ??
            null,

        sourceLayer:
            record.sourceLayer ??
            record.inputLayer ??
            null,

        targetLayer:
            record.layerIndex ??
            record.layer ??
            record.targetLayer ??
            null,

        method:
            record.method ??
            record.executionMethod ??
            null,

        checkedAt:
            record.checkedAt ??
            record.timestamp ??
            record.createdAt ??
            null,

        savedAt:
            record.savedAt ??
            record.createdAt ??
            null
    };
}


/* =====================================================
   RECORD REPORT
===================================================== */

function buildRecordReport(record) {

    const key = getKey(record);

    return {

        key,

        category: classifyRecord(record),

        version:
            record.version ??
            record.auditVersion ??
            "unknown",

        status:
            record.status ??
            record.resultStatus ??
            null,

        layerIndex:
            record.layerIndex ??
            record.layer ??
            null,

        parity:
            extractParity(record),

        tokenIds:
            extractTokenIds(record),

        references:
            extractReferences(record),

        fields:
            Object.keys(record || {}),

        details:
            summarizeValue(record)
    };
}


/* =====================================================
   MAIN AUDIT
===================================================== */

async function run() {

    if (running) {

        log("WARN | 审计正在执行，请勿重复点击");

        return;
    }

    running = true;

    const button =
        $("dreamliteHistoryParityStart");

    if (button) {
        button.disabled = true;
    }

    const box =
        $("dreamliteHistoryParityLog");

    if (box) {
        box.textContent = "";
    }

    const status =
        $("dreamliteHistoryParityStatus");

    try {

        log("========== DEEP AUDIT START ==========");

        log("VERSION | " + VERSION);

        log("MODE | READ ONLY");

        log("INFO | 不执行 GPU");

        log("INFO | 不写入 IndexedDB");

        log("INFO | 不删除或覆盖检查点");

        const records =
            await readAllRecords();

        log(
            "PASS | IndexedDB 读取完成 | Records=" +
            records.length
        );

        const selected = records
            .filter(record =>
                classifyRecord(record) !== null
            )
            .sort((a, b) =>
                getKey(a).localeCompare(getKey(b))
            );

        log(
            "INFO | 目标相关记录数量=" +
            selected.length
        );

        const report = {

            version: VERSION,

            timestamp: new Date().toISOString(),

            readOnly: true,

            gpuExecuted: false,

            database: DB_NAME,

            store: STORE,

            totalRecords: records.length,

            selectedCount: selected.length,

            records: [],

            summary: {}
        };

        const categories = {

            CURRENT_CHECKPOINT: [],

            CURRENT_PARITY: [],

            ARCHIVED_CHECKPOINT: [],

            ARCHIVED_TARGET_PARITY: [],

            ARCHIVED_LAYER_PARITY: []
        };

        for (const record of selected) {

            const item =
                buildRecordReport(record);

            report.records.push(item);

            categories[item.category].push(item);

            log(
                "RECORD | " +
                item.key +
                " | Category=" +
                item.category +
                " | Version=" +
                item.version
            );

            if (item.parity) {

                const p = item.parity;

                log(
                    "METRICS | " +
                    item.key +
                    " | Elements=" +
                    (p.elements ??
                     p.totalElements ??
                     "?") +
                    " | PASS=" +
                    (p.passCount ??
                     p.passedElements ??
                     "?") +
                    " | FAIL=" +
                    (p.failCount ??
                     p.failedElements ??
                     "?") +
                    " | MaxAbs=" +
                    (p.maxAbs ??
                     p.maxAbsoluteError ??
                     "?") +
                    " | MaxRel=" +
                    (p.maxRel ??
                     p.maxRelativeError ??
                     "?") +
                    " | RMSE=" +
                    (p.rmse ?? "?") +
                    " | P99=" +
                    (p.p99 ?? "?")
                );

            } else {

                log(
                    "INFO | " +
                    item.key +
                    " | 未发现标准 Parity 指标字段"
                );
            }

            if (item.references) {

                log(
                    "REFERENCE | " +
                    item.key +
                    " | " +
                    JSON.stringify(item.references)
                );
            }

            if (item.tokenIds !== null) {

                log(
                    "TOKEN | " +
                    item.key +
                    " | " +
                    JSON.stringify(item.tokenIds)
                );
            }
        }


        /* -----------------------------------------
           CURRENT CHECKPOINTS
        ----------------------------------------- */

        const layer13 =
            categories.CURRENT_CHECKPOINT.find(
                item => item.key === "layer-13"
            );

        const layer14 =
            categories.CURRENT_CHECKPOINT.find(
                item => item.key === "layer-14"
            );


        /* -----------------------------------------
           CURRENT PARITY
        ----------------------------------------- */

        const parity13 =
            categories.CURRENT_PARITY.find(
                item => item.key === "parity-13"
            );

        const parity14 =
            categories.CURRENT_PARITY.find(
                item => item.key === "parity-14"
            );


        /* -----------------------------------------
           SUMMARY
        ----------------------------------------- */

        report.summary = {

            layer13CheckpointExists:
                Boolean(layer13),

            layer14CheckpointExists:
                Boolean(layer14),

            layer13ParityExists:
                Boolean(parity13),

            layer14ParityExists:
                Boolean(parity14),

            archivedCheckpointCount:
                categories.ARCHIVED_CHECKPOINT.length,

            archivedTargetParityCount:
                categories.ARCHIVED_TARGET_PARITY.length,

            archivedLayerParityCount:
                categories.ARCHIVED_LAYER_PARITY.length,

            currentLayer13Parity:
                parity13?.parity ?? null,

            currentLayer14Parity:
                parity14?.parity ?? null,

            numericalParityVerified: false,

            reason:
                "本审计只读取历史记录；必须核对实际输入输出、指标和测试来源，不能仅凭记录存在判定数值一致性通过。"
        };


        report.categories = categories;


        /* -----------------------------------------
           FINAL LOG
        ----------------------------------------- */

        log("========== SUMMARY ==========");

        log(
            "RESULT | Layer 13 checkpoint=" +
            Boolean(layer13)
        );

        log(
            "RESULT | Layer 14 checkpoint=" +
            Boolean(layer14)
        );

        log(
            "RESULT | Layer 13 parity=" +
            Boolean(parity13)
        );

        log(
            "RESULT | Layer 14 parity=" +
            Boolean(parity14)
        );

        log(
            "RESULT | Archived checkpoints=" +
            categories.ARCHIVED_CHECKPOINT.length
        );

        log(
            "RESULT | Archived target parity=" +
            categories.ARCHIVED_TARGET_PARITY.length
        );

        log(
            "RESULT | Archived Layer parity=" +
            categories.ARCHIVED_LAYER_PARITY.length
        );

        log(
            "INFO | NumericalParityVerified=false"
        );

        log(
            "INFO | 记录存在不等于数值一致性通过"
        );

        log(
            "INFO | 结构有效不等于 GPU/CPU 数值对照通过"
        );

        log(
            "PASS | READ ONLY DEEP AUDIT COMPLETE"
        );


        /* -----------------------------------------
           SAVE REPORT IN MEMORY ONLY
           不写 IndexedDB
        ----------------------------------------- */

        window.DreamLiteHistoricalParityAudit.lastReport =
            report;


        /* -----------------------------------------
           STATUS
        ----------------------------------------- */

        if (status) {

            status.textContent =

                "Layer 13/14 历史 Parity 深度审计完成\n\n" +

                "IndexedDB 总记录：" +
                records.length + "\n" +

                "相关记录：" +
                selected.length + "\n\n" +

                "Layer 13 检查点：" +
                (layer13 ? "存在" : "不存在") + "\n" +

                "Layer 14 检查点：" +
                (layer14 ? "存在" : "不存在") + "\n" +

                "Layer 13 Parity：" +
                (parity13 ? "存在" : "不存在") + "\n" +

                "Layer 14 Parity：" +
                (parity14 ? "存在" : "不存在") + "\n\n" +

                "历史检查点：" +
                categories.ARCHIVED_CHECKPOINT.length + "\n" +

                "历史目标 Parity：" +
                categories.ARCHIVED_TARGET_PARITY.length + "\n" +

                "历史层 Parity：" +
                categories.ARCHIVED_LAYER_PARITY.length + "\n\n" +

                "数值一致性最终判定：尚未验证\n" +

                "数据库修改：无\n" +

                "GPU 执行：无";
        }

        return report;

    } catch (error) {

        log(
            "FATAL | " +
            (error?.message || String(error))
        );

        if (status) {

            status.textContent =
                "审计失败\n" +
                (error?.message || String(error));
        }

        console.error(
            "[DreamLite Historical Parity Audit]",
            error
        );

        return null;

    } finally {

        running = false;

        if (button) {
            button.disabled = false;
        }
    }
}


/* =====================================================
   CARD INSTALLATION
===================================================== */

function install() {

    const target = $("tab-image");

    if (!target) {
        return false;
    }

    let card =
        $("dreamliteHistoryParityCard");

    if (card) {

        const button =
            $("dreamliteHistoryParityStart");

        if (
            button &&
            !button.dataset.auditBound
        ) {

            button.addEventListener(
                "click",
                run
            );

            button.dataset.auditBound = "true";
        }

        return true;
    }


    card = document.createElement("section");

    card.id = "dreamliteHistoryParityCard";

    card.className = "card";

    card.style.border =
        "1px solid #22c55e";

    card.style.marginBottom =
        "14px";

    card.innerHTML = `
<h3 style="color:#86efac">
DreamLite Historical Parity Deep Audit V1.1.0
</h3>

<p class="hint">
只读检查 Layer 13/14 当前检查点及历史 Parity 归档。
不执行 GPU，不写入、删除或覆盖任何检查点。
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
style="
width:100%;
background:#15803d;
color:white;
border:0;
border-radius:10px;
padding:13px;
font-weight:bold">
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
`;

    const anchor =
        $("dreamliteCheckpointAuditCard");

    if (
        anchor &&
        anchor.parentNode === target
    ) {

        target.insertBefore(
            card,
            anchor.nextSibling
        );

    } else {

        target.appendChild(card);
    }

    const button =
        $("dreamliteHistoryParityStart");

    if (button) {

        button.addEventListener(
            "click",
            run
        );

        button.dataset.auditBound = "true";
    }

    return true;
}


/* =====================================================
   BOOT
===================================================== */

function boot() {

    if (install()) {
        return;
    }

    const observer =
        new MutationObserver(() => {

            if (install()) {
                observer.disconnect();
            }
        });

    observer.observe(
        document.documentElement,
        {
            childList: true,
            subtree: true
        }
    );

    setTimeout(() => {

        observer.disconnect();

    }, 30000);
}


/* =====================================================
   PUBLIC API
===================================================== */

window.DreamLiteHistoricalParityAudit = {

    version: VERSION,

    run,

    install,

    getLastReport() {

        return this.lastReport || null;
    },

    lastReport: null
};


/* =====================================================
   START
===================================================== */

if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        boot,
        { once: true }
    );

} else {

    boot();
}

console.log(
    "DreamLite Historical Parity Deep Audit " +
    VERSION +
    " loaded."
);

})();
