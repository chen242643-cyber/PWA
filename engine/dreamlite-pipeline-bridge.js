/**
 * DreamLite Pipeline Integration Bridge
 * Version 1.2.0
 *
 * 修复：
 * 1. 不再使用静态 import 阻断整个界面初始化。
 * 2. 先创建 Pipeline 卡片，再动态加载依赖。
 * 3. 直接将连接卡片放入 GPU 顺序执行区。
 * 4. 依赖加载失败时，在页面显示具体错误。
 * 5. 保留 Scheduler 和真实 VAE GPU 测试。
 *
 * 安全：
 * - 不重新导入模型。
 * - 不删除 IndexedDB。
 * - 不重置 Runtime。
 * - 不调用在线 API。
 * - 不自动运行 GPU 测试。
 */

(() => {
    "use strict";

    const VERSION = "1.2.0";

    const TAG = "[DreamLite Pipeline Bridge V" + VERSION + "]";

    let pipeline = null;
    let attachedRuntime = null;

    let pipelineModule = null;
    let vaeModule = null;

    let schedulerBusy = false;
    let vaeBusy = false;
    let loadingDependencies = false;

    let booted = false;

    const $ = id => document.getElementById(id);

    function log(message) {

        const output = $("dreamlitePipelineLog");

        const line =
            new Date().toLocaleTimeString() +
            " | " +
            message;

        console.log(TAG, message);

        if (output) {

            output.textContent += line + "\n";

            output.scrollTop =
                output.scrollHeight;
        }
    }

    function setStatus(message, state = "wait") {

        const el = $("dreamlitePipelineStatus");

        if (!el) return;

        el.textContent = message;

        el.dataset.state = state;
    }

    function assert(condition, message) {

        if (!condition) {
            throw new Error(message);
        }
    }

    /**
     * 找到 GPU 顺序执行区。
     */
    function getContainer() {

        return (
            $("dreamliteGpuSection") ||
            $("tab-image")
        );
    }

    /**
     * 创建 Pipeline UI。
     *
     * 此函数不依赖其他模块。
     * 即使其他 JS 模块加载失败，
     * 连接卡片仍然能够显示。
     */
    function createPanel() {

        const container = getContainer();

        if (!container) {
            return false;
        }

        if ($("dreamlitePipelineCard")) {

            movePanel();

            return true;
        }

        const card = document.createElement("div");

        card.className = "card";

        card.id = "dreamlitePipelineCard";

        card.style.border = "1px solid #7c3aed";

        card.innerHTML = `

            <h3 style="
                margin:0 0 10px;
                color:#c4b5fd;
                font-size:16px;
            ">
                DreamLite 完整推理链连接

                <small style="
                    font-size:11px;
                    color:#a78bfa;
                ">
                    V${VERSION}
                </small>
            </h3>

            <div
                id="dreamlitePipelineStatus"
                class="hint"
                style="
                    background:#1f2937;
                    padding:10px;
                    border-radius:10px;
                    margin-bottom:10px;
                    color:#fbbf24;
                "
            >
                正在初始化连接器……
            </div>

            <button
                id="dreamlitePipelineConnect"
                type="button"
                style="
                    width:100%;
                    margin-bottom:10px;
                    background:#6d28d9;
                "
            >
                连接 DreamLite 推理组件
            </button>

            <button
                id="dreamlitePipelineSchedule"
                type="button"
                class="secondary"
                style="
                    width:100%;
                    margin-bottom:10px;
                "
            >
                验证完整 4 步 Scheduler
            </button>

            <button
                id="dreamlitePipelineVAE"
                type="button"
                class="secondary"
                style="
                    width:100%;
                    margin-bottom:10px;
                "
            >
                执行真实 VAE GPU 测试
            </button>

            <div
                id="dreamlitePipelineChecks"
                class="hint"
                style="
                    background:#090d16;
                    padding:10px;
                    border-radius:10px;
                    line-height:1.9;
                    margin-bottom:10px;
                "
            >
                等待依赖检查
            </div>

            <div
                id="dreamlitePipelineResult"
                style="
                    text-align:center;
                    margin:10px 0;
                "
            ></div>

            <pre
                id="dreamlitePipelineLog"
                style="
                    white-space:pre-wrap;
                    overflow-wrap:anywhere;
                    background:#090d16;
                    color:#cbd5e1;
                    border-radius:10px;
                    padding:10px;
                    max-height:420px;
                    overflow:auto;
                    font-size:11px;
                    line-height:1.55;
                "
            >DreamLite Pipeline V${VERSION}

连接器界面已创建。
等待依赖加载……

</pre>

        `;

        container.appendChild(card);

        $("dreamlitePipelineConnect")
            .addEventListener(
                "click",
                connectPipeline
            );

        $("dreamlitePipelineSchedule")
            .addEventListener(
                "click",
                testScheduler
            );

        $("dreamlitePipelineVAE")
            .addEventListener(
                "click",
                testVAE
            );

        log("PASS | Pipeline UI 创建成功");

        log(
            "PASS | 卡片容器：" +
            (
                container.id ||
                container.tagName
            )
        );

        return true;
    }

    /**
     * 将连接卡片移动到 GPU 区域。
     */
    function movePanel() {

        const card =
            $("dreamlitePipelineCard");

        const container =
            $("dreamliteGpuSection");

        if (!card || !container) {
            return false;
        }

        if (
            card.parentElement !== container ||
            container.lastElementChild !== card
        ) {

            container.appendChild(card);

            log(
                "PASS | Pipeline 卡片已放入 GPU 顺序执行区"
            );
        }

        return true;
    }

    /**
     * 动态加载 Pipeline 依赖。
     *
     * 界面创建与依赖加载相互独立。
     */
    async function loadDependencies() {

        if (
            pipelineModule &&
            vaeModule
        ) {
            return true;
        }

        if (loadingDependencies) {
            throw new Error(
                "依赖模块正在加载，请稍后再试"
            );
        }

        loadingDependencies = true;

        try {

            log("========== DEPENDENCY LOADING ==========");

            if (!pipelineModule) {

                log(
                    "INFO | 加载 dreamlite-mobile-pipeline.js"
                );

                pipelineModule = await import(
                    "./dreamlite-mobile-pipeline.js?v=1.2.0"
                );

                assert(
                    typeof pipelineModule.DreamLiteMobilePipeline === "function",
                    "Pipeline 类不存在"
                );

                assert(
                    typeof pipelineModule.FlowMatchEulerDiscreteScheduler === "function",
                    "Scheduler 类不存在"
                );

                assert(
                    typeof pipelineModule.calculateShift === "function",
                    "calculateShift 函数不存在"
                );

                log(
                    "PASS | Mobile Pipeline 模块加载"
                );
            }

            if (!vaeModule) {

                log(
                    "INFO | 加载 dreamlite-vae-decoder.js"
                );

                vaeModule = await import(
                    "./dreamlite-vae-decoder.js?v=1.2.0"
                );

                assert(
                    typeof vaeModule.runVAEProbe === "function",
                    "runVAEProbe 函数不存在"
                );

                log(
                    "PASS | VAE Decoder 模块加载"
                );
            }

            return true;

        } catch (error) {

            log(
                "FAIL | 依赖加载失败：" +
                (error.message || String(error))
            );

            console.error(
                TAG,
                "Dependency loading failed",
                error
            );

            throw error;

        } finally {

            loadingDependencies = false;

        }
    }

    /**
     * 获取现有 Runtime。
     */
    function getRuntime() {

        return (
            window.DreamLiteLocal?.runtime ||
            null
        );
    }

    /**
     * 检查 Runtime。
     */
    function checkRuntime() {

        const runtime = getRuntime();

        assert(
            runtime,
            "没有找到现有 DreamLite Runtime"
        );

        assert(
            runtime.device,
            "现有 WebGPU Device 不存在"
        );

        assert(
            runtime.status === "ready",
            "Runtime 状态异常：" +
            runtime.status
        );

        return runtime;
    }

    /**
     * 显示模块就绪情况。
     */
    function renderChecks(checks) {

        const box =
            $("dreamlitePipelineChecks");

        if (!box) return;

        const names = {

            runtime: "WebGPU Runtime",

            textEncoder: "Qwen3-VL Text Encoder",

            unet: "DreamLite UNet GPU",

            vae: "生产级 VAE Decoder",

            concatLatents: "Latent 拼接",

            cropNoisePrediction: "UNet 输出裁剪"

        };

        box.innerHTML =
            Object.entries(checks)

                .map(([key, passed]) => {

                    const color = passed
                        ? "#4ade80"
                        : "#fbbf24";

                    return `
                        <div style="color:${color}">
                            ${passed ? "PASS" : "WAIT"}
                            | ${names[key] || key}
                        </div>
                    `;

                })

                .join("");
    }

    /**
     * 连接 Pipeline。
     *
     * 只连接现有 Runtime。
     * 不重新执行之前完成的 Transformer 测试。
     */
    async function connectPipeline() {

        const button =
            $("dreamlitePipelineConnect");

        if (button) {

            button.disabled = true;

            button.textContent =
                "正在连接……";
        }

        try {

            log("");

            log(
                "========== PIPELINE CONNECTION =========="
            );

            /*
             * 第一步：加载依赖。
             */
            await loadDependencies();

            /*
             * 第二步：检查现有 Runtime。
             */
            const runtime = checkRuntime();

            log(
                "PASS | 复用现有 WebGPU Runtime"
            );

            log(
                "PASS | 复用现有 GPU Device"
            );

            log(
                "PASS | 不重新导入模型"
            );

            log(
                "PASS | 不重置 IndexedDB"
            );

            /*
             * 第三步：创建 Pipeline。
             */
            if (
                attachedRuntime !== runtime ||
                !pipeline
            ) {

                pipeline =
                    new pipelineModule.DreamLiteMobilePipeline({

                        runtime,

                        /*
                         * 真实 backend 尚未全部接通。
                         * 这里不伪造 Text Encoder 或 UNet。
                         */
                        backend: {}

                    });

                attachedRuntime = runtime;
            }

            log(
                "PASS | FlowMatch Scheduler 已初始化"
            );

            log(
                "PASS | Pipeline 对象已创建"
            );

            /*
             * 第四步：读取真实 readiness。
             */
            const readiness =
                pipeline.getReadiness();

            renderChecks(
                readiness.checks
            );

            log(
                "Pipeline readiness = " +
                readiness.ready
            );

            if (readiness.missing.length) {

                log(
                    "WAIT | 尚缺少：" +
                    readiness.missing.join(", ")
                );
            }

            window.DreamLitePipeline = {

                version: VERSION,

                runtime,

                pipeline,

                scheduler:
                    pipeline.scheduler,

                calculateShift:
                    pipelineModule.calculateShift,

                testScheduler,

                testVAE,

                getReadiness() {

                    return pipeline.getReadiness();

                },

                generationReady:
                    readiness.ready === true

            };

            if (readiness.ready) {

                setStatus(
                    "完整推理组件检查通过",
                    "ok"
                );

                log(
                    "PASS | 完整推理链 readiness"
                );

            } else {

                setStatus(
                    "连接成功，但完整生图组件尚未全部接通",
                    "wait"
                );

                log(
                    "PASS | Pipeline Bridge 已连接"
                );

                log(
                    "WAIT | 尚未达到完整生图条件"
                );

                log(
                    "generationReady = false"
                );
            }

            return readiness;

        } catch (error) {

            console.error(
                TAG,
                error
            );

            log(
                "FAIL | " +
                (error.message || String(error))
            );

            setStatus(
                "连接失败：" +
                (error.message || String(error)),
                "error"
            );

            throw error;

        } finally {

            if (button) {

                button.disabled = false;

                button.textContent =
                    "重新连接 DreamLite 推理组件";
            }
        }
    }

    /**
     * 四步 Scheduler 数值测试。
     *
     * 使用确定性模拟 UNet 输出。
     * 不代表真实 UNet GPU 前向。
     */
    async function testScheduler() {

        if (schedulerBusy) return;

        const button =
            $("dreamlitePipelineSchedule");

        schedulerBusy = true;

        if (button) {
            button.disabled = true;
            button.textContent = "正在验证……";
        }

        try {

            await loadDependencies();

            log("");

            log(
                "========== SCHEDULER FOUR STEP TEST =========="
            );

            const Scheduler =
                pipelineModule.FlowMatchEulerDiscreteScheduler;

            const calculateShift =
                pipelineModule.calculateShift;

            const scheduler = new Scheduler();

            const steps = 4;

            const imageSeqLen = 4096;

            const mu = calculateShift(
                imageSeqLen,
                scheduler.config
            );

            assert(
                Number.isFinite(mu),
                "Dynamic mu 无效"
            );

            const schedule =
                scheduler.setTimesteps(
                    steps,
                    mu
                );

            assert(
                schedule.timesteps.length === 4,
                "Timestep 数量不正确"
            );

            assert(
                schedule.sigmas.length === 5,
                "Sigma 数量不正确"
            );

            assert(
                Math.abs(
                    schedule.sigmas[0] - 1
                ) < 1e-7,
                "初始 Sigma 不正确"
            );

            assert(
                Math.abs(
                    schedule.sigmas[4]
                ) < 1e-7,
                "最终 Sigma 不为零"
            );

            for (let i = 0; i < 4; i++) {

                assert(
                    schedule.sigmas[i + 1] <
                    schedule.sigmas[i],
                    "Sigma 没有递减"
                );

                assert(
                    Math.abs(
                        schedule.timesteps[i] -
                        schedule.sigmas[i] * 1000
                    ) < 1e-5,
                    "Timestep 计算不一致"
                );
            }

            log("PASS | 4 个 Timestep");

            log("PASS | 5 个 Sigma");

            log("PASS | Sigma 严格递减");

            log("PASS | 最终 Sigma = 0");

            const sample = new Float32Array([
                1, 2, 3, 4
            ]);

            const modelOutputs = [

                new Float32Array([
                    0.1, 0.2, 0.3, 0.4
                ]),

                new Float32Array([
                    0.2, 0.1, 0.4, 0.3
                ]),

                new Float32Array([
                    0.3, 0.4, 0.1, 0.2
                ]),

                new Float32Array([
                    0.4, 0.3, 0.2, 0.1
                ])

            ];

            for (let i = 0; i < 4; i++) {

                const previous =
                    new Float32Array(sample);

                const next =
                    scheduler.step(
                        modelOutputs[i],
                        sample,
                        i
                    );

                for (let j = 0; j < next.length; j++) {

                    const expected =
                        previous[j] +
                        (
                            schedule.sigmas[i + 1] -
                            schedule.sigmas[i]
                        ) *
                        modelOutputs[i][j];

                    assert(
                        Number.isFinite(next[j]),
                        "出现非有限数值"
                    );

                    assert(
                        Math.abs(
                            next[j] - expected
                        ) < 1e-6,
                        "Euler 数值不一致"
                    );
                }

                sample.set(next);

                log(
                    "PASS | Euler Step " +
                    (i + 1) +
                    "/4"
                );
            }

            assert(
                scheduler.stepIndex === 4,
                "Scheduler 没有完成四步"
            );

            log(
                "PASS | Scheduler stepIndex = 4"
            );

            log(
                "最终 Sample：" +
                Array.from(sample).join(", ")
            );

            log(
                "========== SCHEDULER TEST PASS =========="
            );

            setStatus(
                "4 步 Scheduler 数值验证通过",
                "ok"
            );

            return {
                success: true,
                timesteps: schedule.timesteps,
                sigmas: schedule.sigmas,
                finalSample: sample
            };

        } catch (error) {

            log(
                "FAIL | Scheduler：" +
                error.message
            );

            setStatus(
                "Scheduler 验证失败：" +
                error.message,
                "error"
            );

            throw error;

        } finally {

            schedulerBusy = false;

            if (button) {

                button.disabled = false;

                button.textContent =
                    "重新验证完整 4 步 Scheduler";
            }
        }
    }

    /**
     * 真实 VAE GPU Probe。
     *
     * 使用测试 Latent，不代表提示词生图。
     */
    async function testVAE() {

        if (vaeBusy) return;

        const button =
            $("dreamlitePipelineVAE");

        vaeBusy = true;

        if (button) {
            button.disabled = true;
            button.textContent = "GPU 解码执行中……";
        }

        try {

            await loadDependencies();

            const runtime = checkRuntime();

            log("");

            log(
                "========== REAL VAE GPU TEST =========="
            );

            log(
                "PASS | 复用现有 Runtime"
            );

            log(
                "PASS | 复用现有 GPU Device"
            );

            log(
                "INFO | 使用本地 VAE 权重"
            );

            const result =
                await vaeModule.runVAEProbe(
                    runtime,
                    message => {
                        log("VAE | " + message);
                    }
                );

            assert(
                result && result.success,
                "VAE Probe 未成功"
            );

            assert(
                result.rgba instanceof Uint8ClampedArray,
                "RGBA 输出类型错误"
            );

            assert(
                result.width > 0 &&
                result.height > 0,
                "VAE 图片尺寸错误"
            );

            assert(
                result.rgba.length ===
                result.width * result.height * 4,
                "RGBA 长度不匹配"
            );

            assert(
                result.nan === 0,
                "VAE 输出包含 NaN"
            );

            assert(
                result.inf === 0,
                "VAE 输出包含 Infinity"
            );

            assert(
                result.operations > 0,
                "没有执行 GPU 操作"
            );

            const canvas =
                document.createElement("canvas");

            canvas.width = result.width;
            canvas.height = result.height;

            const context =
                canvas.getContext("2d");

            context.putImageData(
                new ImageData(
                    result.rgba,
                    result.width,
                    result.height
                ),
                0,
                0
            );

            canvas.style.width = "100%";
            canvas.style.maxWidth = "320px";
            canvas.style.height = "auto";

            const resultBox =
                $("dreamlitePipelineResult");

            if (resultBox) {
                resultBox.replaceChildren(canvas);
            }

            log(
                "PASS | VAE GPU Forward"
            );

            log(
                "PASS | 图片尺寸：" +
                result.width +
                " × " +
                result.height
            );

            log(
                "PASS | GPU Operations：" +
                result.operations
            );

            log(
                "PASS | NaN = 0"
            );

            log(
                "PASS | Infinity = 0"
            );

            log(
                "INFO | 此次为测试 Latent 解码，不是提示词生图"
            );

            setStatus(
                "真实 VAE GPU 测试通过",
                "ok"
            );

            return result;

        } catch (error) {

            console.error(TAG, error);

            log(
                "FAIL | VAE：" +
                error.message
            );

            setStatus(
                "VAE 测试失败：" +
                error.message,
                "error"
            );

            throw error;

        } finally {

            vaeBusy = false;

            if (button) {

                button.disabled = false;

                button.textContent =
                    "重新执行真实 VAE GPU 测试";
            }
        }
    }

    /**
     * 启动。
     */
    function boot() {

        if (booted) return;

        booted = true;

        const success = createPanel();

        if (!success) {

            console.error(
                TAG,
                "找不到 tab-image，无法创建连接器"
            );

            return;
        }

        movePanel();

        log(
            "PASS | Pipeline Bridge V" +
            VERSION +
            " 已启动"
        );

        log(
            "INFO | 等待用户主动连接"
        );

        setStatus(
            "连接器已显示，等待连接",
            "wait"
        );

        /*
         * 监听 GPU 区域延迟出现的情况。
         */
        const observer =
            new MutationObserver(() => {

                if (!$("dreamlitePipelineCard")) {
                    createPanel();
                }

                movePanel();

            });

        observer.observe(
            document.getElementById("tab-image") ||
            document.documentElement,
            {
                childList: true,
                subtree: true
            }
        );
    }

    /**
     * 暴露公共接口。
     */
    window.DreamLitePipelineBridge = {

        version: VERSION,

        createPanel,

        movePanel,

        connect: connectPipeline,

        testScheduler,

        testVAE,

        getPipeline() {
            return pipeline;
        },

        getDependencies() {
            return {
                pipeline: !!pipelineModule,
                vae: !!vaeModule
            };
        }

    };

    /*
     * 不等待依赖模块。
     * 先保证界面出现。
     */
    if (document.readyState === "loading") {

        document.addEventListener(
            "DOMContentLoaded",
            boot,
            { once: true }
        );

    } else {

        boot();

    }

})();
