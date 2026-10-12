const Groq = require("groq-sdk");

// Global State
const geminiCircuitBreaker = {
  isTripped: false,
  trippedAt: null,
  resetTimeoutMs: 60000, // 1 minute default cooldown
};

// Groq Concurrency Control
const MAX_GROQ_CONCURRENCY = 2;
let groqActiveCount = 0;
const groqQueue = [];

function logObservability(payload) {
  // Log provider, model, attempt, latency, status, error class, fallback used, circuit state. Never log keys/secrets.
  const {
    provider,
    model,
    attempt,
    latencyMs,
    status,
    errorClass,
    fallbackUsed,
    circuitState,
  } = payload;
  console.log(
    `[Observability] Provider=${provider} | Model=${model} | Attempt=${attempt} | Latency=${latencyMs}ms | Status=${status} | ErrorClass=${errorClass || "none"} | FallbackUsed=${fallbackUsed} | CircuitState=${circuitState || "closed"}`,
  );
}

async function callGemini(prompt, responseFormat, retryCount = 0) {
  const provider = "Gemini";
  const model = "gemini-flash-latest";
  const startTime = Date.now();

  const geminiKey = process.env.GEMINI_API_KEY;
  if (!geminiKey) throw new Error("GEMINI_API_KEY missing");

  // Check circuit breaker
  if (geminiCircuitBreaker.isTripped) {
    if (
      Date.now() - geminiCircuitBreaker.trippedAt <
      geminiCircuitBreaker.resetTimeoutMs
    ) {
      logObservability({
        provider,
        model,
        attempt: retryCount,
        latencyMs: 0,
        status: "error",
        errorClass: "circuit_breaker",
        fallbackUsed: true,
        circuitState: "tripped",
      });
      throw new Error(`Gemini circuit breaker tripped. Skipping Gemini.`);
    } else {
      geminiCircuitBreaker.isTripped = false; // Reset to try again
    }
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${geminiKey}`;

  const payload = {
    contents: [{ parts: [{ text: prompt }] }],
    generationConfig: {
      temperature: 0.1,
    },
  };

  if (responseFormat && responseFormat.type === "json_object") {
    payload.generationConfig.responseMimeType = "application/json";
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 60000); // 60s timeout

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const errText = await response.text();
      const latencyMs = Date.now() - startTime;

      // Handle rate limits / quota (429)
      if (response.status === 429) {
        const retryAfter = response.headers.get("retry-after");

        // If a retry-after is provided and we haven't retried yet, and wait time is short (<=5s)
        if (retryAfter && retryCount < 2) {
          const waitTimeMs = parseInt(retryAfter, 10) * 1000;
          if (!isNaN(waitTimeMs) && waitTimeMs <= 5000) {
            logObservability({
              provider,
              model,
              attempt: retryCount,
              latencyMs,
              status: "error",
              errorClass: "rate_limit_transient",
              fallbackUsed: false,
              circuitState: "closed",
            });
            console.warn(
              `[AI Fallback] Gemini rate limited. Retrying after ${waitTimeMs}ms...`,
            );
            await new Promise((resolve) => setTimeout(resolve, waitTimeMs));
            return callGemini(prompt, responseFormat, retryCount + 1);
          }
        }

        // Trip circuit breaker for quota exhausted or long rate limits
        geminiCircuitBreaker.isTripped = true;
        geminiCircuitBreaker.trippedAt = Date.now();
        const parsedRetry = retryAfter ? parseInt(retryAfter, 10) * 1000 : NaN;
        // Cap circuit breaker at 1 minute instead of 5 minutes to allow recovery from brief spikes
        geminiCircuitBreaker.resetTimeoutMs = !isNaN(parsedRetry)
          ? Math.min(parsedRetry, 60000)
          : 60000;

        logObservability({
          provider,
          model,
          attempt: retryCount,
          latencyMs,
          status: "error",
          errorClass: "quota_exhausted",
          fallbackUsed: true,
          circuitState: "tripping",
        });
        console.warn(
          `[AI Fallback] Gemini rate limit/quota exhausted. Tripping circuit breaker for ${geminiCircuitBreaker.resetTimeoutMs}ms.`,
        );
      } else {
        logObservability({
          provider,
          model,
          attempt: retryCount,
          latencyMs,
          status: "error",
          errorClass: `http_${response.status}`,
          fallbackUsed: true,
          circuitState: "closed",
        });
      }

      throw new Error(`Gemini API Error: ${response.status} ${errText}`);
    }

    const data = await response.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) throw new Error("Gemini API returned unexpected format");

    logObservability({
      provider,
      model,
      attempt: retryCount,
      latencyMs: Date.now() - startTime,
      status: "success",
      errorClass: "none",
      fallbackUsed: false,
      circuitState: "closed",
    });

    return text;
  } catch (err) {
    clearTimeout(timeoutId);
    if (err.name === "AbortError") {
      logObservability({
        provider,
        model,
        attempt: retryCount,
        latencyMs: Date.now() - startTime,
        status: "error",
        errorClass: "timeout",
        fallbackUsed: true,
        circuitState: "closed",
      });
      throw new Error("Gemini API Request Timeout");
    }
    // Re-throw if already handled above (like circuit breaker)
    if (
      err.message.includes("Gemini API Error") ||
      err.message.includes("circuit breaker tripped")
    ) {
      throw err;
    }

    logObservability({
      provider,
      model,
      attempt: retryCount,
      latencyMs: Date.now() - startTime,
      status: "error",
      errorClass: "network_error",
      fallbackUsed: true,
      circuitState: "closed",
    });
    throw err;
  }
}

async function processGroqQueue() {
  if (groqActiveCount >= MAX_GROQ_CONCURRENCY || groqQueue.length === 0) return;
  groqActiveCount++;

  const {
    prompt,
    responseFormat,
    existingGroqInstance,
    retryCount,
    resolve,
    reject,
    attemptStartTime,
  } = groqQueue.shift();

  try {
    const result = await _callGroqActual(
      prompt,
      responseFormat,
      existingGroqInstance,
      retryCount,
      attemptStartTime,
    );
    resolve(result);
  } catch (err) {
    reject(err);
  } finally {
    groqActiveCount--;
    processGroqQueue();
  }
}

async function callGroq(
  prompt,
  responseFormat,
  existingGroqInstance,
  retryCount = 0,
) {
  return new Promise((resolve, reject) => {
    groqQueue.push({
      prompt,
      responseFormat,
      existingGroqInstance,
      retryCount,
      resolve,
      reject,
      attemptStartTime: Date.now(),
    });
    processGroqQueue();
  });
}

async function _callGroqActual(
  prompt,
  responseFormat,
  existingGroqInstance,
  retryCount,
  attemptStartTime,
) {
  const provider = "Groq";
  const model = process.env.GROQ_MODEL || "openai/gpt-oss-120b";
  const groq =
    existingGroqInstance || new Groq({ apiKey: process.env.GROQ_API_KEY });
  const reqStartTime = Date.now();

  try {
    const chatCompletion = await groq.chat.completions.create({
      messages: [{ role: "user", content: prompt }],
      model: model,
      temperature: 0.1,
      response_format: responseFormat || undefined,
    });

    logObservability({
      provider,
      model,
      attempt: retryCount,
      latencyMs: Date.now() - reqStartTime,
      status: "success",
      errorClass: "none",
      fallbackUsed: true,
      circuitState: "none",
    });

    return chatCompletion.choices[0].message.content;
  } catch (err) {
    const latencyMs = Date.now() - reqStartTime;
    // Handle Groq rate limits
    if (err.status === 429) {
      if (retryCount < 2) {
        let waitTimeMs = 2000 * Math.pow(2, retryCount); // Exponential backoff default

        if (err.headers && err.headers["retry-after"]) {
          const retryAfterSec = parseFloat(err.headers["retry-after"]);
          if (!isNaN(retryAfterSec)) waitTimeMs = retryAfterSec * 1000;
        }

        // Cap Groq wait time to prevent deadlocks on worker
        if (waitTimeMs > 10000) {
          logObservability({
            provider,
            model,
            attempt: retryCount,
            latencyMs,
            status: "error",
            errorClass: "rate_limit_excessive",
            fallbackUsed: true,
            circuitState: "none",
          });
          throw new Error(
            `Groq rate limit too high (${waitTimeMs}ms). Terminating fallback.`,
          );
        }

        logObservability({
          provider,
          model,
          attempt: retryCount,
          latencyMs,
          status: "error",
          errorClass: "rate_limit_transient",
          fallbackUsed: true,
          circuitState: "none",
        });

        console.warn(
          `[AI Fallback] Groq rate limited. Retrying after ${waitTimeMs}ms...`,
        );
        await new Promise((r) => setTimeout(r, waitTimeMs));

        // Recursive actual call without re-queuing
        return _callGroqActual(
          prompt,
          responseFormat,
          existingGroqInstance,
          retryCount + 1,
          attemptStartTime,
        );
      } else {
        logObservability({
          provider,
          model,
          attempt: retryCount,
          latencyMs,
          status: "error",
          errorClass: "rate_limit_exhausted",
          fallbackUsed: true,
          circuitState: "none",
        });
      }
    } else {
      logObservability({
        provider,
        model,
        attempt: retryCount,
        latencyMs,
        status: "error",
        errorClass: err.status ? `http_${err.status}` : "unknown",
        fallbackUsed: true,
        circuitState: "none",
      });
    }

    throw err;
  }
}

async function generateContentWithFallback(
  prompt,
  responseFormat,
  existingGroqInstance,
) {
  if (typeof existingGroqInstance === "function") {
    return await existingGroqInstance(prompt, responseFormat);
  }

  try {
    console.log(
      "[AI Fallback] Attempting generation with primary model (Gemini)...",
    );
    const result = await callGemini(prompt, responseFormat);
    console.log("[AI Fallback] Gemini generation successful.");
    return result;
  } catch (err) {
    console.warn(
      `[AI Fallback] Gemini failed: ${err.message}. Falling back to Groq...`,
    );
    try {
      const result = await callGroq(
        prompt,
        responseFormat,
        existingGroqInstance,
      );
      console.log("[AI Fallback] Groq generation successful.");
      return result;
    } catch (groqErr) {
      console.error(
        `[AI Fallback] Both AI providers failed. Groq error: ${groqErr.message}`,
      );
      throw new Error(
        `AI_PROVIDER_ERROR: All providers failed. Primary: ${err.message}, Fallback: ${groqErr.message}`,
      );
    }
  }
}

module.exports = { generateContentWithFallback };
