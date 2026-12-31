(() => {
  "use strict";

  const VERSION = "1.1.0";
  const BUTTON_ID = "dreamliteTextGPUButton";

  let attempts = 0;
  let timer = null;
  let observer = null;

  function log(message) {
    const line =
      new Date().toLocaleTimeString() +
      " | TEXT GPU FIX " + VERSION +
      " | " + message;

    console.log("[DreamLite]", line);

    const output =
      document.getElementById("dreamliteLog");

    if (output) {
      output.textContent += "\n" + line;
      output.scrollTop = output.scrollHeight;
    }
  }

  function install() {
    const card =
      document.getElementById("dreamliteLocalCard") ||
      document.getElementById("dreamlitePipelineCard");

    if (!card) {
      return false;
    }

    let button =
      document.getElementById(BUTTON_ID);

    if (button) {
      return true;
    }

    button = document.createElement("button");

    button.id = BUTTON_ID;
    button.type = "button";

    button.textContent =
      "执行真实 Text Encoder GPU 前向测试 V0.1";

    button.style.cssText = [
      "display:block",
      "width:100%",
      "margin:12px 0",
      "padding:15px",
      "background:#2563eb",
      "color:#ffffff",
      "border:2px solid #60a5fa",
      "border-radius:12px",
      "font-size:15px",
      "font-weight:700",
      "position:relative",
      "z-index:30"
    ].join(";");

    button.addEventListener("click", async () => {
      const engine =
        window.DreamLiteTextEncoderGPU;

      if (!engine || typeof engine.run !== "function") {
        log("FAIL | GPU 前向引擎没有加载");
        return;
      }

      if (!window.DreamLiteLocal?.runtime) {
        log("FAIL | 请先连接本地模型");
        return;
      }

      button.disabled = true;
      button.textContent = "正在执行 GPU 前向计算……";

      try {
        log("开始读取真实 Text Encoder 权重");

        const result = await engine.run();

        if (!result || !result.success) {
          throw new Error("GPU 前向测试没有返回成功结果");
        }

        button.textContent = "GPU 前向测试完成";

        log("PASS | GPU 前向测试完成");

      } catch (error) {
        button.textContent = "测试失败，请查看日志";

        log(
          "FAIL | " +
          (error?.stack || error?.message || String(error))
        );

      } finally {
        button.disabled = false;
      }
    });

    const connect =
      document.getElementById("dreamliteConnect");

    if (connect && connect.parentNode === card) {
      connect.insertAdjacentElement("afterend", button);
    } else {
      card.appendChild(button);
    }

    log("PASS | GPU 前向测试按钮安装成功");

    return true;
  }

  function stop() {
    if (timer !== null) {
      clearInterval(timer);
      timer = null;
    }

    if (observer) {
      observer.disconnect();
      observer = null;
    }
  }

  function start() {
    log("启动按钮安装检测");

    if (install()) {
      stop();
      return;
    }

    observer = new MutationObserver(() => {
      if (install()) {
        stop();
      }
    });

    observer.observe(document.documentElement, {
      childList: true,
      subtree: true
    });

    timer = setInterval(() => {
      attempts++;

      if (install()) {
        stop();
        return;
      }

      if (attempts % 10 === 0) {
        log("WAIT | 正在等待本地模型面板");
      }

      if (attempts >= 120) {
        log("FAIL | 等待面板超时，请检查页面脚本");
        stop();
      }
    }, 500);
  }

  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded",
      start,
      { once: true }
    );
  } else {
    start();
  }

  window.addEventListener("pagehide", stop);

})();
