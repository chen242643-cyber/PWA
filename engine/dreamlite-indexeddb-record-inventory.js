(() => {
"use strict";

/*
 * DreamLite IndexedDB Record Inventory V1.0.0
 * READ ONLY
 * 不运行 GPU / CPU 前向
 * 不写入、删除或覆盖数据库
 */

const VERSION = "1.0.0";
const DB_NAME = "dreamlite-layer-state-v1";
const STORE_NAME = "states";

let running = false;

const $ = id => document.getElementById(id);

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
                    "数据库不存在或需要升级，已停止扫描以保护数据。"
                ));
            }
        };

        request.onsuccess = () => {
            const db = request.result;

            if (!db.objectStoreNames.contains(STORE_NAME)) {
                db.close();

                if (!settled) {
                    settled = true;
                    reject(new Error("缺少 states 数据表"));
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
                reject(new Error("IndexedDB 打开被阻塞"));
            }
        };
    });
}

async function readAll() {
    const db = await openReadOnlyDB();

    try {
        return await new Promise((resolve, reject) => {
            const tx = db.transaction(
                [STORE_NAME],
                "readonly"
            );

            const store = tx.objectStore(STORE_NAME);

            const recordsRequest = store.getAll();
            const keysRequest = store.getAllKeys();

            let records = null;
            let keys = null;

            function finish() {
                if (records !== null && keys !== null) {
                    resolve({
                        records,
                        keys,
                        storeInfo: {
                            keyPath: store.keyPath,
                            autoIncrement: store.autoIncrement,
                            indexes: Array.from(store.indexNames)
                        }
                    });
                }
            }

            recordsRequest.onsuccess = () => {
                records = recordsRequest.result || [];
                finish();
            };

            keysRequest.onsuccess = () => {
                keys = keysRequest.result || [];
                finish();
            };

            recordsRequest.onerror = () =>
                reject(recordsRequest.error);

            keysRequest.onerror = () =>
                reject(keysRequest.error);

            tx.onerror = () =>
                reject(tx.error || new Error("只读事务失败"));
        });
    } finally {
        db.close();
    }
}

function safeString(value) {
    try {
        return typeof value === "string"
            ? value
            : JSON.stringify(value);
    } catch (_) {
        return String(value);
    }
}

function summarizeValue(value) {
    if (value === undefined) return null;

    if (value instanceof ArrayBuffer) {
        return {
            type: "ArrayBuffer",
            byteLength: value.byteLength
        };
    }

    if (ArrayBuffer.isView(value)) {
        return {
            type: value.constructor.name,
            length: value.length,
            byteLength: value.byteLength
        };
    }

    if (Array.isArray(value)) {
        return {
            type: "Array",
            length: value.length,
            preview: value.slice(0, 8)
        };
    }

    if (value && typeof value === "object") {
        return {
            type: "Object",
            fields: Object.keys(value).slice(0, 30)
        };
    }

    if (typeof value === "string" && value.length > 150) {
        return value.slice(0, 150) + "...";
    }

    return value;
}

function inspectNested(record) {
    const output = [];

    function walk(obj, prefix, depth) {
        if (
            !obj ||
            typeof obj !== "object" ||
            depth > 4 ||
            output.length > 150
        ) {
            return;
        }

        for (const key of Object.keys(obj)) {
            let value;

            try {
                value = obj[key];
            } catch (_) {
                continue;
            }

            const path = prefix
                ? prefix + "." + key
                : key;

            if (
                /layer|parity|archive|checkpoint|savedAt|createdAt|recordType|kind|source|batch|sequence|hidden|token/i.test(key)
            ) {
                output.push({
                    path,
                    value: summarizeValue(value)
                });
            }

            if (
                value &&
                typeof value === "object" &&
                !(value instanceof ArrayBuffer) &&
                !ArrayBuffer.isView(value) &&
                !Array.isArray(value)
            ) {
                walk(value, path, depth + 1);
            }
        }
    }

    walk(record, "", 0);

    return output;
}

function getLayerMentions(record, key) {
    const text = [
        safeString(key),
        safeString(record.key),
        safeString(record.id),
        safeString(record.layerIndex),
        safeString(record.recordType),
        safeString(record.type),
        safeString(record.kind),
        safeString(record.source),
        safeString(record.archiveId),
        safeString(record.batchId)
    ].join(" ");

    return [
        ...new Set(
            text.match(
                /(?:layer|parity)[-_ ]?(?:12|13|14)(?!\d)/gi
            ) || []
        )
    ];
}

function inspectRecord(record, primaryKey, index) {
    const r = record && typeof record === "object"
        ? record
        : { value: record };

    const fields = Object.keys(r);

    const hidden =
        r.hiddenStates ??
        r.hidden_state ??
        r.hidden ??
        null;

    const tokens =
        r.tokenIds ??
        r.token_ids ??
        r.inputTokenIds ??
        null;

    return {
        index,

        primaryKey: safeString(primaryKey),

        key: safeString(
            r.key ?? r.id ?? primaryKey
        ),

        fields,

        layerIndex: r.layerIndex ?? null,

        version: r.version ?? null,

        savedAt:
            r.savedAt ??
            r.createdAt ??
            r.timestamp ??
            null,

        recordType:
            r.recordType ??
            r.kind ??
            r.type ??
            null,

        source: r.source ?? null,

        archiveId: r.archiveId ?? null,

        batchId: r.batchId ?? null,

        sequenceLength: r.sequenceLength ?? null,

        hiddenSize: r.hiddenSize ?? null,

        outputShape: r.outputShape ?? null,

        hiddenStates: summarizeValue(hidden),

        tokenIds: Array.isArray(tokens)
            ? {
                count: tokens.length,
                preview: tokens.slice(0, 8)
            }
            : summarizeValue(tokens),

        layerMentions: getLayerMentions(r, primaryKey),

        metadata: inspectNested(r)
    };
}

