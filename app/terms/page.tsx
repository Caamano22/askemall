import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  alternates: { canonical: "https://www.askemall.com/terms" },
  title: "Terms of use — AskEmAll",
  description:
    "The terms for using AskEmAll: free tier, Pro pricing and trial, credits, and what the answers are and are not.",
};

export default function TermsPage() {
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
          Terms of use
        </h1>
        <p className="text-muted mt-2 text-[15px] leading-relaxed">
          Last updated: December 6, 2026. AskEmAll is operated from Vancouver,
          British Columbia, Canada. By using the site you agree to these
          terms. This is a plain-language summary, not legal advice.
        </p>

        <h2 className="mt-6 text-[17px] font-display font-bold">
          What AskEmAll does
        </h2>
        <p className="text-muted mt-2 text-[15px] leading-relaxed">
          AskEmAll sends one question to several AI models at once and shows
          their answers side by side so you can compare them. The answers
          come from third-party AI providers (Google, Groq, OpenRouter, and,
          on Pro, OpenAI and Anthropic). AI answers can be wrong, outdated or
          incomplete, so treat them as a starting point, not as professional,
          legal, medical or financial advice. Verify anything important
          yourself.
        </p>

        <h2 className="mt-6 text-[17px] font-display font-bold">
          Free tier
        </h2>
        <p className="text-muted mt-2 text-[15px] leading-relaxed">
          The free plan allows 5 queries a day per visitor, tracked by a
          cookie in your browser. Clearing cookies, switching browsers or
          using private browsing resets the count, and we may change the
          free limit at any time.
        </p>

        <h2 className="mt-6 text-[17px] font-display font-bold">
          Pro and credits
        </h2>
        <p className="text-muted mt-2 text-[15px] leading-relaxed">
          Pro costs $10 CAD per month or $96 CAD per year, and starts with a
          7-day free trial, after which the subscription renews automatically
          at the chosen price until cancelled. Pro allows up to 500 queries a
          month as a fair-use limit. A credits pack costs $5 CAD for 100
          queries. Prices are in Canadian dollars and are collected by Stripe.
        </p>
        <p className="text-muted mt-2 text-[15px] leading-relaxed">
          There is no account system yet, so Pro and credits are tied to the
          browser they were bought in. They do not transfer to another
          device, and clearing cookies removes them. If you are charged and
          Pro does not switch on in that browser, contact the site operator
          with your Stripe receipt and it will be sorted out.
        </p>

        <h2 className="mt-6 text-[17px] font-display font-bold">
          Acceptable use
        </h2>
        <p className="text-muted mt-2 text-[15px] leading-relaxed">
          Use AskEmAll lawfully. Do not use it to break the law, to harass or
          deceive anyone, to generate spam, or to try to bypass the query
          limits. We may limit or block access for misuse.
        </p>

        <h2 className="mt-6 text-[17px] font-display font-bold">
          Availability and liability
        </h2>
        <p className="text-muted mt-2 text-[15px] leading-relaxed">
          AskEmAll is provided as is, without warranties of any kind. The
          site and the underlying AI providers may be unavailable at times.
          To the extent permitted by law, AskEmAll&apos;s liability is
          limited to the amount you paid for the service in the 12 months
          before the issue arose.
        </p>

        <h2 className="mt-6 text-[17px] font-display font-bold">Changes</h2>
        <p className="text-muted mt-2 text-[15px] leading-relaxed">
          These terms may change. The updated version will be posted here
          with a new last-updated date, and continued use of the site after a
          change means you accept the new terms.
        </p>

        <div className="mt-8">
          <Link
            href="/"
            className="inline-block rounded-full bg-accent px-5 py-2.5 text-sm font-bold text-white hover:opacity-90"
          >
            Back to AskEmAll →
          </Link>{" "}
          <Link
            href="/privacy"
            className="ml-2 inline-block rounded-full border border-accent bg-white px-5 py-2.5 text-sm font-bold text-accent hover:bg-accent hover:text-white"
          >
            Privacy policy
          </Link>
        </div>
      </div>
    </div>
  );
}
