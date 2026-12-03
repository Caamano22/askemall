import type { ProviderId, ProviderResult } from "./types";

export const FREE_PROVIDERS: {
  id: ProviderId;
  label: string;
  note: string;
  /** Reasoning models "think" before answering, so they are slower. */
  reasoning?: boolean;
}[] = [
  { id: "gemini", label: "Gemini Flash", note: "Google · free" },
  { id: "groq", label: "GPT-OSS 120B · Groq", note: "Groq · free" },
  {
    id: "openrouter",
    label: "Nemotron · OpenRouter",
    note: "OpenRouter · free",
    reasoning: true,
  },
  { id: "qwen", label: "Qwen 3 · Groq", note: "Groq · free" },
];

/** Free tier: pick any 3 of the free roster per query. Pro picks 6. */
export const FREE_PICK_LIMIT = 3;

/** Premium models. Pro-only, shown locked until Stripe is wired up. */
export const PRO_MODELS: { label: string; note: string }[] = [
  { label: "GPT-4o", note: "OpenAI · Pro" },
  { label: "Claude", note: "Anthropic · Pro" },
  { label: "Gemini Pro", note: "Google · Pro" },
];

const TIMEOUT_MS = 45_000;

function labelFor(id: ProviderId): string {
  return FREE_PROVIDERS.find((p) => p.id === id)?.label ?? id;
}

function failure(
  provider: ProviderId,
  status: ProviderResult["status"],
  error: string,
): ProviderResult {
  return { provider, label: labelFor(provider), status, text: null, error };
}

function toErrorMessage(err: unknown): string {
  if (err instanceof Error) {
    if (err.name === "TimeoutError") return "The provider took too long.";
    return err.message || "The provider returned an error.";
  }
  return "The provider returned an error.";
}

/** Extract the first text string from a Gemini generateContent response. */
function geminiText(data: unknown): string | null {
  if (typeof data !== "object" || data === null) return null;
  const candidates = (data as { candidates?: unknown }).candidates;
  if (!Array.isArray(candidates) || candidates.length === 0) return null;
  const parts = (candidates[0] as { content?: { parts?: unknown } }).content
    ?.parts;
  if (!Array.isArray(parts)) return null;
  const text = parts
    .map((p) => (p as { text?: unknown }).text)
    .filter((t): t is string => typeof t === "string")
    .join("");
  return text.trim() ? text.trim() : null;
}

/** Extract the message text from an OpenAI-compatible chat response. */
function chatText(data: unknown): string | null {
  if (typeof data !== "object" || data === null) return null;
  const choices = (data as { choices?: unknown }).choices;
  if (!Array.isArray(choices) || choices.length === 0) return null;
  const content = (choices[0] as { message?: { content?: unknown } }).message
    ?.content;
  if (typeof content === "string" && content.trim()) return content.trim();
  return null;
}

async function askGemini(question: string): Promise<ProviderResult> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    return failure(
      "gemini",
      "not_configured",
      "No Gemini API key is configured on this server yet.",
    );
  }
  const started = Date.now();
  try {
    const res = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": key,
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text: question }] }],
          generationConfig: { maxOutputTokens: 800, temperature: 0.7 },
        }),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      },
    );
    if (!res.ok) {
      return failure(
        "gemini",
        "error",
        `Gemini returned HTTP ${res.status}.`,
      );
    }
    const text = geminiText(await res.json());
    if (!text) {
      return failure("gemini", "error", "Gemini returned an empty answer.");
    }
    return {
      provider: "gemini",
      label: labelFor("gemini"),
      status: "ok",
      text,
      ms: Date.now() - started,
    };
  } catch (err) {
    if (err instanceof Error && err.name === "TimeoutError") {
      return failure("gemini", "timeout", "Gemini took too long to answer.");
    }
    return failure("gemini", "error", toErrorMessage(err));
  }
}

