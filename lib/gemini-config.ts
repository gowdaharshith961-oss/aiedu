export const GEMINI_HTTP_TIMEOUT_MS = 12_000;

export const GEMINI_MINIMUM_HTTP_TIMEOUT_MS = 10_000;

if (GEMINI_HTTP_TIMEOUT_MS < GEMINI_MINIMUM_HTTP_TIMEOUT_MS) {
  throw new Error("Gemini HTTP timeout must be at least 10 seconds.");
}
