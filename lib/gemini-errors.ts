export type GeminiFailure = {
  model: string;
  status: number | null;
  providerCode: string | number | null;
  providerErrorMessage?: string | null;
  providerStatusText?: string | null;
  providerDetails?: GeminiProviderDetail[];
  name: string;
  category: string;
  timeToFirstTokenMs: number | null;
  generationMs: number;
};

export type GeminiProviderDetail = {
  type: string | null;
  field: string | null;
  description: string | null;
};

export type GeminiProviderDiagnostic = {
  status: number | null;
  code: string | number | null;
  message: string | null;
  statusText: string | null;
  details: GeminiProviderDetail[];
};

export type GeminiFailureResponse = {
  status: number;
  code: string;
  message: string;
};

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value)
    ? value as Record<string, unknown>
    : null;
}

function redactProviderText(value: string, redactions: readonly string[]): string {
  let safe = value;
  for (const secret of [...redactions].filter(Boolean).sort((a, b) => b.length - a.length)) {
    safe = safe.replaceAll(secret, "[REDACTED]");
  }
  return safe
    .replace(/Bearer\s+[A-Za-z0-9._~+/-]+=*/gi, "Bearer [REDACTED]")
    .replace(/AIza[0-9A-Za-z_-]{20,}/g, "[REDACTED]")
    .replace(/\beyJ[A-Za-z0-9_-]*\.eyJ[A-Za-z0-9_-]*\.[A-Za-z0-9_-]+\b/g, "[REDACTED]")
    .replace(/-----BEGIN [^-]+ PRIVATE KEY-----[\s\S]*?-----END [^-]+ PRIVATE KEY-----/g, "[REDACTED]")
    .slice(0, 800);
}

export function extractGeminiProviderDiagnostic(
  error: unknown,
  redactions: readonly string[] = [],
): GeminiProviderDiagnostic {
  const record = asRecord(error);
  const rawMessage = error instanceof Error ? error.message : "";
  let payload: Record<string, unknown> | null = null;
  if (error instanceof Error && error.name === "ApiError") {
    try {
      payload = asRecord(JSON.parse(rawMessage));
    } catch {
      const jsonStart = rawMessage.indexOf("{");
      if (jsonStart >= 0) {
        try {
          payload = asRecord(JSON.parse(rawMessage.slice(jsonStart)));
        } catch {
          payload = null;
        }
      }
    }
  }
  const providerError = asRecord(payload?.error) ?? payload;
  const providerStatus = typeof record?.status === "number"
    ? record.status
    : typeof providerError?.code === "number" ? providerError.code : null;
  const rawCode = providerError?.code;
  const code = typeof rawCode === "number" || typeof rawCode === "string" ? rawCode : null;
  const rawStatusText = typeof providerError?.statusText === "string"
    ? providerError.statusText
    : typeof providerError?.status === "string" ? providerError.status : null;
  const rawProviderMessage = typeof providerError?.message === "string" ? providerError.message : null;
  const rawDetails = Array.isArray(providerError?.details) ? providerError.details : [];
  const details = rawDetails.slice(0, 8).map((detail) => {
    const item = asRecord(detail);
    return {
      type: typeof item?.["@type"] === "string" ? redactProviderText(item["@type"], redactions) : null,
      field: typeof item?.field === "string" ? redactProviderText(item.field, redactions) : null,
      description: typeof item?.description === "string" ? redactProviderText(item.description, redactions) : null,
    };
  });

  return {
    status: providerStatus,
    code,
    message: rawProviderMessage === null ? null : redactProviderText(rawProviderMessage, redactions),
    statusText: rawStatusText === null ? null : redactProviderText(rawStatusText, redactions),
    details,
  };
}

export function categorizeGeminiFailure(error: unknown, status: number | null): string {
  if (status === 429) return "provider_rate_limited";
  if (status === 401 || status === 403) return "provider_authentication";
  if (status === 404) return "model_unavailable";
  if (status === 408 || status === 504 || (error instanceof Error && ["AbortError", "TimeoutError"].includes(error.name))) return "provider_timeout";
  if (error instanceof Error && error.name === "TypeError") return "provider_connection";
  if (status !== null && status >= 500) return "provider_unavailable";
  if (status === 400) return "provider_bad_request";
  return "provider_unknown";
}

export function getGeminiFailureResponse(failures: GeminiFailure[]): GeminiFailureResponse {
  const statuses = failures.map((failure) => failure.status).filter((status): status is number => status !== null);
  const allNotFound = failures.length > 0 && failures.every((failure) => failure.status === 404);

  if (statuses.some((status) => status === 429)) {
    return { status: 429, code: "GEMINI_RATE_LIMITED", message: "The tutor is busy right now. Please wait a moment and try again." };
  }
  if (statuses.some((status) => status === 401 || status === 403)) {
    return { status: 503, code: "GEMINI_AUTH_FAILED", message: "The tutor is temporarily unavailable. Please try again later." };
  }
  if (allNotFound) {
    return { status: 503, code: "GEMINI_MODEL_UNAVAILABLE", message: "The tutor is temporarily unavailable. Please try again later." };
  }
  if (failures.some((failure) => failure.category === "empty_response")) {
    return { status: 502, code: "GEMINI_EMPTY_RESPONSE", message: "The tutor returned an empty answer. Please try again." };
  }
  if (failures.some((failure) => failure.category === "provider_timeout")) {
    return { status: 504, code: "GEMINI_TIMEOUT", message: "The tutor took too long to respond. Please try again." };
  }
  if (failures.some((failure) => failure.category === "provider_connection")) {
    return { status: 502, code: "GEMINI_CONNECTION_FAILED", message: "The tutor could not connect to the AI service. Check your connection and try again." };
  }
  if (failures.some((failure) => failure.category === "provider_bad_request")) {
    return { status: 502, code: "GEMINI_REQUEST_INVALID", message: "The tutor could not process this request. Please try rephrasing your question." };
  }
  if (statuses.some((status) => status === 408 || status === 500 || status === 502 || status === 503 || status === 504 || status === 529)) {
    return { status: 503, code: "GEMINI_SERVICE_BUSY", message: "The tutor could not finish generating an answer. Please try again shortly." };
  }
  return { status: 502, code: "GEMINI_PROVIDER_ERROR", message: "The tutor could not generate an answer. Please try again." };
}
