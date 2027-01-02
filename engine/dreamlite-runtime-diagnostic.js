/* DreamLite Runtime Diagnostic + Navigation Recovery V1.2.0 */
(() => {
"use strict";

if (window.__DREAMLITE_NAV_RECOVERY_V12__) return;
window.__DREAMLITE_NAV_RECOVERY_V12__ = true;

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
        "[DreamLite Diagnostic]", item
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

function activateTab(name, button) {
    const target = document.getElementById("tab-" + name);

    if (!target) {
        log("ERROR", "找不到目标页面", "tab-" + name);
        return false;
    }

    document.querySelectorAll(".tab").forEach(el =>
        el.classList.remove("active")
    );

    target.classList.add("active");

    document.querySelectorAll("nav button[data-tab]").forEach(el => {
        el.classList.toggle("active", el === button);
    });

    const composer = document.getElementById("composer");

    if (composer) {
        composer.style.display = name === "chat" ? "flex" : "none";
    }

    window.scrollTo({ top: 0, behavior: "auto" });

    log("NAV", "页面切换成功", name);

    return true;
}

function installNavigationRecovery() {
    const nav = document.querySelector("body > nav");

    if (!nav) {
        log("ERROR", "找不到底部导航栏");
        return;
    }

    nav.style.setProperty("position", "fixed", "important");
    nav.style.setProperty("left", "0", "important");
    nav.style.setProperty("right", "0", "important");
    nav.style.setProperty("bottom", "0", "important");
    nav.style.setProperty("z-index", "2147483647", "important");
    nav.style.setProperty("pointer-events", "auto", "important");
    nav.style.setProperty("touch-action", "manipulation", "important");

    nav.querySelectorAll("button[data-tab]").forEach(button => {
        button.style.setProperty("pointer-events", "auto", "important");
        button.style.setProperty("touch-action", "manipulation", "important");
        button.disabled = false;
    });

    nav.addEventListener("click", event => {
        const button = event.target && event.target.closest
            ? event.target.closest("button[data-tab]")
            : null;

        if (!button || !nav.contains(button)) return;

        event.preventDefault();
        event.stopPropagation();

        const name = button.getAttribute("data-tab");

        if (activateTab(name, button)) {
            event.stopImmediatePropagation();
        }
    }, true);

    log(
        "PASS",
        "底部导航独立点击恢复已安装",
        "按钮数：" + nav.querySelectorAll("button[data-tab]").length
    );
}

function createPanel() {
    const settings = document.getElementById("tab-settings");

    if (!settings ||
        document.getElementById("dreamliteDiagnosticPanel")) return;

    const panel = document.createElement("div");
    panel.id = "dreamliteDiagnosticPanel";
    panel.className = "card";
    panel.style.borderColor = "#a855f7";

    const title = document.createElement("h3");
    title.textContent = "DreamLite 运行诊断 V1.2";

    status = document.createElement("div");
    status.className = "hint";
    status.textContent = "导航恢复与诊断已启动";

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
}

function checkScripts() {
    const scripts = Array.from(document.scripts);
    let requested = 0;
    let missing = 0;

    log("INFO", "开始检查脚本", "数量：" + scripts.length);

    for (const script of scripts) {
        if (!script.src) continue;

        const entries = performance.getEntriesByName(script.src);
        const entry = entries.length
            ? entries[entries.length - 1]
            : null;

        if (!entry) {
            log("WARN", "没有性能记录", script.src);
            continue;
        }

        requested++;

        if (entry.responseStatus >= 400) {
            missing++;

            log(
                "ERROR",
                "脚本 HTTP 错误",
                script.src + " | HTTP " + entry.responseStatus
            );
        }
    }

    log(
        "INFO",
        "脚本检查完成",
        "有请求记录：" + requested + " | HTTP 错误：" + missing
    );
}

window.addEventListener("error", event => {
    if (event.target && event.target !== window) {
        log(
            "ERROR",
            "资源加载错误",
            event.target.src || event.target.href || event.target.tagName
        );
        return;
    }

    log(
        "ERROR",
        event.message || "JavaScript 错误",
        (event.filename || "") + ":" + (event.lineno || "") +
        "\n" + (event.error?.stack || "")
    );
});

window.addEventListener("unhandledrejection", event => {
    const reason = event.reason;

    log(
        "ERROR",
        "未处理的 Promise 异常",
        reason?.stack || reason?.message || String(reason)
    );
});

function start() {
    installNavigationRecovery();
    createPanel();

    log(
        "PASS",
        "诊断模块启动成功",
        "HTTPS：" + (location.protocol === "https:") +
        " | WebGPU：" + !!navigator.gpu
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
