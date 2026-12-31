(() => {
  "use strict";

  const BUTTON_ID = "dreamliteTextGPUButton";

  function log(message) {
    const line =
      new Date().toLocaleTimeString() +
      " | TEXT GPU FIX | " + message;

    console.log("[DreamLite]", line);

    const output = document.getElementById("dreamliteLog");

    if (output) {
      output.textContent += "\n" + line;
      output.scrollTop = output.scrollHeight;
    }
  }

  function install() {
    const card =
      document.getElementById("dreamlitePipelineCard") ||
      document.getElementById("dreamliteLocalCard");

    if (!card) return false;

    const existing = document.getElementById(BUTTON_ID);

    if (existing) {
      const connect = document.getElementById("dreamliteConnect");

      if (
        connect &&
        existing.parentNode === card &&
        existing.previousElementSibling !== connect
      ) {
        connect.insertAdjacentElement("afterend", existing);
      }

      return true;
    }

    const button = document.createElement("button");

    button.id = BUTTON_ID;
    button.type = "button";
    button.textContent =
      "执行真实 Text Encoder GPU 前向测试 V0.1";

    button.style.cssText = `
      display:block;
      width:100%;
      margin:10px 0;
      padding:14px;
      background:#2563eb;
      color:white;
      border:0;
      border-radius:10px;
      font-size:14px;
      font-weight:700;
    `;

    button.addEventListener("click", async () => {
      const engine = window.DreamLiteTextEncoderGPU;

      if (!engine || typeof engine.run !== "function") {
        log("FAIL | GPU 前向模块尚未加载");
        return;
      }

      button.disabled = true;
      button.textContent = "正在执行真实 GPU 前向计算……";

      try {
        await engine.run();

        button.textContent = "GPU 前向测试完成";
        log("PASS | GPU 前向测试执行结束");

      } catch (error) {
        button.textContent = "测试失败，请查看日志";
        log("FAIL | " + (error.message || String(error)));

      } finally {
        button.disabled = false;
      }
    });

    const connect = document.getElementById("dreamliteConnect");

    if (connect && connect.parentNode === card) {
      connect.insertAdjacentElement("afterend", button);
    } else {
      card.insertBefore(button, card.firstChild);
    }

    log("PASS | GPU 前向测试按钮安装成功");

    return true;
  }

  function start() {
    if (install()) return;

    const observer = new MutationObserver(() => {
      if (install()) {
        observer.disconnect();
        clearInterval(timer);
      }
    });

    observer.observe(document.documentElement, {
      childList: true,
      subtree: true
    });

    const timer = setInterval(() => {
      if (install()) {
        observer.disconnect();
        clearInterval(timer);
      }
    }, 1000);

    window.addEventListener("pagehide", () => {
      observer.disconnect();
      clearInterval(timer);
    }, { once: true });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start, {
      once: true
    });
  } else {
    start();
  }
})();
