import { CalculatorFeaturesProvider } from "@/components/CalculatorFeaturesProvider";
import { PricingStatus } from "@/components/PricingStatus";
import { TabNav } from "@/components/TabNav";
import Link from "next/link";

export default function MainLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="mx-auto max-w-[860px] px-5 py-8 pb-16">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-3 border-b-2 border-[#1a1a1a] pb-4">
        <div>
          <p className="mb-1 font-[family-name:var(--font-plex-mono)] text-[10px] tracking-[0.2em] text-[#888] uppercase">
            AI Spend Tracker
          </p>
          <h1 className="font-[family-name:var(--font-bebas)] text-[52px] leading-none">
            <Link href="/llm">TOKEN</Link>
            <span className="text-[#e63c2f]">COST</span>
          </h1>
        </div>
        <div className="text-right font-[family-name:var(--font-plex-mono)] text-[11px] text-[#888]">
          <p>LLM · Video · Image</p>
          <p>
            <Link href="/embed" className="underline hover:text-[#1a1a1a]">
              Embed widget
            </Link>
          </p>
        </div>
      </header>

      <TabNav />
      <CalculatorFeaturesProvider>
        <PricingStatus />
        <main>{children}</main>
      </CalculatorFeaturesProvider>
    </div>
  );
}
