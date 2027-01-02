/**
 * DreamLite GPU Bottom Layout
 * V1.2.0
 *
 * 功能：
 * 1. 将 DreamLite GPU 顺序执行区放到创作页面底部。
 * 2. 整理 Layer 0、Layer 1、Parity 的显示顺序。
 * 3. 自动将 Pipeline 连接器放入 GPU 顺序执行区。
 * 4. 兼容 Pipeline 卡片动态创建。
 * 5. 防止 MutationObserver 重复移动节点造成循环触发。
 *
 * 安全说明：
 * - 不执行任何 GPU 测试。
 * - 不重新导入模型。
 * - 不删除 IndexedDB 数据。
 * - 不修改模型权重。
 */

(() => {
    "use strict";

    const VERSION = "1.2.0";

    const TAG = "[DreamLite GPU Bottom Layout V" + VERSION + "]";

    const log = (...args) => {
        console.log(TAG, ...args);
    };

    /**
     * 将元素放到指定元素之前。
     * 如果位置已经正确，不重复移动。
     */
    function placeBefore(parent, element, reference) {
        if (!parent || !element) {
            return false;
        }

        if (reference && reference.parentElement !== parent) {
            reference = null;
        }

        if (
            element.parentElement === parent &&
            element.nextElementSibling === reference
        ) {
            return false;
        }

        if (reference === element) {
            return false;
        }

        parent.insertBefore(element, reference);

        return true;
    }

    /**
     * 将元素放到容器末尾。
     * 如果已经在末尾，不重复移动。
     */
    function placeAtEnd(parent, element) {
        if (!parent || !element) {
            return false;
        }

        if (
            element.parentElement === parent &&
            parent.lastElementChild === element
        ) {
            return false;
        }

        parent.appendChild(element);

        return true;
    }

    /**
     * 整理 GPU 顺序执行区。
     */
    function arrange() {
        const imageTab =
            document.getElementById("tab-image");

        const gpuSection =
            document.getElementById("dreamliteGpuSection");

        if (!imageTab || !gpuSection) {
            return false;
        }

        const sequenceCard =
            document.getElementById(
                "dreamliteLayer0SequenceCard"
            );

        const layer1Card =
            document.getElementById(
                "dreamliteLayer1QuickCard"
            );

        const parityCard =
            document.getElementById(
                "dreamliteLayer1ParityCard"
            );

        const pipelineCard =
            document.getElementById(
                "dreamlitePipelineCard"
            );

        /**
         * 第一步：
         * 将 GPU 顺序执行区移动到创作页面底部。
         */
        placeAtEnd(imageTab, gpuSection);

        /**
         * 第二步：
         * Layer 0 放在 Layer 1 前面。
         */
        if (sequenceCard) {
            const reference =
                layer1Card ||
                parityCard ||
                pipelineCard ||
                null;

            placeBefore(
                gpuSection,
                sequenceCard,
                reference
            );
        }

        /**
         * 第三步：
         * Layer 1 放在 Parity 前面。
         */
        if (layer1Card) {
            const reference =
                parityCard ||
                pipelineCard ||
                null;

            if (reference) {
                placeBefore(
                    gpuSection,
                    layer1Card,
                    reference
                );
            } else {
                placeAtEnd(
                    gpuSection,
                    layer1Card
                );
            }
        }

        /**
         * 第四步：
         * Parity 放在 Pipeline 连接器前面。
         */
        if (parityCard) {
            if (pipelineCard) {
                placeBefore(
                    gpuSection,
                    parityCard,
                    pipelineCard
                );
            } else {
                placeAtEnd(
                    gpuSection,
                    parityCard
                );
            }
        }

        /**
         * 第五步：
         * Pipeline 连接器放在整个 GPU 区域最后。
         */
        if (pipelineCard) {
            placeAtEnd(
                gpuSection,
                pipelineCard
            );
        }

        return true;
    }

    /**
     * 检查目标卡片是否已经进入 GPU 区域。
     */
    function checkStatus() {
        const gpuSection =
            document.getElementById(
                "dreamliteGpuSection"
            );

        const pipelineCard =
            document.getElementById(
                "dreamlitePipelineCard"
            );

        if (!gpuSection) {
            return false;
        }

        if (!pipelineCard) {
            return false;
        }

        return pipelineCard.parentElement === gpuSection;
    }

    /**
     * 启动布局管理。
     */
    function boot() {
        log("========== START ==========");

        arrange();

        /**
         * 监听动态创建的 Pipeline 卡片。
         *
         * arrange() 内部已经加入位置检查，
         * 不会因为重复 appendChild 而形成无限循环。
         */
        const observer = new MutationObserver(() => {
            arrange();
        });

        const observeTarget =
            document.getElementById("tab-image") ||
            document.documentElement;

        observer.observe(
            observeTarget,
            {
                childList: true,
                subtree: true
            }
        );

        /**
         * 兼容 Pipeline Bridge 延迟创建卡片。
         */
        let attempts = 0;

        const maxAttempts = 120;

        const timer = setInterval(() => {
            attempts++;

            arrange();

            if (checkStatus()) {
                clearInterval(timer);

                log(
                    "PASS | Pipeline 连接器已进入 GPU 顺序执行区"
                );

                log(
                    "PASS | GPU 顺序执行区布局完成"
                );

                log(
                    "INFO | Pipeline 连接状态由连接器自身负责"
                );

                return;
            }

            if (attempts >= maxAttempts) {
                clearInterval(timer);

                log(
                    "WAIT | 尚未发现 Pipeline 连接卡片"
                );

                log(
                    "INFO | 等待 Pipeline Bridge 创建卡片"
                );
            }

        }, 500);

        log("PASS | GPU 布局管理器启动");

        log("INFO | 不执行 GPU 测试");

        log("INFO | 不修改模型数据");
    }

    /**
     * 页面加载完成后启动。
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

    /**
     * 暴露管理接口。
     */
    window.DreamLiteGpuBottomLayout = {
        version: VERSION,

        arrange,

        checkStatus,

        boot
    };

})();
