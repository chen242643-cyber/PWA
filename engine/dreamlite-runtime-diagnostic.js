/* DreamLite Runtime Diagnostic V1.0.0 */
(() => {
"use strict";

if (window.__DREAMLITE_RUNTIME_DIAGNOSTIC__) return;
window.__DREAMLITE_RUNTIME_DIAGNOSTIC__ = true;

const logs = [];
let panel = null;
let output = null;

function log(type, message, detail = "") {
    const time = new Date().toLocaleTimeString();
    const item = {
        time,
        type,
        message: String(message),
        detail: String(detail || "")
    };

    logs.push(item);

    if (logs.length > 500) logs.shift();

    console[type === "ERROR" ? "error" : "log"](
        "[DreamLite Diagnostic]",
        item
    );

    render();
}

function render() {
    if (!output) return;

    output.textContent = logs.map(item =>
        `[${item.time}] ${item.type} | ${item.message}` +
        (item.detail ? "\n" + item.detail : "")
    ).join("\n\n");

    output.scrollTop = output.scrollHeight;
}

function createPanel() {
    if (panel) return;

    const settings = document.getElementById("tab-settings");
    if (!settings) return;

    panel = document.createElement("div");
    panel.className = "card";
    panel.style.borderColor = "#a855f7";

    const title = document.createElement("h3");
    title.textContent = "DreamLite 首页运行诊断 V1.0";
    title.style.color = "#c4b5fd";

    const description = document.createElement("p");
    description.className = "hint";
    description.textContent =
        "记录 JavaScript 错误、脚本加载情况和页面点击事件。" +
        "不会修改模型、IndexedDB 或 GPU 测试数据。";

    const status = document.createElement("div");
    status.id = "dreamliteDiagnosticStatus";
    status.className = "hint";
    status.textContent = "诊断正在启动……";

    const buttons = document.createElement("div");
    buttons.className = "row";

    const copy = document.createElement("button");
    copy.type = "button";
    copy.textContent = "复制完整日志";

    const refresh = document.createElement("button");
    refresh.type = "button";
    refresh.className = "secondary";
    refresh.textContent = "刷新脚本检查";

    const clear = document.createElement("button");
    clear.type = "button";
    clear.className = "secondary";
    clear.textContent = "清空日志";

    output = document.createElement("pre");
    output.id = "dreamliteDiagnosticLog";
    output.style.cssText =
        "white-space:pre-wrap;overflow-wrap:anywhere;" +
        "background:#080d18;color:#d1d5db;padding:12px;" +
        "border-radius:10px;max-height:55vh;overflow:auto;" +
        "font-size:11px;line-height:1.6;";

    copy.onclick = async () => {
        const text = logs.map(item =>
            `[${item.time}] ${item.type} | ${item.message}` +
            (item.detail ? "\n" + item.detail : "")
        ).join("\n\n");

        try {
            await navigator.clipboard.writeText(text);
            status.textContent = "日志已复制";
        } catch (error) {
            status.textContent =
                "复制失败，请长按日志区域手动复制";
        }
    };

    refresh.onclick = checkScripts;

    clear.onclick = () => {
        logs.length = 0;
        log("INFO", "日志已清空");
    };

    buttons.append(copy, refresh, clear);

    panel.append(title, description, status, buttons, output);

    settings.appendChild(panel);

    log("PASS", "诊断面板创建成功");
}

function checkScripts() {
    const scripts = Array.from(document.scripts);
    let loaded = 0;
    let missing = 0;

    log("INFO", "开始检查脚本", "脚本总数：" + scripts.length);

    for (const script of scripts) {
        if (!script.src) continue;

        const url = script.src;

        const entries = performance.getEntriesByName(url);
        const entry = entries.length
            ? entries[entries.length - 1]
            : null;

        if (entry && entry.responseStatus >= 400) {
            missing++;
            log(
                "ERROR",
                "脚本 HTTP 错误",
                url + " | HTTP " + entry.responseStatus
            );
        } else if (entry && entry.transferSize === 0 &&
                   entry.decodedBodySize === 0) {
            log(
                "WARN",
                "脚本资源大小为零或来自缓存",
                url
            );
        } else if (entry) {
            loaded++;
            log("PASS", "脚本资源已请求", url);
        } else {
            log(
                "WARN",
                "未找到脚本性能记录",
                url
            );
        }
    }

    log(
        "INFO",
        "脚本检查结束",
        "有请求记录：" + loaded +
        " | HTTP 错误：" + missing
    );
}

window.addEventListener("error", event => {
    if (event.target && event.target !== window) {
        const target = event.target;
        const url = target.src || target.href || target.tagName;

        log("ERROR", "资源加载错误", url);
        return;
    }

    log(
        "ERROR",
        event.message || "未知 JavaScript 错误",
        (event.filename || "") +
        ":" + (event.lineno || "") +
        ":" + (event.colno || "") +
        "\n" + (event.error?.stack || "")
    );
}, true);

window.addEventListener("unhandledrejection", event => {
    const reason = event.reason;

    log(
        "ERROR",
        "未处理的 Promise 异常",
        reason?.stack || reason?.message || String(reason)
    );
});

document.addEventListener("click", event => {
    const target = event.target?.closest("button,a");

    if (!target) return;

    const description =
        target.id ||
        target.getAttribute("data-tab") ||
        target.textContent.trim().slice(0, 50) ||
        target.tagName;

    log(
        "CLICK",
        "捕获到点击",
        description
    );
}, true);

document.addEventListener("click", event => {
    const target = event.target?.closest("button,a");

    if (!target) return;

    const description =
        target.id ||
        target.getAttribute("data-tab") ||
        target.textContent.trim().slice(0, 50) ||
        target.tagName;

    setTimeout(() => {
        log(
            "CLICK-BUBBLE",
            "点击事件到达冒泡阶段",
            description
        );
    }, 0);
}, false);

function start() {
    createPanel();

    log(
        "PASS",
        "JavaScript 诊断引擎启动成功",
        "页面：" + location.href
    );

    log(
        "INFO",
        "浏览器信息",
        navigator.userAgent
    );

    log(
        "INFO",
        "当前环境",
        "HTTPS：" + (location.protocol === "https:") +
        " | WebGPU：" + !!navigator.gpu +
        " | ServiceWorker：" + ("serviceWorker" in navigator)
    );

    checkScripts();
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start, {
        once: true
    });
} else {
    start();
}

})();
