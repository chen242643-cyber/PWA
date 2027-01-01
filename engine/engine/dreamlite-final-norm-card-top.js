/**
 * DreamLite Final Norm Card Position Fix
 * V1.0.0
 *
 * 将 Final Norm GPU 卡片移动到图片页面顶部。
 * 不修改模型、Runtime 或 IndexedDB。
 */

(() => {
    "use strict";

    const CARD_ID = "dreamliteFinalNormCard";
    const TARGET_ID = "tab-image";

    function moveCard() {
        const card = document.getElementById(CARD_ID);
        const target = document.getElementById(TARGET_ID);

        if (!card || !target) {
            return false;
        }

        if (target.firstElementChild !== card) {
            target.insertBefore(card, target.firstElementChild);
        }

        console.log(
            "[DreamLite Final Norm Position] PASS | Card moved to top"
        );

        return true;
    }

    if (moveCard()) {
        return;
    }

    const observer = new MutationObserver(() => {
        if (moveCard()) {
            observer.disconnect();
        }
    });

    observer.observe(document.documentElement, {
        childList: true,
        subtree: true
    });

    setTimeout(() => {
        observer.disconnect();
    }, 30000);

})();
