/**
 * DreamLite GPU Bottom Layout
 * V1.0.0
 *
 * 页面底部顺序：
 * ① Attention GPU
 * ② MLP GPU
 * ③ Layer 1 GPU
 * ④ Parity Audit
 *
 * 保留原有 GPU 引擎和执行逻辑。
 */

(() => {
    "use strict";

    const VERSION = "1.0.0";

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

        const sequenceCard =
            document.getElementById("dreamliteLayer0SequenceCard");

        const layer1Card =
            document.getElementById("dreamliteLayer1QuickCard");

        const parityCard =
            document.getElementById("dreamliteLayer1ParityCard");

        if (!imageTab || !gpuSection) {
            return false;
        }

        /*
         * GPU 顺序区放到图片创作区域最底部。
         */
        if (imageTab.lastElementChild !== gpuSection) {
            imageTab.appendChild(gpuSection);
        }

        /*
         * 第一步、第二步：
         * Attention GPU → MLP GPU
         *
         * 这两个按钮由原有顺序控制器管理，
         * 不重新创建，不改变事件。
         */
        if (sequenceCard) {
            if (
                sequenceCard.parentElement !== gpuSection ||
                sequenceCard.nextElementSibling !== layer1Card
            ) {
                gpuSection.insertBefore(
                    sequenceCard,
                    layer1Card || null
                );
            }
        }

        /*
         * 第三步：Layer 1 GPU
         */
        if (
            layer1Card &&
            layer1Card.parentElement !== gpuSection
        ) {
            gpuSection.appendChild(layer1Card);
        }

        /*
         * 第四步：Parity 审计详细结果卡片
         */
        if (
            parityCard &&
            parityCard.parentElement !== gpuSection
        ) {
            gpuSection.appendChild(parityCard);
        }

        /*
         * 如果审计卡片后来才创建，
         * MutationObserver 会再次整理顺序。
         */
        if (
            sequenceCard &&
            layer1Card &&
            sequenceCard.nextElementSibling !== layer1Card
        ) {
            gpuSection.insertBefore(
                sequenceCard,
                layer1Card
            );
        }

        if (
            layer1Card &&
            parityCard &&
            layer1Card.nextElementSibling !== parityCard
        ) {
            gpuSection.insertBefore(
                parityCard,
                layer1Card.nextElementSibling
            );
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

        /*
         * 页面初始化期间持续检查，
         * 避免动态卡片创建时间不同造成顺序错乱。
         */
        let attempts = 0;

        const timer = setInterval(() => {
            arrange();

            attempts++;

            if (
                document.getElementById("dreamliteLayer0SequenceCard") &&
                document.getElementById("dreamliteLayer1QuickCard") &&
                document.getElementById("dreamliteLayer1ParityCard")
            ) {
                arrange();
                clearInterval(timer);
                log("PASS | 四步 GPU 顺序布局完成");
            }

            if (attempts >= 60) {
                clearInterval(timer);
                log("布局检查结束");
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
