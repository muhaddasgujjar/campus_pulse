import { Check } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { Eyebrow, SectionTitle } from "@/components/site/Eyebrow";
import { ServicesGrid } from "@/components/site/ServicesGrid";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";

export const metadata: Metadata = { title: "Services" };

const VOICE = [
  "Voice notes with a live transcript you can edit before sending",
  "Listen to any answer read aloud, in English or Urdu",
  "Hands-free live mode with captions; tap to interrupt",
  "Audio is never stored",
];

/** Services (public site). */
export default function ServicesPage() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="overflow-x-clip">
        <section className="relative overflow-hidden">
          <div aria-hidden="true" className="bg-grid absolute inset-0 mask-[radial-gradient(ellipse_70%_70%_at_50%_20%,black,transparent)]" />
          <div className="relative mx-auto flex max-w-300 flex-col gap-4.5 px-5 pt-22 pb-24 sm:px-8">
            <Eyebrow>Services</Eyebrow>
            <h1 className="m-0 max-w-215 font-serif text-[clamp(42px,5.6vw,74px)] leading-[1.02] font-normal tracking-[-0.04em] text-primary">
              One place for the questions you&apos;d <span className="italic">otherwise queue for.</span>
            </h1>
            <p className="m-0 max-w-155 text-base leading-[1.7] text-muted">
              Built for freshers and current students, and for the offices that keep the answers right.
            </p>
            <ServicesGrid />
          </div>
        </section>

        <section className="relative overflow-hidden bg-surface-dark text-on-dark">
          <div aria-hidden="true" className="bg-grid-dark absolute inset-0" />
          <div className="relative mx-auto flex max-w-300 flex-wrap items-center gap-14 px-5 py-24 sm:px-8">
            <div className="flex flex-[1_1_320px] justify-center">
              <div aria-hidden="true" className="relative flex size-75 items-center justify-center">
                {[20, 50, 80].map((inset, index) => (
                  <span
                    key={inset}
                    className={`ripple absolute rounded-(--radius-pill) border ${index === 1 ? "border-secondary" : "border-gold"}`}
                    style={{ inset, animationDelay: `${index * 0.8}s`, animationDuration: "3.6s" }}
                  />
                ))}
                <span className="flex size-27.5 items-center justify-center gap-1 rounded-(--radius-pill) border border-gold bg-surface-deep">
                  {[30, 44, 24, 38, 20].map((height, index) => (
                    <span
                      key={index}
                      className={`eq-bar w-1.25 rounded-[3px] ${index % 2 ? "bg-on-dark" : "bg-gold"}`}
                      style={{ height, animationDelay: `${-index * 0.2}s`, transformOrigin: "center" }}
                    />
                  ))}
                </span>
              </div>
            </div>
            <div className="flex flex-[1_1_460px] flex-col gap-4.5">
              <Eyebrow tone="dark">Voice</Eyebrow>
              <SectionTitle>Talk to it like you&apos;d talk to the front desk.</SectionTitle>
              <ul className="m-0 flex list-none flex-col gap-3.5 p-0 text-[15px] leading-[1.55] text-on-dark-muted">
                {VOICE.map((line) => (
                  <li key={line} className="flex gap-3">
                    <Check size={20} strokeWidth={2.2} aria-hidden="true" className="shrink-0 text-gold" />
                    {line}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className="mx-auto flex max-w-300 flex-wrap items-center justify-between gap-6 px-5 py-22 sm:px-8">
          <h2 className="m-0 max-w-160 font-serif text-[40px] leading-[1.08] font-normal tracking-[-0.03em] text-primary">
            Can&apos;t find it? Ask anyway. Gaps go to the right office.
          </h2>
          <div className="flex flex-wrap gap-2.5">
            <Link
              href="/chat"
              className="inline-flex min-h-13 items-center rounded-(--radius-md) bg-primary px-6.5 font-semibold text-on-primary no-underline hover:bg-primary-hover"
            >
              Open chat
            </Link>
            <Link
              href="/contact"
              className="inline-flex min-h-13 items-center rounded-(--radius-md) border border-border bg-surface-1 px-5.5 font-semibold text-primary no-underline"
            >
              Contact an office
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
