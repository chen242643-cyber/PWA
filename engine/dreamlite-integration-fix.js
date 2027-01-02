/**
 * DreamLite Integration Fix Pack
 * V1.0.0
 *
 * Connects the existing Text Encoder GPU full-forward backend
 * to the DreamLite Pipeline.
 *
 * Does not pretend that UNet production forward,
 * production VAE decode, latent concat or noise crop
 * are already implemented.
 */
(() => {
  "use strict";

  const VERSION = "1.0.0";
  let wrapped = false;

  const log = (...args) =>
    console.info(
      "[DreamLite Integration Fix " + VERSION + "]",
      ...args
    );

  function attachTextEncoder() {
    const bridge = window.DreamLitePipelineBridge;
    const textBackend = window.DreamLiteTextEncoderBackend;

    if (
      !bridge ||
      typeof bridge.connect !== "function" ||
      !textBackend ||
      typeof textBackend.encodePrompt !== "function"
    ) {
      return false;
    }

    if (!wrapped) {
      const originalConnect =
        bridge.connect.bind(bridge);

      bridge.connect = async function (...args) {

        const result =
          await originalConnect(...args);

        const current =
          window.DreamLitePipeline;

        if (!current || !current.pipeline) {
          throw new Error(
            "Pipeline Bridge 未暴露 Pipeline 实例"
          );
        }

        /*
         * Connect the existing full Text Encoder GPU backend.
         */
        current.pipeline.backend.textEncoder = {

          async encodePrompt(options = {}) {

            const text = String(
              options.text || ""
            ).trim();

            if (!text) {
              throw new Error(
                "Text Encoder 提示词为空"
              );
            }

            /*
             * Prompt Template parity is not yet verified.
             * Therefore do not pass a custom template.
             */
            const encoded =
              await textBackend.encodePrompt({
                text
              });

            if (
              !encoded ||
              !encoded.embeddings ||
              !encoded.attentionMask
            ) {
              throw new Error(
                "Text Encoder 缺少 embeddings 或 attentionMask"
              );
            }

            if (encoded.verified !== true) {
              throw new Error(
                "Text Encoder 尚未通过完整 GPU 前向验证"
              );
            }

            return encoded;
          }
        };

        const readiness =
          current.pipeline.getReadiness();

        current.generationReady =
          readiness.ready;

        current.readiness =
          readiness;

        log(
          readiness.checks.textEncoder
            ? "PASS | Text Encoder GPU Backend 已连接"
            : "FAIL | Text Encoder Backend 连接失败"
        );

        log(
          "Pipeline readiness = " +
          readiness.ready
        );

        log(
          "Missing = " +
          readiness.missing.join(", ")
        );

        const status =
          document.getElementById(
            "dreamlitePipelineStatus"
          );

        if (status) {
          status.textContent =
            "Text Encoder 已接入；完整生图仍缺少：" +
            readiness.missing
              .filter(x => x !== "textEncoder")
              .join("、");

          status.dataset.state =
            readiness.ready ? "ok" : "wait";
        }

        const checks =
          document.getElementById(
            "dreamlitePipelineChecks"
          );

        if (checks) {
          const labels = {
            runtime: "WebGPU Runtime",
            textEncoder: "Qwen3-VL Text Encoder",
            unet: "DreamLite UNet GPU Forward",
            vae: "生产级 VAE Decoder",
            concatLatents: "Latent 拼接",
            cropNoisePrediction: "UNet 输出裁剪"
          };

          checks.innerHTML =
            Object.entries(readiness.checks)
              .map(([key, passed]) => {
                return `
                  <div style="color:${
                    passed ? "#4ade80" : "#fbbf24"
                  }">
                    ${passed ? "PASS" : "WAIT"}
                    | ${labels[key] || key}
                  </div>
                `;
              })
              .join("");
        }

        return result;
      };

      wrapped = true;

      log(
        "PASS | Pipeline Connect Hook 已安装"
      );
    }

    return true;
  }

  function boot() {
    let attempts = 0;

    const timer = setInterval(() => {

      attempts++;

      if (attachTextEncoder()) {
        clearInterval(timer);
        return;
      }

      if (attempts >= 80) {
        clearInterval(timer);

        log(
          "WAIT | 必要模块尚未加载；没有修改模型数据"
        );
      }

    }, 250);
  }

  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded",
      boot,
      { once: true }
    );
  } else {
    boot();
  }

  window.DreamLiteIntegrationFix = {
    version: VERSION,
    attachTextEncoder
  };

})();
