/**
 * DreamLite Layer 0 Sequential Controller
 * V1.1.0
 *
 * Execution order:
 * 1. Attention GPU
 * 2. MLP GPU
 * 3. Layer 1 GPU
 * 4. Layer 1 Parity Audit
 *
 * UI order is top-to-bottom.
 * No fake inputs.
 * No model re-import.
 */

(() => {
"use strict";

const VERSION = "1.1.0";

const $ = id => document.getElementById(id);

let attentionRunning = false;
let mlpRunning = false;
let layer1Monitor = false;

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

function setLayer1Locked() {
    setButton(
        "dreamliteQuickLayer1Run",
        true,
        "③ 等待 Layer 0 完成"
    );

    setButton(
        "dreamliteQuickLayer1Audit",
        true,
        "④ 等待 Layer 1 完成"
    );
}

function unlockLayer1() {
    setButton(
        "dreamliteQuickLayer1Run",
        false,
        "③ 运行 Layer 1 GPU"
    );

    setButton(
        "dreamliteQuickLayer1Audit",
        true,
        "④ 等待 Layer 1 完成"
    );

    log("UNLOCK | STEP 3 Layer 1 GPU");
}

function unlockAudit() {
    setButton(
        "dreamliteQuickLayer1Audit",
        false,
        "④ 运行 Parity 审计"
    );

    log("UNLOCK | STEP 4 Parity Audit");

    status(
        "Layer 1 GPU 已完成，可以执行第 ④ 步 Parity 审计"
    );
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
        true,
        "② 等待 Attention 完成"
    );

    setLayer1Locked();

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

        if (!result || result.success !== true) {
            throw new Error(
                "Attention GPU 执行失败"
            );
        }

        if (!(result.hiddenStates instanceof Float32Array)) {
            throw new Error(
                "Attention hiddenStates 类型错误"
            );
        }

        const seq = Number(result.sequenceLength);

        if (
            !Number.isInteger(seq) ||
            seq <= 0 ||
            seq > 64
        ) {
            throw new Error(
                "Attention Sequence Length 错误"
            );
        }

        if (result.hiddenStates.length !== seq * 2048) {
            throw new Error(
                "Attention 输出 Shape 错误"
            );
        }

        if (
            window.DreamLiteTextEncoderAttentionResult !== result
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
            "第 ① 步成功，请点击第 ② 步 MLP GPU"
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

    setLayer1Locked();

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

        if (!result || result.success !== true) {
            throw new Error(
                "MLP GPU 执行失败"
            );
        }

        if (result.layer0GPUExecutionComplete !== true) {
            throw new Error(
                "Layer 0 GPU 完成标志不存在"
            );
        }

        if (!(result.hiddenStates instanceof Float32Array)) {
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
            window.DreamLiteTextEncoderMLPResult !== result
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
            "Attention 和 MLP 均已完成，可以执行第 ③ 步 Layer 1"
        );

        setButton(
            "dreamliteSequenceMLP",
            false,
            "② MLP GPU 已完成"
        );

        unlockLayer1();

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

        setLayer1Locked();

        throw error;

    } finally {

        mlpRunning = false;

    }
}

/* =====================================
   STEP 3
   LAYER 1 RESULT MONITOR
===================================== */

function monitorLayer1() {

    if (layer1Monitor) return;

    layer1Monitor = true;

    const started = Date.now();
    const timeout = 10 * 60 * 1000;

    const timer = setInterval(() => {

        const result =
            window.DreamLiteTextEncoderLayer1Result;

        if (
            result &&
            result.success === true &&
            result.hiddenStates instanceof Float32Array
        ) {

            clearInterval(timer);

            layer1Monitor = false;

            log("PASS | Layer 1 GPU Output Detected");

            log(
                "OUTPUT | Elements = " +
                result.hiddenStates.length
            );

            unlockAudit();

            return;
        }

        if (Date.now() - started > timeout) {

            clearInterval(timer);

            layer1Monitor = false;

            log(
                "TIMEOUT | Layer 1 output was not detected"
            );

            setButton(
                "dreamliteQuickLayer1Audit",
                true,
                "④ 等待 Layer 1 成功"
            );

            status(
                "未检测到 Layer 1 成功输出，请检查 Layer 1 日志"
            );
        }

    }, 300);
}

/* =====================================
   STEP 4
   AUDIT GATE
===================================== */

function installAuditGate() {

    const layer1Button =
        $("dreamliteQuickLayer1Run");

    const auditButton =
        $("dreamliteQuickLayer1Audit");

    if (!layer1Button || !auditButton) {
        return;
    }

    layer1Button.addEventListener(
        "click",
        () => {

            const mlp =
                window.DreamLiteTextEncoderMLPResult;

            if (
                !mlp ||
                mlp.success !== true ||
                mlp.layer0GPUExecutionComplete !== true
            ) {
                setLayer1Locked();

                status(
                    "请先完成第 ①、② 步"
                );

                return;
            }

            setButton(
                "dreamliteQuickLayer1Audit",
                true,
                "④ 等待 Layer 1 完成"
            );

            log("START | Layer 1 GPU requested");

            setTimeout(monitorLayer1, 0);
        },
        true
    );

    auditButton.addEventListener(
        "click",
        event => {

            const result =
                window.DreamLiteTextEncoderLayer1Result;

            if (
                !result ||
                result.success !== true ||
                !(result.hiddenStates instanceof Float32Array)
            ) {

                event.preventDefault();
                event.stopImmediatePropagation();

                setButton(
                    "dreamliteQuickLayer1Audit",
                    true,
                    "④ 等待 Layer 1 完成"
                );

                status(
                    "请先成功执行第 ③ 步 Layer 1 GPU"
                );
            }
        },
        true
    );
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
            DreamLite GPU 顺序执行 V${VERSION}
        </h3>

        <p class="hint">
            请从上到下依次执行。每一步成功后才会解锁下一步。
            不会伪造输入，也不会跳过前置检查。
        </p>

        <div style="
            padding:10px;
            border-radius:10px;
            background:#201e35;
            margin:8px 0;
            color:#e9d5ff;
            font-size:13px;
            line-height:1.9
        ">
            ① Attention GPU<br>
            ② MLP GPU<br>
            ③ Layer 1 GPU<br>
            ④ Parity 审计
        </div>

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
                max-height:320px;
                overflow:auto;
                font-size:11px;
                line-height:1.55
            ">Layer 0 顺序控制器已加载。</pre>

    `;

    /*
     * 将顺序控制器和 Layer 1 控制台合并到同一张卡片。
     * 页面顺序：
     * Attention → MLP → Layer 1 GPU → Parity。
     * 整个执行区位于创作界面下方，按从上到下操作。
     */

    target.parentNode.insertBefore(
        card,
        target
    );

    card.appendChild(target);

    target.style.marginTop = "12px";
    target.style.marginBottom = "0";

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

    setLayer1Locked();

    installAuditGate();

    log("PASS | Sequential UI Installed");
    log("PASS | Attention / MLP / Layer 1 / Parity Ordered Top-to-Bottom");
    log("PASS | Layer 1 Locked Until MLP Success");
    log("PASS | Audit Locked Until Layer 1 Success");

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
