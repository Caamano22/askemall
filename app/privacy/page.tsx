import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  alternates: { canonical: "https://www.askemall.com/privacy" },
  title: "Privacy policy — AskEmAll",
  description:
    "How AskEmAll handles your questions, cookies and payments. No account, no stored questions.",
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-[640px] px-[18px] pt-16 pb-16">
      <div className="text-center">
        <div className="text-[34px] font-display font-bold tracking-[-1px] leading-none">
          Ask<span className="text-accent">Em</span>
          <em className="not-italic text-accent2">All</em>
        </div>
      </div>

      <div className="mt-8 rounded-2xl border border-line bg-white p-6">
        <h1 className="text-[22px] font-display font-bold tracking-[-0.5px]">
          Privacy policy
        </h1>
        <p className="text-muted mt-2 text-[15px] leading-relaxed">
          Last updated: December 6, 2026. AskEmAll is operated from Vancouver,
          British Columbia, Canada. This is a plain-language summary of what
          the site collects and why. It is not legal advice.
        </p>

        <h2 className="mt-6 text-[17px] font-display font-bold">
          No account, no profile
        </h2>
        <p className="text-muted mt-2 text-[15px] leading-relaxed">
          AskEmAll has no accounts and does not ask for your name, email
          address or any other personal details to use the free tier. We do
          not build profiles of visitors and we do not sell personal
          information.
        </p>

        <h2 className="mt-6 text-[17px] font-display font-bold">
          Your questions
        </h2>
        <p className="text-muted mt-2 text-[15px] leading-relaxed">
          When you ask a question, it is sent to the AI providers behind the
          models you picked so they can answer it: Google (Gemini), Groq
          (GPT-OSS and Qwen) and OpenRouter (Nemotron) on the free tier, plus
          OpenAI, Anthropic and Google Pro models on Pro. Those providers
          process your question under their own privacy policies. AskEmAll
          itself does not store your questions on a server after answering
          them. If you share an answer page, the question and answers travel
          inside the share link itself, so anyone with the link can read
          them. Do not type anything into AskEmAll that you would not want
          shared that way.
        </p>

        <h2 className="mt-6 text-[17px] font-display font-bold">Cookies</h2>
        <p className="text-muted mt-2 text-[15px] leading-relaxed">
          The site uses two cookies, both kept in your browser only:
        </p>
        <ul className="text-muted mt-2 list-disc pl-5 text-[15px] leading-relaxed">
          <li>
            A daily free-quota cookie that counts your 5 free queries a day.
          </li>
          <li>
            An entitlement cookie that remembers a Pro subscription or credits
            balance bought in this browser. Pro and credits live in the
            buying browser only, and clearing cookies removes them.
          </li>
        </ul>
        <p className="text-muted mt-2 text-[15px] leading-relaxed">
          The site also uses Vercel Analytics, which counts visits in
          aggregate without tracking individual visitors.
        </p>

        <h2 className="mt-6 text-[17px] font-display font-bold">Payments</h2>
        <p className="text-muted mt-2 text-[15px] leading-relaxed">
          Payments are processed by Stripe. Your card details go to Stripe,
          not to AskEmAll, and AskEmAll never sees or stores them. Stripe
          collects the details it needs to take payment, such as an email
          address for your receipt, under Stripe&apos;s own privacy policy.
        </p>

        <h2 className="mt-6 text-[17px] font-display font-bold">Children</h2>
        <p className="text-muted mt-2 text-[15px] leading-relaxed">
          AskEmAll is not directed at children under 13, and we do not
          knowingly collect personal information from them.
        </p>

        <h2 className="mt-6 text-[17px] font-display font-bold">Changes</h2>
        <p className="text-muted mt-2 text-[15px] leading-relaxed">
          If this policy changes, the updated version will be posted here
          with a new last-updated date.
        </p>

        <div className="mt-8">
          <Link
            href="/"
            className="inline-block rounded-full bg-accent px-5 py-2.5 text-sm font-bold text-white hover:opacity-90"
          >
            Back to AskEmAll →
          </Link>{" "}
          <Link
            href="/terms"
            className="ml-2 inline-block rounded-full border border-accent bg-white px-5 py-2.5 text-sm font-bold text-accent hover:bg-accent hover:text-white"
          >
            Terms of use
          </Link>
        </div>
      </div>
    </div>
  );
}
