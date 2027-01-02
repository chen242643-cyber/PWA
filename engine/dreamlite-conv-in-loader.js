/**
 * DreamLite Conv In Safe Isolation Loader
 * V1.2.0
 *
 * TEMPORARY DIAGNOSTIC BUILD
 *
 * 暂停加载 dreamlite-unet-conv-in.js
 * 不删除原文件
 * 不执行 GPU 运算
 * 不访问或修改 IndexedDB
 * 不影响现有 Text Encoder / GPU / Parity
 */

(() => {
    "use strict";

    const VERSION = "1.2.0";

    if (window.__DREAMLITE_CONV_IN_SAFE_ISOLATION__) {
        console.warn(
            "[DreamLite Conv In] Duplicate loader ignored"
        );
        return;
    }

    window.__DREAMLITE_CONV_IN_SAFE_ISOLATION__ = true;

    console.warn(
        "[DreamLite Conv In] SAFE ISOLATION V" + VERSION
    );

    console.warn(
        "[DreamLite Conv In] 暂停加载 dreamlite-unet-conv-in.js"
    );

    window.__DREAMLITE_CONV_IN_LOADER_STATUS__ = {
        version: VERSION,
        isolated: true,
        loaded: false,
        reason: "Temporary diagnostic isolation",
        timestamp: new Date().toISOString()
    };

})();