async function askGroq(question: string): Promise<ProviderResult> {
  const key = process.env.GROQ_API_KEY;
  if (!key) {
    return failure(
      "groq",
      "not_configured",
      "No Groq API key is configured on this server yet.",
    );
  }
  const started = Date.now();
  try {
    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${key}`,
        "User-Agent":
          "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36",
      },
      body: JSON.stringify({
        model: "openai/gpt-oss-120b",
        messages: [{ role: "user", content: question }],
        max_tokens: 800,
        temperature: 0.7,
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) {
      return failure("groq", "error", `Groq returned HTTP ${res.status}.`);
    }
    const text = chatText(await res.json());
    if (!text) {
      return failure("groq", "error", "Groq returned an empty answer.");
    }
    return {
      provider: "groq",
      label: labelFor("groq"),
      status: "ok",
      text,
      ms: Date.now() - started,
    };
  } catch (err) {
    if (err instanceof Error && err.name === "TimeoutError") {
      return failure("groq", "timeout", "Groq took too long to answer.");
    }
    return failure("groq", "error", toErrorMessage(err));
  }
}

async function askQwen(question: string): Promise<ProviderResult> {
  const key = process.env.GROQ_API_KEY;
  if (!key) {
    return failure(
      "qwen",
      "not_configured",
      "No Groq API key is configured on this server yet.",
    );
  }
  const started = Date.now();
  try {
    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${key}`,
        "User-Agent":
          "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36",
      },
      body: JSON.stringify({
        model: "qwen/qwen3.8-27b",
        messages: [{ role: "user", content: question }],
        max_tokens: 800,
        temperature: 0.7,
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) {
      return failure("qwen", "error", `Groq returned HTTP ${res.status}.`);
    }
    const text = chatText(await res.json());
    if (!text) {
      return failure("qwen", "error", "Groq returned an empty answer.");
    }
    return {
      provider: "qwen",
      label: labelFor("qwen"),
      status: "ok",
      text,
      ms: Date.now() - started,
    };
  } catch (err) {
    if (err instanceof Error && err.name === "TimeoutError") {
      return failure("qwen", "timeout", "Groq took too long to answer.");
    }
    return failure("qwen", "error", toErrorMessage(err));
  }
}

async function askOpenRouter(question: string): Promise<ProviderResult> {
  const key = process.env.OPENROUTER_API_KEY;
  if (!key) {
    return failure(
      "openrouter",
      "not_configured",
      "No OpenRouter API key is configured on this server yet.",
    );
  }
  const started = Date.now();
  try {
    const res = await fetch(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${key}`,
          "HTTP-Referer":
            process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
          "X-Title": "AskEmAll",
          "User-Agent":
            "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36",
        },
        body: JSON.stringify({
          model: "nvidia/nemotron-3.5-lightning:free",
          messages: [{ role: "user", content: question }],
          // Nemotron is a reasoning model: it spends tokens "thinking" before
          // answering, and those reasoning tokens count against max_tokens.
          // At 800 the thinking alone exhausted the budget on real questions,
          // leaving content null ("empty answer"). 4000 leaves room for
          // reasoning AND the answer. Free tier, so no cost impact.
          max_tokens: 4000,
          temperature: 0.7,
        }),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      },
    );
    if (!res.ok) {
      return failure(
        "openrouter",
        "error",
        `OpenRouter returned HTTP ${res.status}.`,
      );
    }
    const text = chatText(await res.json());
    if (!text) {
      return failure(
        "openrouter",
        "error",
        "OpenRouter returned an empty answer.",
      );
    }
    return {
      provider: "openrouter",
      label: labelFor("openrouter"),
      status: "ok",
      text,
      ms: Date.now() - started,
    };
  } catch (err) {
    if (err instanceof Error && err.name === "TimeoutError") {
      return failure(
        "openrouter",
        "timeout",
        "OpenRouter took too long to answer.",
      );
    }
    return failure("openrouter", "error", toErrorMessage(err));
  }
}

const ASKERS: Record<ProviderId, (q: string) => Promise<ProviderResult>> = {
  gemini: askGemini,
  groq: askGroq,
  openrouter: askOpenRouter,
  qwen: askQwen,
};

/**
 * Ask the requested free providers in parallel. One provider failing (or
 * being unconfigured) never blocks the others — every result carries its
 * own status, and the caller still gets a full response.
 */
export async function fanOut(
  question: string,
  ids: ProviderId[],
): Promise<ProviderResult[]> {
  const settled = await Promise.allSettled(ids.map((id) => ASKERS[id](question)));
  return settled.map((s, i) =>
    s.status === "fulfilled"
      ? s.value
      : failure(ids[i], "error", "That provider failed unexpectedly."),
  );
}
