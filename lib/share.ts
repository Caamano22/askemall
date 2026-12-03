import { deflateSync, inflateSync } from "node:zlib";
import type { SharePayload } from "./types";

/**
 * Share links carry their own data — there is no database.
 *
 * The payload (question + all answers) is JSON-encoded, gzip-compressed and
 * base64url-encoded into the /a/[id] path segment. That makes a share link
 * work identically in local dev and on Vercel serverless, where a file-based
 * store would lose links across instances and redeploys.
 *
 * Limits, by design:
 * - URL length: a typical three-answer share compresses to ~1–3 KB, fine for
 *   browsers and chat apps. Very long answers can push the link past what
 *   some share targets truncate — the page then shows a friendly error.
 * - Public by design: base64 is encoding, not encryption. Anyone with the
 *   link can read the question and answers. Never put secrets in a share.
 * - No server-side history and no way to revoke a link once shared.
 */

const MAX_ID_LENGTH = 20_000;

export function encodeShare(payload: SharePayload): string {
  const json = JSON.stringify(payload);
  const compressed = deflateSync(Buffer.from(json, "utf8"), { level: 9 });
  return compressed.toString("base64url");
}

export function decodeShare(id: string): SharePayload | null {
  try {
    if (!id || id.length > MAX_ID_LENGTH) return null;
    const json = inflateSync(Buffer.from(id, "base64url")).toString("utf8");
    const parsed: unknown = JSON.parse(json);
    if (
      typeof parsed !== "object" ||
      parsed === null ||
      typeof (parsed as { q?: unknown }).q !== "string" ||
      !Array.isArray((parsed as { results?: unknown }).results)
    ) {
      return null;
    }
    return parsed as SharePayload;
  } catch {
    return null;
  }
}