function matchesLayer(info, layer) {
    const text = [
        info.key,
        info.primaryKey,
        String(info.layerIndex),
        safeString(info.layerMentions),
        safeString(info.metadata)
    ].join(" ");

    return (
        Number(info.layerIndex) === layer ||
        new RegExp(
            "(?:layer|parity)[-_ ]?" + layer + "(?!\\\\d)",
            "i"
        ).test(text)
    );
}

function log(message) {
    const line =
        new Date().toLocaleTimeString() +
        " | DB INVENTORY | " +
        message;

    console.log(line);

    const box = $("dreamliteDBInventoryLog");

    if (box) {
        box.textContent +=
            (box.textContent ? "\n" : "") + line;

        box.scrollTop = box.scrollHeight;
    }
}

async function run() {
    if (running) return;

    running = true;

    const button = $("dreamliteDBInventoryStart");
    const status = $("dreamliteDBInventoryStatus");

    if (button) button.disabled = true;

    const box = $("dreamliteDBInventoryLog");

    if (box) box.textContent = "";

    try {
        log("========== START ==========");
        log("VERSION | " + VERSION);
        log("MODE | READ ONLY");
        log("GPU EXECUTED | false");
        log("CPU FORWARD | false");
        log("DATABASE WRITE | false");

        const data = await readAll();

        const infos = data.records.map((record, index) =>
            inspectRecord(record, data.keys[index], index)
        );

        log("PASS | DATABASE READ | records=" + infos.length);

        log("STORE INFO | " + JSON.stringify(data.storeInfo));

        log(
            "ALL PRIMARY KEYS | " +
            infos.map(x => x.primaryKey).join(" || ")
        );

        for (const layer of [12, 13, 14]) {
            const found = infos.filter(info =>
                matchesLayer(info, layer)
            );

            log(
                "LAYER " + layer +
                " MATCH COUNT | " + found.length
            );

            found.forEach(info => {
                log(
                    "LAYER " + layer +
                    " RECORD | " +
                    JSON.stringify(info)
                );
            });
        }

        const parity = infos.filter(info => {
            const text = [
                info.key,
                info.primaryKey,
                info.fields.join(" "),
                safeString(info.metadata)
            ].join(" ");

            return /parity[-_ ]?(13|14)/i.test(text);
        });

        log("PARITY 13/14 COUNT | " + parity.length);

        parity.forEach(info => {
            log("PARITY RECORD | " + JSON.stringify(info));
        });

        const hidden = infos.filter(info =>
            info.hiddenStates !== null
        );

        log(
            "HIDDEN STATES RECORD COUNT | " +
            hidden.length
        );

        hidden
            .filter(info =>
                matchesLayer(info, 12) ||
                matchesLayer(info, 13) ||
                matchesLayer(info, 14)
            )
            .forEach(info => {
                log(
                    "HIDDEN CANDIDATE | " +
                    JSON.stringify(info)
                );
            });

        log("========== SUMMARY ==========");

        log("TOTAL RECORDS | " + infos.length);

        log("LAYER 12 | " +
            infos.filter(x => matchesLayer(x, 12)).length);

        log("LAYER 13 | " +
            infos.filter(x => matchesLayer(x, 13)).length);

        log("LAYER 14 | " +
            infos.filter(x => matchesLayer(x, 14)).length);

        log("PARITY 13/14 | " + parity.length);

        log("PASS | READ ONLY INVENTORY COMPLETE");

        window.DreamLiteIndexedDBInventory = {
            version: VERSION,
            recordCount: infos.length,
            all: infos,
            parity
        };

        if (status) {
            status.textContent =
                "扫描完成，共 " + infos.length +
                " 条记录。请复制下方日志发回。";
        }

    } catch (error) {
        log(
            "FAIL | " +
            (error.stack || error.message || String(error))
        );

        if (status) {
            status.textContent =
                "扫描失败：" + error.message;
        }

    } finally {
        running = false;

        if (button) button.disabled = false;
    }
}

function install() {
    if ($("dreamliteDBInventoryCard")) return;

    const host =
        $("dreamliteGpuSection") ||
        $("tab-image");

    if (!host) return;

    const card = document.createElement("div");

    card.className = "card";
    card.id = "dreamliteDBInventoryCard";

    card.style.cssText =
        "border:1px solid #f59e0b;margin-top:14px";

    card.innerHTML = `
        <h3 style="color:#fcd34d">
            DreamLite IndexedDB 全记录只读盘点 V${VERSION}
        </h3>

        <p class="hint">
            扫描全部数据库记录、真实主键、字段、
            Layer 12/13/14 标记及 Hidden States 类型。
            不运行 GPU/CPU，不修改任何数据。
        </p>

        <button
            id="dreamliteDBInventoryStart"
            type="button"
            style="width:100%;background:#b45309">
            开始完整只读数据库扫描
        </button>

        <div
            id="dreamliteDBInventoryStatus"
            class="hint"
            style="margin:10px 0">
            等待扫描。请勿启动 Layer 13 GPU。
        </div>

        <pre
            id="dreamliteDBInventoryLog"
            style="
                white-space:pre-wrap;
                overflow-wrap:anywhere;
                background:#080d18;
                color:#fde68a;
                padding:10px;
                border-radius:10px;
                max-height:620px;
                overflow:auto;
                font-size:11px;
                line-height:1.5">
等待执行……
        </pre>
    `;

    host.appendChild(card);

    $("dreamliteDBInventoryStart")
        .addEventListener("click", run);
}

window.DreamLiteIndexedDBInventory = {
    version: VERSION,
    run
};

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", install);
} else {
    install();
}

})();
