/**
 * DreamLite Text Encoder Full Forward Audit
 * V1.0.0
 *
 * 检查：
 * 1. Layer 1-27 IndexedDB 检查点
 * 2. Layer 1-27 Token IDs 连续性
 * 3. Layer 1-27 Prompt 一致性
 * 4. Layer 2-27 数值验证记录
 * 5. Layer 1 输入保存情况
 * 6. Final Norm 输出
 * 7. Final Norm CPU/GPU 数值验证
 * 8. 最终 Embeddings 完整性
 * 9. Pipeline Text Encoder 接口
 *
 * 只读检查，不重新计算 Transformer。
 * 不清理 IndexedDB。
 * 不重新导入模型。
 */

(() => {
"use strict";

const VERSION = "1.0.0";

const DB_NAME = "dreamlite-layer-state-v1";
const STORE_NAME = "states";

const HIDDEN = 2048;
const FIRST_LAYER = 1;
const LAST_LAYER = 27;

let running = false;

const $ = id => document.getElementById(id);

function assert(condition, message) {
    if (!condition) {
        throw new Error(message);
    }
}

function log(message) {

    const line =
        new Date().toLocaleTimeString() +
        " | TEXT FULL AUDIT V" +
        VERSION +
        " | " +
        message;

    console.log(line);

    const box = $("dreamliteTextFullAuditLog");

    if (box) {
        box.textContent +=
            (box.textContent ? "\n" : "") + line;

        box.scrollTop = box.scrollHeight;
    }
}

function openDB() {

    return new Promise((resolve, reject) => {

        const request = indexedDB.open(
            DB_NAME,
            1
        );

        request.onsuccess = () => {
            resolve(request.result);
        };

        request.onerror = () => {
            reject(request.error);
        };

    });
}

async function readRecord(key) {

    const db = await openDB();

    try {

        return await new Promise((resolve, reject) => {

            const tx = db.transaction(
                STORE_NAME,
                "readonly"
            );

            const request =
                tx.objectStore(STORE_NAME).get(key);

            request.onsuccess = () => {
                resolve(request.result || null);
            };

            request.onerror = () => {
                reject(request.error);
            };

        });

    } finally {
        db.close();
    }
}

function checkHidden(record, name) {

    assert(
        record,
        name + " 检查点不存在"
    );

    assert(
        record.hiddenStates instanceof ArrayBuffer,
        name + " Hidden States 格式错误"
    );

    const seq = Number(record.sequenceLength);

    const hidden = Number(record.hiddenSize);

    assert(
        Number.isInteger(seq) &&
        seq > 0 &&
        seq <= 16,
        name + " Sequence Length 异常"
    );

    assert(
        hidden === HIDDEN,
        name + " Hidden Size 错误"
    );

    assert(
        record.hiddenStates.byteLength ===
        seq * HIDDEN * 4,
        name + " Hidden States 字节长度错误"
    );

    const values = new Float32Array(
        record.hiddenStates
    );

    let invalid = 0;
    let nonZero = 0;

    for (const value of values) {

        if (!Number.isFinite(value)) {
            invalid++;
        }

        if (value !== 0) {
            nonZero++;
        }

    }

    assert(
        invalid === 0,
        name + " 存在 NaN / Infinity"
    );

    assert(
        nonZero > 0,
        name + " 输出全部为零"
    );

    return {
        sequenceLength: seq,
        hiddenSize: hidden,
        elements: values.length,
        tokenIds: record.tokenIds || [],
        prompt: record.prompt || "",
        invalid,
        nonZero
    };
}

function sameArray(a, b) {

    if (!Array.isArray(a) || !Array.isArray(b)) {
        return false;
    }

    if (a.length !== b.length) {
        return false;
    }

    for (let i = 0; i < a.length; i++) {

        if (a[i] !== b[i]) {
            return false;
        }

    }

    return true;
}

async function run() {

    if (running) return;

    running = true;

    const button = $("dreamliteTextFullAuditRun");

    if (button) {
        button.disabled = true;
    }

    const box = $("dreamliteTextFullAuditLog");

    if (box) {
        box.textContent = "";
    }

    const report = {

        version: VERSION,

        success: false,

        checkedLayers: [],

        failedLayers: [],

        checkpointChainVerified: false,

        tokenIdsVerified: false,

        promptVerified: false,

        layer1InputVerified: false,

        transformerParityVerified: false,

        finalNormVerified: false,

        finalNormParityVerified: false,

        embeddingsVerified: false,

        promptTemplateParityVerified: false,

        pipelineTextEncoderConnected: false,

        imageGenerationReady: false

    };

    try {

        log("========== FULL TEXT ENCODER AUDIT START ==========");

        /* =================================
           1. Runtime
        ================================= */

        const runtime =
            window.DreamLiteLocal?.runtime;

        assert(
            runtime &&
            runtime.status === "ready",
            "本地 Runtime 尚未就绪"
        );

        assert(
            runtime.device,
            "WebGPU Device 不存在"
        );

        log("PASS | Existing Local Runtime");

        log("PASS | Existing WebGPU Device");

        /* =================================
           2. Layer 1
        ================================= */

        const first = await readRecord("layer-1");

        const firstInfo = checkHidden(
            first,
            "Layer 1"
        );

        assert(
            first.layerIndex === 1,
            "Layer 1 编号错误"
        );

        assert(
            firstInfo.tokenIds.length > 0,
            "Layer 1 Token IDs 缺失"
        );

        report.checkedLayers.push(1);

        log("PASS | Layer 1 Checkpoint");

        log(
            "LAYER 1 SHAPE | [" +
            firstInfo.sequenceLength +
            ",2048]"
        );

        /* =================================
           3. Layer 1 Input
        ================================= */

        assert(
            first.inputHiddenStates instanceof ArrayBuffer,
            "Layer 1 缺少已保存的 Layer 0 输入"
        );

        assert(
            first.inputShape &&
            first.inputShape.length === 2 &&
            Number(first.inputShape[1]) === HIDDEN,
            "Layer 0 Input Shape 错误"
        );

        const inputValues = new Float32Array(
            first.inputHiddenStates
        );

        assert(
            inputValues.length ===
            firstInfo.sequenceLength * HIDDEN,
            "Layer 0 Input 长度错误"
        );

        for (const value of inputValues) {

            assert(
                Number.isFinite(value),
                "Layer 0 Input 存在非有限数值"
            );

        }

        assert(
            sameArray(
                first.inputTokenIds,
                first.tokenIds
            ),
            "Layer 0 / Layer 1 Token IDs 不一致"
        );

        report.layer1InputVerified = true;

        log("PASS | Layer 0 Input Persistence");

        log("PASS | Layer 0 / Layer 1 Token IDs");

        /* =================================
           4. Layer 2-27
        ================================= */

        let previous = first;

        let allParity = true;

        for (
            let layer = FIRST_LAYER + 1;
            layer <= LAST_LAYER;
            layer++
        ) {

            const record = await readRecord(
                "layer-" + layer
            );

            const info = checkHidden(
                record,
                "Layer " + layer
            );

            assert(
                Number(record.layerIndex) === layer,
                "Layer " + layer + " 编号错误"
            );

            assert(
                info.sequenceLength ===
                firstInfo.sequenceLength,
                "Layer " + layer + " Sequence Length 不一致"
            );

            assert(
                sameArray(
                    info.tokenIds,
                    firstInfo.tokenIds
                ),
                "Layer " + layer + " Token IDs 不一致"
            );

            assert(
                info.prompt === firstInfo.prompt,
                "Layer " + layer + " Prompt 不一致"
            );

            const parity = await readRecord(
                "parity-" + layer
            );

            if (
                !parity ||
                parity.status !== "PASS" ||
                !parity.parity ||
                parity.parity.passed !== true
            ) {

                allParity = false;

                report.failedLayers.push(layer);

            }

            report.checkedLayers.push(layer);

            previous = record;

            log(
                "PASS | Layer " +
                layer +
                " Checkpoint"
            );

        }

        report.checkpointChainVerified =
            report.checkedLayers.length === 27;

        assert(
            report.checkpointChainVerified,
            "Layer 1-27 检查点不完整"
        );

        report.tokenIdsVerified = true;

        report.promptVerified = true;

        log("PASS | Layer 1-27 Checkpoint Continuity");

        log("PASS | Layer 1-27 Token IDs Consistency");

        log("PASS | Layer 1-27 Prompt Consistency");

        /* =================================
           5. Layer 2-27 Numerical Parity
        ================================= */

        report.transformerParityVerified =
            allParity;

        if (allParity) {

            log("PASS | Layer 2-27 Numerical Parity");

        } else {

            log(
                "WAIT | Layer 2-27 Parity Records Incomplete"
            );

            log(
                "FAILED LAYERS | " +
                JSON.stringify(report.failedLayers)
            );

        }

        /* =================================
           6. Final Norm
        ================================= */

        const finalRecord = await readRecord(
            "text-final"
        );

        const finalInfo = checkHidden(
            finalRecord,
            "Final Norm"
        );

        assert(
            Number(finalRecord.layerIndex) === 27,
            "Final Norm Layer Index 错误"
        );

        assert(
            finalInfo.sequenceLength ===
            firstInfo.sequenceLength,
            "Final Norm Sequence Length 不匹配"
        );

        assert(
            sameArray(
                finalInfo.tokenIds,
                firstInfo.tokenIds
            ),
            "Final Norm Token IDs 不一致"
        );

        report.finalNormVerified = true;

        log("PASS | Final Norm GPU Output");

        log(
            "FINAL EMBEDDINGS SHAPE | [" +
            finalInfo.sequenceLength +
            ",2048]"
        );

        /* =================================
           7. Final Norm Numerical Parity
        ================================= */

        report.finalNormParityVerified =
            finalRecord.numericalParityVerified === true;

        if (report.finalNormParityVerified) {

            log("PASS | Final Norm CPU/GPU Parity");

            if (finalRecord.parityMetrics) {

                log(
                    "PARITY MAX ABS ERROR | " +
                    finalRecord.parityMetrics.maxAbs
                );

                log(
                    "PARITY RMSE | " +
                    finalRecord.parityMetrics.rmse
                );

            }

        } else {

            log("WAIT | Final Norm Numerical Parity Not Verified");

        }

        /* =================================
           8. Embeddings
        ================================= */

        assert(
            finalInfo.elements ===
            finalInfo.sequenceLength * HIDDEN,
            "Final Embeddings 元素数量错误"
        );

        report.embeddingsVerified = true;

        log("PASS | Final Embeddings Integrity");

        /* =================================
           9. Prompt Template
        ================================= */

        report.promptTemplateParityVerified =
            finalRecord.promptTemplateParityVerified === true;

        if (report.promptTemplateParityVerified) {

            log("PASS | Prompt Template Parity");

        } else {

            log(
                "WAIT | Prompt Template Parity Not Verified"
            );

        }

        /* =================================
           10. Pipeline Interface
        ================================= */

        const pipeline =
            window.DreamLitePipeline?.pipeline;

        if (pipeline) {

            const backend =
                pipeline.backend || {};

            report.pipelineTextEncoderConnected =
                typeof backend.textEncoder?.encodePrompt ===
                "function";

        }

        if (report.pipelineTextEncoderConnected) {

            log("PASS | Pipeline Text Encoder Interface");

        } else {

            log(
                "WAIT | Pipeline Text Encoder Backend Not Connected"
            );

        }

        /* =================================
           11. Final Report
        ================================= */

        report.success =
            report.checkpointChainVerified &&
            report.tokenIdsVerified &&
            report.promptVerified &&
            report.layer1InputVerified &&
            report.finalNormVerified &&
            report.finalNormParityVerified &&
            report.embeddingsVerified;

        report.fullTextEncoderVerified =
            report.success &&
            report.transformerParityVerified &&
            report.promptTemplateParityVerified;

        report.imageGenerationReady = false;

        log("========== FINAL REPORT ==========");

        log(
            "CHECKPOINT CHAIN | " +
            (report.checkpointChainVerified ? "PASS" : "FAIL")
        );

        log(
            "TRANSFORMER PARITY | " +
            (report.transformerParityVerified ? "PASS" : "WAIT")
        );

        log(
            "FINAL NORM PARITY | " +
            (report.finalNormParityVerified ? "PASS" : "WAIT")
        );

        log(
            "PROMPT TEMPLATE PARITY | " +
            (report.promptTemplateParityVerified ? "PASS" : "WAIT")
        );

        log(
            "PIPELINE TEXT ENCODER | " +
            (report.pipelineTextEncoderConnected ? "PASS" : "WAIT")
        );

        log(
            "FULL TEXT ENCODER VERIFIED | " +
            (report.fullTextEncoderVerified ? "PASS" : "WAIT")
        );

        log("IMAGE GENERATION READY = false");

        window.DreamLiteTextEncoderFullAuditResult =
            report;

        return report;

    } catch (error) {

        report.error =
            error.message || String(error);

        log("FATAL | " + report.error);

        window.DreamLiteTextEncoderFullAuditResult =
            report;

        return report;

    } finally {

        running = false;

        if (button) {
            button.disabled = false;
        }

    }

}

/* =================================
   UI
================================= */

function install() {

    if ($("dreamliteTextFullAuditCard")) {
        return true;
    }

    const target = $("tab-image");

    if (!target) {
        return false;
    }

    const card = document.createElement("section");

    card.className = "card";

    card.id = "dreamliteTextFullAuditCard";

    card.style.marginBottom = "14px";

    card.innerHTML = `
        <h3 style="color:#c4b5fd">
            DreamLite Text Encoder 完整流程审计
            <small>V${VERSION}</small>
        </h3>

        <p style="font-size:12px;color:#94a3b8">
            读取现有 Layer 1-27 检查点及 Final Norm 结果。
            不重新执行模型层，不清除已有数据。
        </p>

        <button
            id="dreamliteTextFullAuditRun"
            type="button"
            style="
                width:100%;
                padding:13px;
                background:#6d28d9;
                color:white;
                border:0;
                border-radius:10px;
                font-weight:bold;
            "
        >
            运行 Text Encoder 完整审计
        </button>

        <pre
            id="dreamliteTextFullAuditLog"
            style="
                white-space:pre-wrap;
                overflow-wrap:anywhere;
                background:#080d18;
                color:#d1d5db;
                padding:12px;
                border-radius:10px;
                max-height:520px;
                overflow:auto;
                font-size:11px;
                line-height:1.6;
                margin-top:10px;
            "
        >等待运行……</pre>
    `;

    target.appendChild(card);

    $("dreamliteTextFullAuditRun").addEventListener(
        "click",
        run
    );

    console.log(
        "[DreamLite Full Audit] PASS | Card Installed"
    );

    return true;
}

function boot() {

    if (install()) return;

    const observer = new MutationObserver(() => {

        if (install()) {
            observer.disconnect();
        }

    });

    observer.observe(
        document.documentElement,
        {
            childList:true,
            subtree:true
        }
    );

    setTimeout(() => {
        observer.disconnect();
    },30000);

}

if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        boot,
        { once:true }
    );

} else {

    boot();

}

window.DreamLiteTextEncoderFullAudit = {
    version: VERSION,
    run,
    install
};

})();
