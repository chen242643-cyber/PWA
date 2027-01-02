/* DreamLite Layer 1 Parity UI Bridge V1.0.0 */
(() => {
"use strict";

const $ = id => document.getElementById(id);

function placeCard() {
    const card = $("dreamliteLayer1ParityCard");
    const quick = $("dreamliteLayer1QuickCard");

    if (card && quick && card.previousElementSibling !== quick) {
        quick.insertAdjacentElement("afterend", card);
    }
}

const observer = new MutationObserver(placeCard);

observer.observe(document.documentElement, {
    childList: true,
    subtree: true
});

document.addEventListener("DOMContentLoaded", placeCard);

setTimeout(placeCard, 0);
setTimeout(placeCard, 500);
setTimeout(placeCard, 1500);

document.addEventListener("click", async event => {

    const target = event.target?.closest(
        "#dreamliteQuickLayer1Audit"
    );

    if (!target) return;

    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();

    const button = $("dreamliteQuickLayer1Audit");
    const status = $("dreamliteQuickLayer1Status");
    const quickLog = $("dreamliteQuickLayer1Log");

    const api = window.DreamLiteLayer1ParityAudit;

    if (!api || typeof api.run !== "function") {
        if (status) {
            status.textContent = "状态：审计模块未加载";
        }

        if (quickLog) {
            quickLog.textContent =
                "ERROR | 找不到审计模块。";
        }

        return;
    }

    if (button) button.disabled = true;

    if (status) {
        status.textContent =
            "状态：Parity 审计正在执行……";
    }

    if (quickLog) {
        quickLog.textContent =
            "正在启动审计，等待详细日志……";
    }

    placeCard();

    let last = "";

    const mirror = setInterval(() => {

        const log = $("dreamliteLayer1ParityLog");

        if (log && log.textContent && log.textContent !== last) {

            last = log.textContent;

            if (quickLog) {
                quickLog.textContent = last;
            }
        }

    }, 300);

    try {

        const report = await api.run();

        clearInterval(mirror);

        const log = $("dreamliteLayer1ParityLog");

        if (log && quickLog) {
            quickLog.textContent = log.textContent;
        }

        if (report?.error) {

            if (status) {
                status.textContent =
                    "状态：审计失败，请查看错误日志";
            }

        } else if (
            report?.outputParity === true &&
            report?.layer2Ready === true
        ) {

            if (status) {
                status.textContent =
                    "状态：Layer 1 CPU/GPU Parity PASS";
            }

        } else if (report?.success === true) {

            if (status) {
                status.textContent =
                    "状态：审计完成，但仍有项目未通过";
            }

        } else {

            if (status) {
                status.textContent =
                    "状态：审计未完成，请查看日志";
            }
        }

    } catch (error) {

        clearInterval(mirror);

        if (status) {
            status.textContent =
                "状态：Parity 审计异常中止";
        }

        if (quickLog) {
            quickLog.textContent +=
                "\nERROR | " +
                (error?.stack || String(error));
        }

    } finally {

        if (button) button.disabled = false;
    }

}, true);

})();
