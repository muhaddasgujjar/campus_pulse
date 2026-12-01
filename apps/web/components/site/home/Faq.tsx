"use client";

import { Plus } from "lucide-react";
import { useId, useState } from "react";

import { Eyebrow, SectionTitle } from "@/components/site/Eyebrow";
import { faqItems } from "@/lib/site";

/** FAQ accordion: one open at a time; the plus turns into a cross. */
export function Faq() {
  const [open, setOpen] = useState(0);
  const base = useId();

  return (
    <section id="faq" aria-labelledby={`${base}-title`} className="scroll-mt-20">
      <div className="mx-auto max-w-195 px-5 py-26 sm:px-8">
        <div className="flex flex-col items-center gap-3.5 text-center">
          <Eyebrow>FAQ</Eyebrow>
          <SectionTitle id={`${base}-title`} className="text-primary">
            Questions about the questions
          </SectionTitle>
        </div>
        <div className="mt-11 border-t border-border">
          {faqItems.map((item, index) => {
            const expanded = open === index;
            const panel = `${base}-panel-${index}`;
            return (
              <div key={item.q} className="border-b border-border">
                <h3 className="m-0">
                  <button
                    type="button"
                    aria-expanded={expanded}
                    aria-controls={panel}
                    onClick={() => setOpen(expanded ? -1 : index)}
                    className="flex min-h-16 w-full items-center justify-between gap-4 py-4.5 text-start font-serif text-[21px] tracking-[-0.01em] text-primary"
                  >
                    {item.q}
                    <span
                      aria-hidden="true"
                      className={`inline-flex size-8 shrink-0 items-center justify-center rounded-(--radius-pill) border border-border transition-[transform,background-color,color] duration-350 ease-(--ease-standard) ${expanded ? "rotate-45 bg-primary text-on-primary" : "text-primary"}`}
                    >
                      <Plus size={14} strokeWidth={2} />
                    </span>
                  </button>
                </h3>
                <div id={panel} hidden={!expanded}>
                  <p className="bubble-in m-0 pe-12 pb-5.5 text-[15px] leading-[1.75] text-muted">{item.a}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
