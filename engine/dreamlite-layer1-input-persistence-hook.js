/**
 * DreamLite Layer 1 Input Persistence Hook
 * V1.0.0
 *
 * 修复：
 * Layer 1 checkpoint 缺少 Layer 0 inputHiddenStates
 *
 * 不修改模型权重
 * 不重新导入模型
 * 不伪造 GPU 输出
 *
 * 在真实 Layer 1 GPU 输出保存时，
 * 将实际使用的 Layer 0 MLP GPU 输出
 * 一并写入 IndexedDB。
 */

(() => {
"use strict";

const VERSION = "1.0.0";

const DB_NAME = "dreamlite-layer-state-v1";
const STORE_NAME = "states";

const HIDDEN = 2048;

const PATCH_KEY =
    "__DREAMLITE_LAYER1_INPUT_PERSISTENCE_V1__";

if (window[PATCH_KEY]?.installed) {
    console.log("[DreamLite Input Persistence] Already installed");
    return;
}

function log(message) {
    const line =
        new Date().toLocaleTimeString() +
        " | INPUT PERSISTENCE V" +
        VERSION +
        " | " +
        message;

    console.log(line);

    const box = document.getElementById(
        "dreamliteLayer0SequenceLog"
    );

    if (box) {
        box.textContent += "\n" + line;
        box.scrollTop = box.scrollHeight;
    }
}

function assert(condition, message) {
    if (!condition) {
        throw new Error(message);
    }
}

function sameIds(a, b) {
    if (!Array.isArray(a) || !Array.isArray(b)) {
        return false;
    }

    if (a.length !== b.length) {
        return false;
    }

    return a.every((value, index) =>
        value === b[index]
    );
}

function getRealLayer0Input(record) {

    const mlp =
        window.DreamLiteTextEncoderMLPResult;

    assert(
        mlp && mlp.success === true,
        "没有真实 Layer 0 MLP GPU 输出"
    );

    assert(
        mlp.layer0GPUExecutionComplete === true,
        "Layer 0 GPU 完成标志不存在"
    );

    assert(
        mlp.hiddenStates instanceof Float32Array,
        "Layer 0 GPU 输出不是 Float32Array"
    );

    const seq = Number(record.sequenceLength);

    assert(
        Number(mlp.sequenceLength) === seq,
        "Layer 0 / Layer 1 Token 数不一致"
    );

    assert(
        mlp.hiddenStates.length === seq * HIDDEN,
        "Layer 0 GPU 输出 Shape 不匹配"
    );

    assert(
        sameIds(mlp.tokenIds, record.tokenIds),
        "Layer 0 / Layer 1 Token IDs 不一致"
    );

    if (mlp.prompt && record.prompt) {
        assert(
            mlp.prompt === record.prompt,
            "Layer 0 / Layer 1 Prompt 不一致"
        );
    }

    for (const value of mlp.hiddenStates) {
        assert(
            Number.isFinite(value),
            "Layer 0 GPU 输出包含 NaN / Infinity"
        );
    }

    const source = mlp.hiddenStates;

    const buffer = source.buffer.slice(
        source.byteOffset,
        source.byteOffset + source.byteLength
    );

    return {
        buffer,
        sequenceLength: seq,
        tokenIds: mlp.tokenIds.slice()
    };
}

const originalPut =
    IDBObjectStore.prototype.put;

IDBObjectStore.prototype.put = function(
    value,
    ...args
) {

    try {

        const dbName =
            this.transaction?.db?.name;

        const storeName = this.name;

        if (
            dbName === DB_NAME &&
            storeName === STORE_NAME &&
            value &&
            value.key === "layer-1" &&
            Number(value.layerIndex) === 1
        ) {

            log("DETECTED | Layer 1 checkpoint write");

            const input =
                getRealLayer0Input(value);

            value = {
                ...value,

                inputShape: [
                    input.sequenceLength,
                    HIDDEN
                ],

                inputTokenIds:
                    input.tokenIds,

                inputHiddenStates:
                    input.buffer,

                inputPersistedBy:
                    "DreamLite Input Persistence V" +
                    VERSION,

                inputPersistedAt:
                    new Date().toISOString()
            };

            log(
                "PASS | Real Layer 0 Input Attached"
            );

            log(
                "INPUT SHAPE | " +
                JSON.stringify(value.inputShape)
            );

            log(
                "INPUT ELEMENTS | " +
                (input.sequenceLength * HIDDEN)
            );
        }

    } catch (error) {

        log(
            "FAIL | Layer 0 Input Persistence | " +
            (error.message || String(error))
        );

        throw error;
    }

    return originalPut.call(
        this,
        value,
        ...args
    );
};

window[PATCH_KEY] = {
    installed: true,
    version: VERSION,
    originalPut
};

window.DreamLiteLayer1InputPersistence = {
    version: VERSION,
    installed: true
};

log("PASS | IndexedDB Persistence Hook Installed");
log("WAIT | Waiting for real Layer 1 GPU checkpoint");

})();
