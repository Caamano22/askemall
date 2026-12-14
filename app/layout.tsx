import type { Metadata } from "next";
import { Fraunces, DM_Sans } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
});

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Ask Multiple AI Models at Once | AskEmAll",
  description:
    "Ask one question and compare answers from multiple AI models side by side. Free 5 queries a day with Gemini Flash, GPT-OSS 120B, Nemotron and Qwen 3; Pro adds GPT-4o, Claude and Gemini Pro.",
  // www is the canonical host (the apex redirects to it).
  metadataBase: new URL("https://www.askemall.com"),
  openGraph: {
    title: "AskEmAll — Ask 'em all",
    description:
      "One question. Every AI's answer, side by side. Free: 5 queries a day.",
    type: "website",
  },
  twitter: {
    // Image itself comes from app/twitter-image.tsx (same art as OG).
    card: "summary_large_image",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${fraunces.variable} ${dmSans.variable} antialiased`}
      >
        {children}
        <Analytics />
      </body>
    </html>
  );
}
