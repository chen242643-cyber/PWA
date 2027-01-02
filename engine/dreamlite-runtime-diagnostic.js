/* DreamLite Runtime Diagnostic V1.1.0 */
(() => {
"use strict";

if (window.__DREAMLITE_RUNTIME_DIAGNOSTIC_V11__) return;
window.__DREAMLITE_RUNTIME_DIAGNOSTIC_V11__ = true;

const logs = [];
let output = null;
let status = null;

function log(type, message, detail = "") {
    const item = {
        time: new Date().toLocaleTimeString(),
        type,
        message: String(message),
        detail: String(detail || "")
    };

    logs.push(item);
    if (logs.length > 200) logs.shift();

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
}

function createPanel() {
    const settings = document.getElementById("tab-settings");
    if (!settings || document.getElementById("dreamliteDiagnosticPanel")) return;

    const panel = document.createElement("div");
    panel.id = "dreamliteDiagnosticPanel";
    panel.className = "card";
    panel.style.borderColor = "#a855f7";

    const title = document.createElement("h3");
    title.textContent = "DreamLite 运行诊断 V1.1";

    status = document.createElement("div");
    status.className = "hint";
    status.textContent = "诊断运行中";

    const buttons = document.createElement("div");
    buttons.className = "row";

    const copy = document.createElement("button");
    copy.type = "button";
    copy.textContent = "复制日志";
    copy.onclick = async () => {
        try {
            await navigator.clipboard.writeText(
                logs.map(x =>
                    `[${x.time}] ${x.type} | ${x.message}\n${x.detail}`
                ).join("\n\n")
            );
            status.textContent = "日志已复制";
        } catch (e) {
            status.textContent = "复制失败，请手动复制日志";
        }
    };

    const refresh = document.createElement("button");
    refresh.type = "button";
    refresh.className = "secondary";
    refresh.textContent = "检查脚本";
    refresh.onclick = checkScripts;

    output = document.createElement("pre");
    output.style.cssText =
        "white-space:pre-wrap;overflow-wrap:anywhere;" +
        "background:#080d18;color:#d1d5db;padding:12px;" +
        "border-radius:10px;max-height:45vh;overflow:auto;" +
        "font-size:11px;line-height:1.6;";

    buttons.append(copy, refresh);
    panel.append(title, status, buttons, output);
    settings.appendChild(panel);

    log("PASS", "诊断面板创建成功");
}

function checkScripts() {
    const scripts = Array.from(document.scripts);
    let requested = 0;
    let missing = 0;

    log("INFO", "开始检查脚本", "数量：" + scripts.length);

    for (const script of scripts) {
        if (!script.src) continue;

        const entries = performance.getEntriesByName(script.src);
        const entry = entries.length ? entries[entries.length - 1] : null;

        if (!entry) {
            log("WARN", "没有性能记录", script.src);
            continue;
        }

        requested++;

        if (entry.responseStatus >= 400) {
            missing++;
            log("ERROR", "脚本 HTTP 错误",
                script.src + " | HTTP " + entry.responseStatus);
        }
    }

    log("INFO", "脚本检查完成",
        "有请求记录：" + requested + " | HTTP 错误：" + missing);
}

window.addEventListener("error", event => {
    if (event.target && event.target !== window) {
        log("ERROR", "资源加载错误",
            event.target.src || event.target.href || event.target.tagName);
        return;
    }

    log("ERROR", event.message || "JavaScript 错误",
        (event.filename || "") + ":" + (event.lineno || "") +
        "\n" + (event.error?.stack || ""));
});

window.addEventListener("unhandledrejection", event => {
    const reason = event.reason;
    log("ERROR", "未处理的 Promise 异常",
        reason?.stack || reason?.message || String(reason));
});

function start() {
    createPanel();

    log("PASS", "诊断模块启动成功",
        "HTTPS：" + (location.protocol === "https:") +
        " | WebGPU：" + !!navigator.gpu);

    checkScripts();
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start, { once: true });
} else {
    start();
}

})();
