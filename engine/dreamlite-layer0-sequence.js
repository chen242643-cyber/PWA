/**
 * DreamLite Layer 0 Sequential Controller
 * V1.0.0
 *
 * Execution order:
 * 1. Attention GPU
 * 2. MLP GPU
 * 3. Layer 1 GPU
 *
 * Reuse existing engines.
 * No fake inputs.
 * No model re-import.
 */

(() => {
"use strict";

const VERSION = "1.0.0";

const $ = id => document.getElementById(id);

let attentionRunning = false;
let mlpRunning = false;

function log(message) {
    const box = $("dreamliteLayer0SequenceLog");

    const line =
        new Date().toLocaleTimeString() +
        " | LAYER 0 SEQUENCE V" +
        VERSION +
        " | " +
        message;

    console.log("[DreamLite Sequence]", line);

    if (box) {
        box.textContent += "\n" + line;
        box.scrollTop = box.scrollHeight;
    }
}

function status(message) {
    const el = $("dreamliteLayer0SequenceStatus");

    if (el) {
        el.textContent = "状态：" + message;
    }
}

function setButton(id, disabled, text) {
    const button = $(id);

    if (!button) return;

    button.disabled = disabled;

    if (text) {
        button.textContent = text;
    }
}

/* =====================================
   STEP 1
   ATTENTION GPU
===================================== */

async function runAttention() {

    if (attentionRunning) {
        throw new Error("Attention GPU 正在运行");
    }

    attentionRunning = true;

    setButton(
        "dreamliteSequenceAttention",
        true,
        "正在执行 Attention GPU……"
    );

    setButton(
        "dreamliteSequenceMLP",
        true
    );

    status("正在执行第 ① 步 Attention GPU");

    log("========== STEP 1 ATTENTION START ==========");

    try {

        const runtime =
            window.DreamLiteLocal &&
            window.DreamLiteLocal.runtime;

        if (!runtime || runtime.status !== "ready") {
            throw new Error(
                "DreamLite Runtime 尚未就绪"
            );
        }

        const api =
            window.DreamLiteTextEncoderAttention;

        if (!api || typeof api.run !== "function") {
            throw new Error(
                "Attention GPU 引擎未加载"
            );
        }

        log("PASS | Runtime Ready");

        log("CALL | Attention GPU run()");

        const result = await api.run();

        if (
            !result ||
            result.success !== true
        ) {
            throw new Error(
                "Attention GPU 执行失败"
            );
        }

        if (
            !(result.hiddenStates instanceof Float32Array)
        ) {
            throw new Error(
                "Attention hiddenStates 类型错误"
            );
        }

        const seq = Number(
            result.sequenceLength
        );

        if (
            !Number.isInteger(seq) ||
            seq <= 0 ||
            seq > 64
        ) {
            throw new Error(
                "Attention Sequence Length 错误"
            );
        }

        if (
            result.hiddenStates.length !==
            seq * 2048
        ) {
            throw new Error(
                "Attention 输出 Shape 错误"
            );
        }

        if (
            window.DreamLiteTextEncoderAttentionResult !==
            result
        ) {
            throw new Error(
                "Attention 结果没有正确保存到全局状态"
            );
        }

        log("PASS | Attention GPU");

        log(
            "OUTPUT | Shape = [" +
            seq +
            ",2048]"
        );

        log(
            "OUTPUT | Elements = " +
            result.hiddenStates.length
        );

        log("STEP 1 COMPLETE");

        status(
            "第 ① 步 Attention GPU 成功，请点击第 ② 步 MLP GPU"
        );

        setButton(
            "dreamliteSequenceAttention",
            false,
            "① Attention GPU 已完成"
        );

        setButton(
            "dreamliteSequenceMLP",
            false,
            "② 执行 MLP GPU"
        );

        return result;

    } catch (error) {

        log("ATTENTION FAILED");

        log(
            "ERROR | " +
            (error.message || String(error))
        );

        status(
            "Attention 失败：" +
            (error.message || String(error))
        );

        setButton(
            "dreamliteSequenceAttention",
            false,
            "重新执行 Attention GPU"
        );

        setButton(
            "dreamliteSequenceMLP",
            true,
            "② 等待 Attention 完成"
        );

        throw error;

    } finally {

        attentionRunning = false;

    }
}

/* =====================================
   STEP 2
   MLP GPU
===================================== */

async function runMLP() {

    if (mlpRunning) {
        throw new Error("MLP GPU 正在运行");
    }

    mlpRunning = true;

    setButton(
        "dreamliteSequenceMLP",
        true,
        "正在执行 MLP GPU……"
    );

    status("正在执行第 ② 步 MLP GPU");

    log("========== STEP 2 MLP START ==========");

    try {

        const attention =
            window.DreamLiteTextEncoderAttentionResult;

        if (
            !attention ||
            attention.success !== true ||
            !(attention.hiddenStates instanceof Float32Array)
        ) {
            throw new Error(
                "缺少有效 Attention GPU 输出，请先执行第 ① 步"
            );
        }

        const api =
            window.DreamLiteTextEncoderMLP;

        if (!api || typeof api.run !== "function") {
            throw new Error(
                "MLP GPU 引擎未加载"
            );
        }

        log("PASS | Attention Output Available");

        log(
            "INPUT | Sequence Length = " +
            attention.sequenceLength
        );

        log(
            "INPUT | Hidden Elements = " +
            attention.hiddenStates.length
        );

        log("CALL | MLP GPU run()");

        const result = await api.run();

        if (
            !result ||
            result.success !== true
        ) {
            throw new Error(
                "MLP GPU 执行失败"
            );
        }

        if (
            result.layer0GPUExecutionComplete !== true
        ) {
            throw new Error(
                "Layer 0 GPU 完成标志不存在"
            );
        }

        if (
            !(result.hiddenStates instanceof Float32Array)
        ) {
            throw new Error(
                "MLP hiddenStates 类型错误"
            );
        }

        if (
            result.hiddenStates.length !==
            Number(result.sequenceLength) * 2048
        ) {
            throw new Error(
                "MLP 输出 Shape 错误"
            );
        }

        if (
            window.DreamLiteTextEncoderMLPResult !==
            result
        ) {
            throw new Error(
                "MLP 结果没有正确保存到全局状态"
            );
        }

        log("PASS | MLP GPU");

        log(
            "OUTPUT | Shape = " +
            JSON.stringify(result.outputShape || [])
        );

        log(
            "OUTPUT | Elements = " +
            result.hiddenStates.length
        );

        log("LAYER 0 GPU EXECUTION = COMPLETE");

        log("STEP 2 COMPLETE");

        status(
            "Attention 和 MLP 均已完成，可以执行 Layer 1"
        );

        setButton(
            "dreamliteSequenceMLP",
            false,
            "② MLP GPU 已完成"
        );

        const layer1Button =
            $("dreamliteQuickLayer1Run");

        if (layer1Button) {
            layer1Button.disabled = false;
        }

        return result;

    } catch (error) {

        log("MLP FAILED");

        log(
            "ERROR | " +
            (error.message || String(error))
        );

        status(
            "MLP 失败：" +
            (error.message || String(error))
        );

        setButton(
            "dreamliteSequenceMLP",
            false,
            "重新执行 MLP GPU"
        );

        throw error;

    } finally {

        mlpRunning = false;

    }
}

/* =====================================
   UI INSTALL
===================================== */

function install() {

    const target =
        $("dreamliteLayer1QuickCard");

    if (!target) return false;

    if ($("dreamliteLayer0SequenceCard")) {
        return true;
    }

    const card = document.createElement("div");

    card.id = "dreamliteLayer0SequenceCard";

    card.className = "card";

    card.style.borderColor = "#7c3aed";

    card.style.margin = "12px 0";

    card.innerHTML = `

        <h3 style="margin:0 0 8px;color:#c4b5fd">
            DreamLite Layer 0 顺序执行 V${VERSION}
        </h3>

        <p class="hint">
            必须按照 Attention → MLP 的顺序执行。
            第二步会使用第一步产生的真实 GPU 输出。
        </p>

        <button
            id="dreamliteSequenceAttention"
            type="button"
            style="width:100%;margin:5px 0">
            ① 执行 Attention GPU
        </button>

        <button
            id="dreamliteSequenceMLP"
            type="button"
            disabled
            class="secondary"
            style="width:100%;margin:5px 0">
            ② 等待 Attention 完成
        </button>

        <div
            id="dreamliteLayer0SequenceStatus"
            class="hint"
            style="margin:8px 0">
            状态：等待执行第一步
        </div>

        <pre
            id="dreamliteLayer0SequenceLog"
            style="
                white-space:pre-wrap;
                overflow-wrap:anywhere;
                background:#080d18;
                color:#d1d5db;
                padding:10px;
                border-radius:10px;
                max-height:420px;
                overflow:auto;
                font-size:11px;
                line-height:1.55
            ">Layer 0 顺序控制器已加载。</pre>

    `;

    target.parentNode.insertBefore(
        card,
        target.nextSibling
    );

    $("dreamliteSequenceAttention")
        .addEventListener(
            "click",
            async () => {
                try {
                    await runAttention();
                } catch (_) {}
            }
        );

    $("dreamliteSequenceMLP")
        .addEventListener(
            "click",
            async () => {
                try {
                    await runMLP();
                } catch (_) {}
            }
        );

    log("PASS | Sequential UI Installed");

    return true;
}

/* =====================================
   BOOT
===================================== */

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
            childList: true,
            subtree: true
        }
    );

    setTimeout(
        () => observer.disconnect(),
        30000
    );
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

window.DreamLiteLayer0Sequence = {
    version: VERSION,
    runAttention,
    runMLP,
    install
};

})();
