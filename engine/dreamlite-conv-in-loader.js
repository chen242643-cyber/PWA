/**
 * DreamLite Conv In Isolated Loader
 * V1.0.0
 *
 * 延迟加载独立 Conv In 模块。
 * 不参与主页面初始化。
 * 不影响现有 Runtime、GPU 和 IndexedDB。
 */

(() => {
    "use strict";

    if (window.__DREAMLITE_CONV_IN_LOADER__) {
        return;
    }

    window.__DREAMLITE_CONV_IN_LOADER__ = true;

    const log = (...args) => {
        console.log("[DreamLite Conv In Loader]", ...args);
    };

    function loadConvIn() {

        if (window.__DREAMLITE_CONV_IN_LOAD_STARTED__) {
            return;
        }

        if (window.DreamLiteUNetConvIn) {
            log("模块已经加载，跳过重复加载");
            return;
        }

        const target = document.getElementById(
            "dreamliteGpuSection"
        );

        if (!target) {
            log("GPU 区域不存在，暂不加载");
            return;
        }

        window.__DREAMLITE_CONV_IN_LOAD_STARTED__ = true;

        const script = document.createElement("script");

        script.src =
            "./engine/dreamlite-unet-conv-in.js?v=1.1.0";

        script.async = true;

        script.onload = () => {
            log("Conv In JS 加载完成");

            if (window.DreamLiteUNetConvIn) {
                log("PASS | Conv In API 已注册");
            } else {
                log("WARNING | JS 已加载，但 API 未注册");
            }
        };

        script.onerror = () => {
            window.__DREAMLITE_CONV_IN_LOAD_STARTED__ = false;

            log("ERROR | Conv In JS 加载失败");
        };

        document.body.appendChild(script);
    }

    function start() {
        try {
            loadConvIn();
        } catch (error) {
            log("启动失败，但不会影响主页面", error);
        }
    }

    if (document.readyState === "complete") {
        setTimeout(start, 500);
    } else {
        window.addEventListener(
            "load",
            () => setTimeout(start, 500),
            { once: true }
        );
    }

})();
