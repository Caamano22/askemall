import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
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
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
