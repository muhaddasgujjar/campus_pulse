import type { Metadata } from "next";

import { ContactPanel } from "@/components/site/ContactPanel";
import { Eyebrow } from "@/components/site/Eyebrow";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";

export const metadata: Metadata = { title: "Contact" };

/** Contact (public site): office contacts from the API and the missing-question form. */
export default function ContactPage() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="overflow-x-clip">
        <section className="relative overflow-hidden">
          <div aria-hidden="true" className="bg-grid absolute inset-0 mask-[radial-gradient(ellipse_70%_80%_at_30%_10%,black,transparent)]" />
          <div className="relative mx-auto flex max-w-300 flex-col gap-4 px-5 pt-20 pb-10 sm:px-8">
            <Eyebrow>Contact</Eyebrow>
            <h1 className="m-0 max-w-205 font-serif text-[clamp(42px,5.4vw,70px)] leading-[1.02] font-normal tracking-[-0.04em] text-primary">
              Talk to a person at <span className="italic">the right office.</span>
            </h1>
            <p className="m-0 max-w-160 text-base leading-[1.7] text-muted">
              For official decisions, call or email the office directly. These details come from
              the same verified records the assistant uses.
            </p>
          </div>
        </section>
        <ContactPanel />
      </main>
      <SiteFooter />
    </>
  );
}
