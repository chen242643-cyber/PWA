/**
 * DreamLite GPU Bottom Layout
 * V1.1.0
 *
 * 保留原有 GPU 测试卡片。
 * 自动将 Pipeline 连接卡片移动到 GPU 顺序执行区末尾。
 * 不执行测试，不重新导入模型，不修改 IndexedDB。
 */

(() => {
    "use strict";

    const VERSION = "1.1.0";

    const log = (...args) => {
        console.log(
            "[DreamLite GPU Bottom Layout V" + VERSION + "]",
            ...args
        );
    };

    function arrange() {
        const imageTab =
            document.getElementById("tab-image");

        const gpuSection =
            document.getElementById("dreamliteGpuSection");

        if (!imageTab || !gpuSection) {
            return false;
        }

        const sequenceCard =
            document.getElementById("dreamliteLayer0SequenceCard");

        const layer1Card =
            document.getElementById("dreamliteLayer1QuickCard");

        const parityCard =
            document.getElementById("dreamliteLayer1ParityCard");

        const pipelineCard =
            document.getElementById("dreamlitePipelineCard");

        if (imageTab.lastElementChild !== gpuSection) {
            imageTab.appendChild(gpuSection);
        }

        if (sequenceCard) {
            gpuSection.insertBefore(
                sequenceCard,
                layer1Card || null
            );
        }

        if (layer1Card) {
            gpuSection.appendChild(layer1Card);
        }

        if (parityCard) {
            gpuSection.appendChild(parityCard);
        }

        // Pipeline 连接器始终放在 GPU 顺序执行区最后。
        if (pipelineCard) {
            gpuSection.appendChild(pipelineCard);
        }

        return true;
    }

    function boot() {
        arrange();

        const observer = new MutationObserver(() => {
            arrange();
        });

        observer.observe(
            document.getElementById("tab-image") ||
            document.documentElement,
            {
                childList: true,
                subtree: true
            }
        );

        let attempts = 0;

        const timer = setInterval(() => {
            arrange();

            attempts++;

            if (
                document.getElementById("dreamlitePipelineCard") &&
                document.getElementById("dreamliteGpuSection")
            ) {
                arrange();
                clearInterval(timer);

                log("PASS | Pipeline 连接器已加入 GPU 顺序执行区");
            }

            if (attempts >= 120) {
                clearInterval(timer);
                log("INFO | 等待后续动态组件");
            }
        }, 500);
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

    window.DreamLiteGpuBottomLayout = {
        version: VERSION,
        arrange
    };

})();
