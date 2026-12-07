import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

// Image metadata
export const alt = "AskEmAll — Ask one question. Get answers from several AIs, side by side.";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

// Brand fonts, bundled so the image renders identically at build time
// anywhere (the site itself loads Fraunces + DM Sans from Google Fonts).
const frauncesBold = await readFile(
  join(process.cwd(), "assets/Fraunces-Bold.ttf"),
);
const dmSansMedium = await readFile(
  join(process.cwd(), "assets/DMSans-Medium.ttf"),
);

// Warm Editorial palette (see app/globals.css @theme)
const CREAM = "#faf5ec";
const INK = "#1c1917";
const STONE = "#57534e";
const TERRACOTTA = "#c2410c";
const TEAL = "#0f766e";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: CREAM,
          padding: "64px 80px",
        }}
      >
        {/* Speech-bubble mark, same artwork as app/icon.svg */}
        <svg width="148" height="148" viewBox="0 0 64 64">
          <rect width="64" height="64" rx="14" fill={TERRACOTTA} />
          <path d="M22 41 L17 53 L30 41 Z" fill="#ffffff" />
          <rect x="11" y="13" width="42" height="28" rx="9" fill="#ffffff" />
          <circle cx="21" cy="27" r="3.5" fill={TEAL} />
          <circle cx="32" cy="27" r="3.5" fill={TERRACOTTA} />
          <circle cx="43" cy="27" r="3.5" fill={TEAL} />
        </svg>

        <div
          style={{
            fontFamily: "Fraunces",
            fontWeight: 700,
            fontSize: 118,
            color: INK,
            letterSpacing: "-2px",
            marginTop: 36,
          }}
        >
          AskEmAll
        </div>

        <div
          style={{
            fontFamily: "DM Sans",
            fontWeight: 500,
            fontSize: 41,
            lineHeight: 1.35,
            color: STONE,
            textAlign: "center",
            maxWidth: 920,
            marginTop: 22,
          }}
        >
          Ask one question. Get answers from several AIs, side by side.
        </div>

        {/* Echo of the three dots in the bubble */}
        <div style={{ display: "flex", gap: 14, marginTop: 40 }}>
          <div
            style={{
              width: 15,
              height: 15,
              borderRadius: 999,
              background: TEAL,
            }}
          />
          <div
            style={{
              width: 15,
              height: 15,
              borderRadius: 999,
              background: TERRACOTTA,
            }}
          />
          <div
            style={{
              width: 15,
              height: 15,
              borderRadius: 999,
              background: TEAL,
            }}
          />
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        {
          name: "Fraunces",
          data: frauncesBold,
          style: "normal",
          weight: 700,
        },
        {
          name: "DM Sans",
          data: dmSansMedium,
          style: "normal",
          weight: 500,
        },
      ],
    },
  );
}
