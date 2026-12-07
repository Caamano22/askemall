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
  title: "AskEmAll — Ask one question, get every AI's answer",
  description:
    "Type a question once and AskEmAll asks Gemini, Llama and Mistral at the same time, then shows the answers side by side so you can compare. Free: 5 queries a day. Pro adds GPT-4o, Claude and Gemini Pro.",
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://askemall.com",
  ),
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
