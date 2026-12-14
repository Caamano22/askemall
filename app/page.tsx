import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  alternates: { canonical: "https://www.askemall.com" },
};
import AskSection from "@/components/AskSection";
import { UpgradeButton } from "@/components/UpgradeButton";

export default function Home() {
  return (
    <div className="mx-auto max-w-[960px] px-[18px] pt-6 pb-16">
      <header className="text-center pt-7 pb-2">
        <div className="text-[44px] font-display font-bold tracking-[-1px] leading-none">
          Ask<span className="text-accent">Em</span>
          <em className="not-italic text-accent2">All</em>
        </div>
        <p className="text-[19px] text-muted mt-1">
          One question. <b className="text-ink">Ask &apos;em all.</b> Compare
          the answers side by side.
        </p>
        <span className="inline-block mt-3 text-xs font-bold uppercase tracking-wide bg-white border border-line rounded-full px-3 py-1.5 text-muted">
          Live MVP — real answers from free AI tiers
        </span>
      </header>

      <div id="ask" className="mt-[22px] scroll-mt-6">
        <AskSection />
      </div>

      <section id="pricing" className="mt-11 scroll-mt-6">
        <h2 className="text-[22px] font-display font-bold tracking-[-0.5px]">Pricing</h2>
        <p className="text-muted max-w-[640px]">
          Free with limits, pay for more. The people who cost the most in API
          fees are the ones paying — that&apos;s what makes it work.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 mt-4">
          <div className="rounded-2xl border border-line bg-white p-[18px]">
            <h3 className="text-[17px] font-bold">Free</h3>
            <div className="text-[28px] font-black my-1.5">
              $0 <small className="text-sm font-normal text-muted">forever</small>
            </div>
            <ul className="text-sm list-none">
              <li className="py-1.5 border-t border-[#efe8db]">5 queries a day</li>
              <li className="py-1.5 border-t border-[#efe8db]">
                4 free models to choose from — pick any 3
              </li>
              <li className="py-1.5 border-t border-[#efe8db]">Ads shown</li>
              <li className="py-1.5 border-t border-[#efe8db]">
                No saved history
              </li>
            </ul>
            <a
              href="#ask"
              className="mt-4 inline-block rounded-full bg-accent px-5 py-2.5 text-sm font-bold text-white"
            >
              Start asking — it&apos;s free
            </a>
          </div>

          <div className="rounded-2xl border-2 border-accent bg-white p-[18px]">
            <h3 className="text-[17px] font-bold">Pro ⭐ Most popular</h3>
            <div className="text-[28px] font-black my-1.5">
              $10{" "}
              <small className="text-sm font-normal text-muted">
                /month · or $96/year
              </small>
            </div>
            <ul className="text-sm list-none">
              <li className="py-1.5 border-t border-[#efe8db]">
                Unlimited queries (500/mo fair use)
              </li>
              <li className="py-1.5 border-t border-[#efe8db]">
                Pick any 6 models, incl. GPT-4o, Claude, Gemini Pro
              </li>
              <li className="py-1.5 border-t border-[#efe8db]">
                Priority speed, full history
              </li>
              <li className="py-1.5 border-t border-[#efe8db]">
                No ads · export &amp; share
              </li>
              <li className="py-1.5 border-t border-[#efe8db]">
                7-day free trial
              </li>
            </ul>
            <div className="mt-4 flex flex-col gap-2">
              <UpgradeButton plan="pro_monthly">
                Go Pro — $10/month
              </UpgradeButton>
              <UpgradeButton plan="pro_yearly" variant="secondary">
                Go Pro — $96/year (save 20%)
              </UpgradeButton>
              <p className="text-[12.5px] text-muted mt-1">
                Both plans start with a 7-day free trial — you&apos;re not
                charged until it ends. Cancel anytime.
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-line bg-white p-[18px]">
            <h3 className="text-[17px] font-bold">Credits</h3>
            <div className="text-[28px] font-black my-1.5">
              $5 <small className="text-sm font-normal text-muted">· 100 queries</small>
            </div>
            <ul className="text-sm list-none">
              <li className="py-1.5 border-t border-[#efe8db]">
                Premium models included
              </li>
              <li className="py-1.5 border-t border-[#efe8db]">No expiry</li>
              <li className="py-1.5 border-t border-[#efe8db]">
                For people who&apos;d never subscribe
              </li>
              <li className="py-1.5 border-t border-[#efe8db]">
                Pay only when you ask
              </li>
            </ul>
            <div className="mt-4">
              <UpgradeButton plan="credits">Buy credits</UpgradeButton>
            </div>
          </div>
        </div>
      </section>

      <section className="mt-11">
        <h2 className="text-[22px] font-display font-bold tracking-[-0.5px]">
          How it works
        </h2>
        <p className="text-muted max-w-[640px]">
          Your question goes to several providers&apos; genuinely free API
          tiers at once — not to the ChatGPT or Claude websites, which block
          that. Premium models are paid APIs, so they live behind Pro.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 mt-4">
          <div className="rounded-2xl border border-line bg-white p-4 text-sm">
            <b className="block text-[15px] mb-1">1 · You ask once</b>
            One question, typed once. No copying it into three different tabs.
          </div>
          <div className="rounded-2xl border border-line bg-white p-4 text-sm">
            <b className="block text-[15px] mb-1">2 · It fans out</b>
            Pick any 3 free models — Gemini, GPT-OSS, Nemotron, Qwen — and
            they answer in parallel. Pro picks any 6, adding GPT-4o, Claude
            and Gemini Pro.
          </div>
          <div className="rounded-2xl border border-line bg-white p-4 text-sm">
            <b className="block text-[15px] mb-1">3 · You compare</b>
            Answers land side by side, so the differences — and the confident
            nonsense — are obvious.
          </div>
        </div>
      </section>

      <footer className="mt-11 text-[12.5px] text-muted border-t border-line pt-3.5">
        AskEmAll — an MVP built Dec 2026. Answers come live from the free API
        tiers of Gemini, Groq and OpenRouter when the site owner has added
        their (free) API keys; a model without a key shows as not set up
        rather than failing silently. Free plan: 5 queries a day per visitor.
        <span className="block mt-2">
          <Link href="/privacy" className="underline underline-offset-2">
            Privacy policy
          </Link>
          {" · "}
          <Link href="/terms" className="underline underline-offset-2">
            Terms of use
          </Link>
        </span>
        <span className="block mt-2">
          More from Caamo Labs:{" "}
          <a href="https://www.geddit.ca" target="_blank" rel="noreferrer" className="underline underline-offset-2">
            Geddit
          </a>
          {" · "}
          <a href="https://www.rentalrights.ca" target="_blank" rel="noreferrer" className="underline underline-offset-2">
            RentalRights
          </a>
          {" · "}
          <a href="https://www.stratarights.ca" target="_blank" rel="noreferrer" className="underline underline-offset-2">
            StrataRights
          </a>
          {" · "}
          <a href="https://www.travelrights.ca" target="_blank" rel="noreferrer" className="underline underline-offset-2">
            TravelRights
          </a>
        </span>
        <span className="block mt-2">AskEmAll is a Caamo Labs project.</span>
      </footer>
    </div>
  );
}
