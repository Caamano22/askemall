export type ProviderId = "gemini" | "groq" | "openrouter" | "qwen";

export type ProviderStatus = "ok" | "not_configured" | "error" | "timeout";

export interface ProviderResult {
  provider: ProviderId;
  label: string;
  status: ProviderStatus;
  /** The model's answer text. Null when status is not "ok". */
  text: string | null;
  /** Human-readable reason when status is not "ok". Never contains secrets. */
  error?: string;
  /** Response time in milliseconds, when the provider answered. */
  ms?: number;
}

export interface AskResponse {
  question: string;
  results: ProviderResult[];
  remaining: number;
  limit: number;
  /** Share id for /a/[id]. The id itself carries the encoded payload. */
  shareId: string;
  createdAt: string;
  /** True when this query ran under an active Pro entitlement. */
  pro?: boolean;
  /** Query-credit balance after this query (present when billing is on). */
  credits?: number;
}

/** The three things Stripe Checkout sells. Keys map to env-configured prices. */
export type PlanKey = "pro_monthly" | "pro_yearly" | "credits";

/** What a share link carries. Everything in here is public by design. */
export interface SharePayload {
  q: string;
  at: string;
  results: ProviderResult[];
}
