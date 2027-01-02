/**
 * DreamLite Conv In Isolated Loader V1.0.0
 */
(() => {
    "use strict";

    if (window.__DREAMLITE_CONV_IN_LOADER__) return;
    window.__DREAMLITE_CONV_IN_LOADER__ = true;

    function start() {
        try {
            if (window.DreamLiteUNetConvIn) return;

            const target = document.getElementById("dreamliteGpuSection");
            if (!target) {
                console.warn("[Conv In Loader] GPU section missing");
                return;
            }

            if (window.__DREAMLITE_CONV_IN_LOAD_STARTED__) return;
            window.__DREAMLITE_CONV_IN_LOAD_STARTED__ = true;

            const script = document.createElement("script");
            script.src = "./engine/dreamlite-unet-conv-in.js?v=1.1.0";
            script.async = true;

            script.onload = () => {
                console.log(
                    window.DreamLiteUNetConvIn
                        ? "[Conv In Loader] PASS | API registered"
                        : "[Conv In Loader] WARNING | API missing"
                );
            };

            script.onerror = () => {
                window.__DREAMLITE_CONV_IN_LOAD_STARTED__ = false;
                console.error("[Conv In Loader] Conv In JS failed to load");
            };

            document.body.appendChild(script);

        } catch (error) {
            console.error("[Conv In Loader] Isolated failure:", error);
        }
    }

    if (document.readyState === "complete") {
        setTimeout(start, 500);
    } else {
        window.addEventListener("load", () => {
            setTimeout(start, 500);
        }, { once: true });
    }
})();
