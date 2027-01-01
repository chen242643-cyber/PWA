/**
 * DreamLite Layer 13 Q RMSNorm Diagnostic
 * V1.0.0
 *
 * 只诊断 Layer 13 Q RMSNorm。
 * 不修改模型权重。
 * 不删除 IndexedDB 检查点。
 * 不改变 GPU 原始计算结果。
 */

(() => {
"use strict";

const VERSION = "1.0.0";

const PREFIX = "[LAYER 13 Q RMS DIAG]";

function log(message) {
    const line =
        new Date().toLocaleTimeString() +
        " | " + PREFIX + " | " + message;

    console.log(line);

    const box = document.getElementById(
        "dreamlite227RunnerLog"
    );

    if (box) {
        box.textContent += "\n" + line;
        box.scrollTop = box.scrollHeight;
    }
}

function inspect(name, data) {
    if (!data || typeof data.length !== "number") {
        log("ERROR | " + name + " 数据不存在");
        return null;
    }

    let invalid = 0;
    let nonZero = 0;
    let min = Infinity;
    let max = -Infinity;
    let sum = 0;

    for (let i = 0; i < data.length; i++) {
        const value = Number(data[i]);

        if (!Number.isFinite(value)) {
            invalid++;
            continue;
        }

        if (value !== 0) {
            nonZero++;
        }

        min = Math.min(min, value);
        max = Math.max(max, value);
        sum += value;
    }

    const valid = data.length - invalid;

    const result = {
        length: data.length,
        invalid,
        nonZero,
        min,
        max,
        mean: valid ? sum / valid : NaN
    };

    log(
        "DIAG | " + name +
        " | length=" + result.length +
        " | invalid=" + invalid +
        " | nonZero=" + nonZero +
        " | min=" + min +
        " | max=" + max +
        " | mean=" + result.mean
    );

    return result;
}

function cpuRMS(input, weight, rows, dim, epsilon) {
    if (
        input.length !== rows * dim ||
        weight.length !== dim
    ) {
        throw new Error("CPU RMSNorm Shape 不匹配");
    }

    const output = new Float32Array(input.length);

    for (let row = 0; row < rows; row++) {
        const base = row * dim;

        let squareSum = 0;

        for (let i = 0; i < dim; i++) {
            const value = input[base + i];
            squareSum += value * value;
        }

        const inverseRms = 1 / Math.sqrt(
            squareSum / dim + epsilon
        );

        for (let i = 0; i < dim; i++) {
            output[base + i] =
                input[base + i] *
                inverseRms *
                weight[i];
        }
    }

    return output;
}

function install() {
    const kernel = window.DreamLiteLayerKernel;

    if (!kernel || typeof kernel.runRMS !== "function") {
        log("WAIT | GPU Kernel 尚未加载");
        return false;
    }

    if (kernel.__layer13QNormDiagnosticInstalled) {
        return true;
    }

    const originalRunRMS = kernel.runRMS;

    kernel.runRMS = async function (
        device,
        input,
        weight,
        rows,
        dim,
        epsilon,
        name
    ) {
        const target =
            String(name || "").includes("Layer 13 Q RMSNorm");

        if (!target) {
            return originalRunRMS.apply(this, arguments);
        }

        log("========== LAYER 13 Q RMSNORM DIAGNOSTIC ==========");

        log("PASS | 已捕获 Layer 13 Q RMSNorm");

        log(
            "CONFIG | rows=" + rows +
            " | dim=" + dim +
            " | epsilon=" + epsilon
        );

        const inputStats = inspect(
            "Q Projection Input",
            input
        );

        const weightStats = inspect(
            "Q RMSNorm Weight",
            weight
        );

        let cpuStats = null;

        try {
            const cpuOutput = cpuRMS(
                input,
                weight,
                rows,
                dim,
                epsilon
            );

            cpuStats = inspect(
                "CPU Expected Q RMSNorm",
                cpuOutput
            );

            window.DreamLiteLayer13QNormDiagnostic = {
                version: VERSION,
                inputStats,
                weightStats,
                cpuStats,
                cpuOutput
            };

        } catch (error) {
            log(
                "CPU ERROR | " +
                (error.message || String(error))
            );
        }

        try {
            const gpuOutput =
                await originalRunRMS.apply(this, arguments);

            const gpuStats = inspect(
                "GPU Q RMSNorm Output",
                gpuOutput
            );

            window.DreamLiteLayer13QNormDiagnostic = {
                ...(window.DreamLiteLayer13QNormDiagnostic || {}),
                gpuStats,
                gpuOutput,
                success: true
            };

            log("PASS | GPU Q RMSNorm 返回");

            return gpuOutput;

        } catch (error) {
            log(
                "GPU ERROR | " +
                (error.message || String(error))
            );

            log(
                "CPU EXPECTED NONZERO | " +
                (cpuStats ? cpuStats.nonZero : "UNKNOWN")
            );

            window.DreamLiteLayer13QNormDiagnostic = {
                ...(window.DreamLiteLayer13QNormDiagnostic || {}),
                success: false,
                error: error.message || String(error)
            };

            throw error;
        }
    };

    kernel.__layer13QNormDiagnosticInstalled = true;

    log("PASS | Layer 13 Q RMSNorm 诊断钩子已安装");

    return true;
}

if (!install()) {
    let attempts = 0;

    const timer = setInterval(() => {
        attempts++;

        if (install() || attempts >= 30) {
            clearInterval(timer);
        }
    }, 500);
}

})();
