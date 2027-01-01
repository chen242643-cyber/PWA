/**
 * DreamLite Layer 17 MLP Gate Diagnostic
 * V1.0.0
 *
 * 只诊断 Layer 17 MLP Gate。
 * 不修改模型权重。
 * 不删除 IndexedDB 检查点。
 * 不重新计算 Layer 13-16。
 */

(() => {
"use strict";

const VERSION = "1.0.0";
const TARGET = "Layer 17 MLP Gate";
const SAMPLE_COLUMNS = 128;

function log(message) {
    const line =
        new Date().toLocaleTimeString() +
        " | [LAYER 17 GATE DIAG] | " + message;

    console.log(line);

    const box = document.getElementById(
        "dreamlite227RunnerLog"
    );

    if (box) {
        box.textContent += "\n" + line;
        box.scrollTop = box.scrollHeight;
    }
}

function stats(name, data) {
    if (!data || typeof data.length !== "number") {
        log("ERROR | " + name + " 不存在");
        return null;
    }

    let invalid = 0;
    let nonZero = 0;
    let min = Infinity;
    let max = -Infinity;
    let maxAbs = 0;
    let sum = 0;

    for (let i = 0; i < data.length; i++) {
        const v = Number(data[i]);

        if (!Number.isFinite(v)) {
            invalid++;
            continue;
        }

        if (v !== 0) nonZero++;

        min = Math.min(min, v);
        max = Math.max(max, v);
        maxAbs = Math.max(maxAbs, Math.abs(v));
        sum += v;
    }

    const valid = data.length - invalid;

    const result = {
        length: data.length,
        invalid,
        nonZero,
        min,
        max,
        maxAbs,
        mean: valid ? sum / valid : NaN
    };

    log(
        "DIAG | " + name +
        " | length=" + result.length +
        " | invalid=" + invalid +
        " | nonZero=" + nonZero +
        " | min=" + min +
        " | max=" + max +
        " | maxAbs=" + maxAbs +
        " | mean=" + result.mean
    );

    return result;
}

function makeSampleColumns(outputDim) {
    const count = Math.min(
        SAMPLE_COLUMNS,
        outputDim
    );

    const columns = [];

    for (let i = 0; i < count; i++) {
        columns.push(
            Math.min(
                outputDim - 1,
                Math.floor(i * outputDim / count)
            )
        );
    }

    return columns;
}

/*
 * 按照现有 WGSL Linear 的四路累加方式
 * 计算 CPU 参考结果。
 *
 * 抽查所有 Token 行、128 个分布式输出通道，
 * 避免在 iPhone 上执行完整的巨大 CPU 矩阵乘法。
 */

function cpuSample(
    input,
    weight,
    bias,
    rows,
    inputDim,
    outputDim
) {
    const columns = makeSampleColumns(outputDim);

    const values = new Float32Array(
        rows * columns.length
    );

    let out = 0;

    for (let row = 0; row < rows; row++) {
        const xb = row * inputDim;

        for (const column of columns) {
            const wb = column * inputDim;

            let s0 = 0;
            let s1 = 0;
            let s2 = 0;
            let s3 = 0;

            let k = 0;

            for (; k + 3 < inputDim; k += 4) {
                s0 += input[xb + k] *
                    weight[wb + k];

                s1 += input[xb + k + 1] *
                    weight[wb + k + 1];

                s2 += input[xb + k + 2] *
                    weight[wb + k + 2];

                s3 += input[xb + k + 3] *
                    weight[wb + k + 3];
            }

            let sum = ((s0 + s1) + s2) + s3;

            for (; k < inputDim; k++) {
                sum += input[xb + k] *
                    weight[wb + k];
            }

            values[out++] =
                sum + (bias ? bias[column] : 0);
        }
    }

    return {
        columns,
        values,
        stats: stats(
            "CPU Expected MLP Gate Sample",
            values
        )
    };
}

function install() {
    const kernel = window.DreamLiteLayerKernel;

    if (
        !kernel ||
        typeof kernel.runLinear !== "function"
    ) {
        log(
            "WAIT | DreamLiteLayerKernel.runLinear 尚未加载"
        );

        return false;
    }

    if (kernel.__layer17GateDiagnosticInstalled) {
        return true;
    }

    const originalRunLinear = kernel.runLinear;

    kernel.runLinear = async function(
        device,
        input,
        weight,
        bias,
        rows,
        inputDim,
        outputDim,
        name
    ) {
        if (
            !String(name || "").includes(TARGET)
        ) {
            return originalRunLinear.apply(
                this,
                arguments
            );
        }

        log(
            "========== LAYER 17 MLP GATE DIAGNOSTIC =========="
        );

        log(
            "PASS | 已捕获 Layer 17 MLP Gate GPU Linear"
        );

        log(
            "CONFIG | rows=" + rows +
            " | inputDim=" + inputDim +
            " | outputDim=" + outputDim +
            " | sampleColumns=" + SAMPLE_COLUMNS
        );

        const inputStats = stats(
            "MLP Gate Input",
            input
        );

        const weightStats = stats(
            "MLP Gate Weight",
            weight
        );

        const biasStats = stats(
            "MLP Gate Bias",
            bias
        );

        let cpu = null;

        try {
            if (
                !(input instanceof Float32Array) ||
                !(weight instanceof Float32Array) ||
                !(bias instanceof Float32Array) ||
                input.length !== rows * inputDim ||
                weight.length !== outputDim * inputDim ||
                bias.length !== outputDim
            ) {
                throw new Error(
                    "输入/权重/Bias 类型或 Shape 不匹配"
                );
            }

            cpu = cpuSample(
                input,
                weight,
                bias,
                rows,
                inputDim,
                outputDim
            );

            log(
                "CPU SAMPLE | channels=" +
                cpu.columns.length +
                " | values=" +
                cpu.values.length
            );

        } catch (error) {
            log(
                "CPU ERROR | " +
                (error.message || String(error))
            );
        }

        try {
            const gpuOutput =
                await originalRunLinear.apply(
                    this,
                    arguments
                );

            const gpuSampleValues = [];

            if (cpu) {
                for (let row = 0; row < rows; row++) {
                    for (const column of cpu.columns) {
                        gpuSampleValues.push(
                            gpuOutput[
                                row * outputDim + column
                            ]
                        );
                    }
                }
            }

            const gpuStats = stats(
                "GPU MLP Gate Full Output",
                gpuOutput
            );

            const gpuSampleStats = stats(
                "GPU MLP Gate Sample",
                new Float32Array(gpuSampleValues)
            );

            let maxAbsDiff = null;
            let rmse = null;

            if (
                cpu &&
                gpuSampleValues.length === cpu.values.length
            ) {
                let sumSq = 0;
                maxAbsDiff = 0;

                for (
                    let i = 0;
                    i < cpu.values.length;
                    i++
                ) {
                    const d =
                        gpuSampleValues[i] -
                        cpu.values[i];

                    maxAbsDiff = Math.max(
                        maxAbsDiff,
                        Math.abs(d)
                    );

                    sumSq += d * d;
                }

                rmse = Math.sqrt(
                    sumSq / cpu.values.length
                );

                log(
                    "SAMPLE COMPARE | maxAbsDiff=" +
                    maxAbsDiff +
                    " | RMSE=" +
                    rmse
                );
            }

            window.DreamLiteLayer17GateDiagnostic = {
                version: VERSION,
                inputStats,
                weightStats,
                biasStats,
                cpuSample: cpu,
                gpuStats,
                gpuSampleStats,
                maxAbsDiff,
                rmse,
                success: true
            };

            log("PASS | GPU MLP Gate 返回");

            return gpuOutput;

        } catch (error) {
            window.DreamLiteLayer17GateDiagnostic = {
                version: VERSION,
                inputStats,
                weightStats,
                biasStats,
                cpuSample: cpu,
                success: false,
                gpuError:
                    error.message || String(error)
            };

            log(
                "GPU ERROR | " +
                (error.message || String(error))
            );

            if (cpu && cpu.stats) {
                log(
                    "CPU EXPECTED SAMPLE NONZERO | " +
                    cpu.stats.nonZero +
                    "/" +
                    cpu.stats.length
                );
            }

            throw error;
        }
    };

    kernel.__layer17GateDiagnosticInstalled = true;

    log(
        "PASS | Layer 17 MLP Gate 诊断钩子已安装"
    );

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
