(() => {
"use strict";

/*
 * DreamLite Layer 13/14 Current Association Audit V1.0.0
 * READ ONLY
 * 不执行 GPU，不写入、删除或覆盖任何检查点。
 */

const VERSION = "1.0.0";
const DB_NAME = "dreamlite-layer-state-v1";
const STORE_NAME = "states";

let running = false;

function openReadOnlyDB() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME);

        request.onupgradeneeded = () => {
            try {
                request.transaction.abort();
            } catch (_) {}

            reject(new Error(
                "数据库不存在或需要升级；为保护数据，审计已停止。"
            ));
        };

        request.onsuccess = () => {
            const db = request.result;

            if (!db.objectStoreNames.contains(STORE_NAME)) {
                db.close();
                reject(new Error("缺少数据表：" + STORE_NAME));
                return;
            }

            resolve(db);
        };

        request.onerror = () => {
            reject(request.error || new Error("IndexedDB 打开失败"));
        };

        request.onblocked = () => {
            reject(new Error("IndexedDB 正被其他操作阻塞"));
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

            const request = tx
                .objectStore(STORE_NAME)
                .getAll();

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

function getKey(record) {
    return String(
        record && (record.key || record.id) || ""
    );
}

function sameArray(a, b) {
    return Array.isArray(a) &&
        Array.isArray(b) &&
        a.length === b.length &&
        a.every((v, i) => Number(v) === Number(b[i]));
}

function checkpointInfo(record, expectedLayer) {
    if (!record) {
        return {
            exists: false,
            valid: false,
            reason: "不存在"
        };
    }

    const info = {
        exists: true,
        key: getKey(record),
        version: record.version || "unknown",
        savedAt: record.savedAt || record.createdAt || null,
        layerIndex: Number(record.layerIndex),
        sequenceLength: Number(record.sequenceLength),
        hiddenSize: Number(record.hiddenSize),
        outputShape: record.outputShape || null,
        tokenIds: Array.isArray(record.tokenIds)
            ? record.tokenIds.slice()
            : null,
        ropeType: record.ropeType || null,
        byteLength: record.hiddenStates instanceof ArrayBuffer
            ? record.hiddenStates.byteLength
            : null,
        finite: false,
        nonzero: 0,
        valid: false,
        reason: ""
    };

    if (info.layerIndex !== expectedLayer) {
        info.reason = "layerIndex 不匹配";
        return info;
    }

    if (!(record.hiddenStates instanceof ArrayBuffer)) {
        info.reason = "hiddenStates 不是 ArrayBuffer";
        return info;
    }

    if (
        !Number.isInteger(info.sequenceLength) ||
        info.sequenceLength < 1 ||
        info.sequenceLength > 16
    ) {
        info.reason = "sequenceLength 无效";
        return info;
    }

    if (info.hiddenSize !== 2048) {
        info.reason = "hiddenSize 不是 2048";
        return info;
    }

    if (
        record.hiddenStates.byteLength !==
        info.sequenceLength * 2048 * 4
    ) {
        info.reason = "hiddenStates 字节长度与 Shape 不符";
        return info;
    }

    if (
        !Array.isArray(record.tokenIds) ||
        record.tokenIds.length !== info.sequenceLength
    ) {
        info.reason = "tokenIds 长度与 sequenceLength 不符";
        return info;
    }

    const values = new Float32Array(record.hiddenStates);

    let nonzero = 0;

    for (let i = 0; i < values.length; i++) {
        if (!Number.isFinite(values[i])) {
            info.reason = "hiddenStates 含 NaN/Infinity";
            return info;
        }

        if (values[i] !== 0) {
            nonzero++;
        }
    }

    info.finite = true;
    info.nonzero = nonzero;

    if (nonzero === 0) {
        info.reason = "hiddenStates 全零";
        return info;
    }

    info.valid = true;
    info.reason = "结构、长度、Token 数量及有限值检查通过";

    return info;
}

function timeValue(value) {
    if (!value) return null;

    const n = Date.parse(value);

    return Number.isFinite(n) ? n : null;
}

function log(box, message) {
    const line =
        new Date().toLocaleTimeString() +
        " | L13/14 ASSOCIATION AUDIT | " +
        message;

    console.log(line);

    box.textContent +=
        (box.textContent ? "\n" : "") + line;

    box.scrollTop = box.scrollHeight;
}

function addCard() {
    if (
        document.getElementById(
            "dreamliteLayer1314AssociationCard"
        )
    ) {
        return;
    }

    const host =
        document.getElementById("dreamliteGpuSection") ||
        document.getElementById("tab-image");

    if (!host) return;

    const card = document.createElement("div");

    card.className = "card";
    card.id = "dreamliteLayer1314AssociationCard";
    card.style.border = "1px solid #38bdf8";
    card.style.marginTop = "14px";

    card.innerHTML =
        '<h3 style="margin:0 0 8px;color:#7dd3fc">' +
        'DreamLite Layer 13/14 当前检查点关联验证 V' +
        VERSION +
        '</h3>' +

        '<p class="hint">' +
        '只读检查当前 Layer 12/13/14、Token ID、Shape、保存时间及历史 Layer 14 候选。' +
        '不会执行 GPU/CPU 前向，不会写入、删除或覆盖任何记录。' +
        '</p>' +

        '<button type="button" ' +
        'id="dreamliteLayer1314AssociationStart" ' +
        'style="width:100%;background:#0369a1">' +
        '开始只读关联验证' +
        '</button>' +

        '<div id="dreamliteLayer1314AssociationStatus" ' +
        'class="hint" style="margin:10px 0">' +
        '等待执行。请不要点击 Layer 13 GPU 执行按钮。' +
        '</div>' +

        '<pre id="dreamliteLayer1314AssociationLog" ' +
        'style="white-space:pre-wrap;overflow-wrap:anywhere;' +
        'background:#080d18;color:#bae6fd;padding:10px;' +
        'border-radius:10px;max-height:520px;overflow:auto;' +
        'font-size:11px;line-height:1.55">' +
        '等待只读关联验证……' +
        '</pre>';

    host.appendChild(card);

    document
        .getElementById("dreamliteLayer1314AssociationStart")
        .addEventListener("click", run);
}

async function run() {
    if (running) return;

    running = true;

    const button = document.getElementById(
        "dreamliteLayer1314AssociationStart"
    );

    const status = document.getElementById(
        "dreamliteLayer1314AssociationStatus"
    );

    const box = document.getElementById(
        "dreamliteLayer1314AssociationLog"
    );

    if (button) button.disabled = true;
    if (box) box.textContent = "";

    try {
        log(box, "========== START ==========");
        log(box, "VERSION | " + VERSION);
        log(box, "MODE | READ ONLY");
        log(box, "GPU EXECUTED | false");
        log(box, "DATABASE WRITE | false");

        const records = await readAllRecords();

        const byKey = new Map(
            records.map(record => [
                getKey(record),
                record
            ])
        );

        const current12 = byKey.get("layer-12") || null;
        const current13 = byKey.get("layer-13") || null;
        const current14 = byKey.get("layer-14") || null;

        const parity13 = byKey.get("parity-13") || null;
        const parity14 = byKey.get("parity-14") || null;

        const i12 = checkpointInfo(current12, 12);
        const i13 = checkpointInfo(current13, 13);
        const i14 = checkpointInfo(current14, 14);

        log(box,
            "PASS | IndexedDB read | records=" + records.length
        );

        log(box, "CURRENT L12 | " + JSON.stringify(i12));
        log(box, "CURRENT L13 | " + JSON.stringify(i13));
        log(box, "CURRENT L14 | " + JSON.stringify(i14));

        log(box,
            "CURRENT PARITY | layer13=" +
            Boolean(parity13) +
            " | layer14=" +
            Boolean(parity14)
        );

        let tokenMatch12to13 = null;

        if (i12.exists && i13.exists && i12.valid && i13.valid) {
            tokenMatch12to13 =
                i12.sequenceLength === i13.sequenceLength &&
                sameArray(i12.tokenIds, i13.tokenIds);
        }

        log(box,
            "L12->L13 TOKEN MATCH | " + tokenMatch12to13
        );

        let timeOrder12to13 = null;

        const t12 = timeValue(i12.savedAt);
        const t13 = timeValue(i13.savedAt);

        if (t12 !== null && t13 !== null) {
            timeOrder12to13 = t13 >= t12;
        }

        log(box,
            "L12->L13 SAVE TIME ORDER | " + timeOrder12to13
        );

        const archived14 = records
            .filter(record =>
                /archive-/i.test(getKey(record)) &&
                /layer-14$/i.test(getKey(record))
            )
            .map(record => ({
                record,
                info: checkpointInfo(record, 14)
            }))
            .sort((a, b) =>
                (timeValue(b.info.savedAt) || 0) -
                (timeValue(a.info.savedAt) || 0)
            );

        log(box,
            "ARCHIVED L14 CHECKPOINTS | count=" +
            archived14.length
        );

        const candidates = [];

        for (const item of archived14) {
            const info = item.info;

            const tokenMatch =
                i13.valid &&
                info.valid &&
                info.sequenceLength === i13.sequenceLength &&
                sameArray(info.tokenIds, i13.tokenIds);

            const laterThanCurrent13 =
                timeValue(info.savedAt) !== null &&
                t13 !== null &&
                timeValue(info.savedAt) >= t13;

            candidates.push({
                key: info.key,
                savedAt: info.savedAt,
                valid: info.valid,
                tokenMatchCurrent13: tokenMatch,
                savedAtNotEarlierThanCurrent13: laterThanCurrent13,
                ropeType: info.ropeType,
                reason: info.reason
            });
        }

        candidates.slice(0, 12).forEach(candidate => {
            log(box,
                "ARCHIVED L14 CANDIDATE | " +
                JSON.stringify(candidate)
            );
        });

        const exactCandidate = candidates.find(candidate =>
            candidate.valid &&
            candidate.tokenMatchCurrent13 === true &&
            candidate.savedAtNotEarlierThanCurrent13 === true
        ) || null;

        log(box,
            "CURRENT L13->L14 ARCHIVE CANDIDATE | " +
            (
                exactCandidate
                    ? JSON.stringify(exactCandidate)
                    : "NONE"
            )
        );

        const report = {
            version: VERSION,
            timestamp: new Date().toISOString(),
            readOnly: true,
            gpuExecuted: false,
            databaseWritten: false,
            recordCount: records.length,

            layer12: i12,
            layer13: i13,
            layer14: i14,

            currentParity13Exists: Boolean(parity13),
            currentParity14Exists: Boolean(parity14),

            layer12To13TokenMatch: tokenMatch12to13,
            layer12To13SaveTimeOrder: timeOrder12to13,

            archivedLayer14Count: archived14.length,
            archivedLayer14Candidates: candidates,

            exactLayer14CandidateForCurrent13: exactCandidate,

            currentLayer13ReadyForParity:
                Boolean(
                    i13.valid &&
                    i12.valid &&
                    tokenMatch12to13 === true
                ),

            currentLayer14AssociationVerified:
                Boolean(exactCandidate),

            numericalParityVerified: false
        };

        window.DreamLiteLayer1314AssociationAudit = {
            version: VERSION,
            lastReport: report,
            run
        };

        log(box, "========== SUMMARY ==========");

        log(box,
            "RESULT | Current Layer 13 structural valid=" +
            i13.valid
        );

        log(box,
            "RESULT | Layer 12/13 token match=" +
            tokenMatch12to13
        );

        log(box,
            "RESULT | Current Layer 14 exists=" +
            i14.exists
        );

        log(box,
            "RESULT | Current Layer 13/14 numerical parity verified=false"
        );

        log(box,
            "RESULT | Historical Layer 14 matching candidate=" +
            Boolean(exactCandidate)
        );

        log(box,
            "INFO | Token 和时间匹配只是关联线索，不代表数值 Parity 通过。"
        );

        log(box,
            "PASS | READ ONLY ASSOCIATION AUDIT COMPLETE"
        );

        if (status) {
            status.textContent =
                "只读验证完成。Layer 13 结构有效：" +
                i13.valid +
                "；Layer 12/13 Token 匹配：" +
                tokenMatch12to13 +
                "；当前 Layer 14：" +
                i14.exists +
                "；匹配的历史 Layer 14 候选：" +
                Boolean(exactCandidate) +
                "。尚未执行任何数值 Parity。";
        }

    } catch (error) {
        log(box,
            "ERROR | " +
            (error && error.message || String(error))
        );

        if (status) {
            status.textContent =
                "验证未完成：" +
                (error && error.message || String(error));
        }

    } finally {
        running = false;

        if (button) button.disabled = false;
    }
}

if (document.readyState === "loading") {
    document.addEventListener(
        "DOMContentLoaded",
        addCard,
        { once: true }
    );
} else {
    addCard();
}

window.DreamLiteLayer1314AssociationAudit = {
    version: VERSION,
    lastReport: null,
    run
};

})();
