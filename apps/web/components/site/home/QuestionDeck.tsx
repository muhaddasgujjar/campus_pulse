"use client";

import { ArrowRight, ChevronLeft, ChevronRight, Info, Pause, Play, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { Eyebrow, SectionTitle } from "@/components/site/Eyebrow";
import { deckCards } from "@/lib/site";

const COUNT = deckCards.length;

/** Position of a card in the stack relative to the front card. */
function placement(offset: number): { transform: string; opacity: number; zIndex: number } {
  if (offset === 0) return { transform: "translate(0,0) rotate(0deg) scale(1)", opacity: 1, zIndex: 6 };
  if (offset === 1) return { transform: "translate(22px,18px) rotate(3deg) scale(.96)", opacity: 1, zIndex: 5 };
  if (offset === 2) return { transform: "translate(44px,36px) rotate(6deg) scale(.92)", opacity: 0.9, zIndex: 4 };
  if (offset === COUNT - 1)
    return { transform: "translate(-115%,-20px) rotate(-10deg) scale(.95)", opacity: 0, zIndex: 7 };
  return { transform: "translate(44px,36px) rotate(6deg) scale(.9)", opacity: 0, zIndex: 1 };
}

/**
 * "What students ask": a stacked deck. The front card flies off to the left and the next
 * one slides forward every 4.5 s (pausable, WCAG 2.2.2). Each card opens the chat with
 * its question; answers are never typed into the page (rule 1).
 */
export function QuestionDeck() {
  const [front, setFront] = useState(0);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    if (!playing || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => setFront((i) => (i + 1) % COUNT), 4500);
    return () => window.clearInterval(timer);
  }, [playing]);

  const go = (index: number) => setFront(((index % COUNT) + COUNT) % COUNT);

  return (
    <section aria-label="What students ask" className="bg-surface-2">
      <div className="mx-auto flex max-w-300 flex-wrap items-center gap-14 px-5 py-26 sm:px-8">
        <div className="flex min-w-0 flex-[1_1_380px] flex-col gap-4.5">
          <Eyebrow>What students ask</Eyebrow>
          <SectionTitle className="text-primary">Real questions. Official answers.</SectionTitle>
          <p className="m-0 max-w-115 text-[15px] leading-[1.7] text-muted">
            Tap a card to ask it. Every answer shows where it came from.
          </p>
          <div role="tablist" aria-label="Topics" className="mt-2.5 flex flex-col gap-0.5">
            {deckCards.map((card, index) => {
              const selected = index === front;
              return (
                <button
                  key={card.label}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => go(index)}
                  className={`flex min-h-11 items-center gap-3.5 px-1 text-start text-[15px] ${selected ? "font-bold text-primary" : "font-medium text-muted hover:text-primary"}`}
                >
                  <span
                    aria-hidden="true"
                    className="h-0.5 bg-gold transition-[width] duration-500 ease-(--ease-standard)"
                    style={{ width: selected ? 36 : 12 }}
                  />
                  {card.label}
                </button>
              );
            })}
          </div>
          <div className="mt-1.5 flex gap-2">
            <button
              type="button"
              onClick={() => setPlaying((value) => !value)}
              aria-label={playing ? "Pause the cards" : "Play the cards"}
              className="inline-flex size-11 items-center justify-center rounded-(--radius-md) border border-border bg-surface-1 text-primary"
            >
              {playing ? <Pause size={15} aria-hidden="true" /> : <Play size={15} aria-hidden="true" />}
            </button>
            <button
              type="button"
              onClick={() => go(front - 1)}
              aria-label="Previous question"
              className="inline-flex size-11 items-center justify-center rounded-(--radius-md) border border-border bg-surface-1 text-primary"
            >
              <ChevronLeft size={17} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => go(front + 1)}
              aria-label="Next question"
              className="inline-flex size-11 items-center justify-center rounded-(--radius-md) bg-primary text-on-primary hover:bg-primary-hover"
            >
              <ChevronRight size={17} aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="flex min-w-0 flex-[1_1_440px] justify-center pe-10 pt-5 pb-10">
          <div aria-live="polite" className="relative h-90 w-full max-w-115">
            {deckCards.map((card, index) => {
              const offset = (index - front + COUNT) % COUNT;
              const place = placement(offset);
              const isFront = offset === 0;
              return (
                <article
                  key={card.label}
                  aria-hidden={!isFront}
                  className="absolute inset-0 flex flex-col gap-4 rounded-(--radius-lg) border border-border bg-surface-1 p-7.5 shadow-(--shadow-card) transition-[transform,opacity] duration-750 ease-(--ease-swap)"
                  style={place}
                >
                  <div className="flex items-center justify-between">
                    <span className="rounded-(--radius-pill) bg-surface-tint px-3 py-1.25 font-mono text-[10px] tracking-[0.14em] text-accent uppercase">
                      {card.tag}
                    </span>
                    <span className="font-mono text-[11px] text-label">
                      0{index + 1} / 0{COUNT}
                    </span>
                  </div>
                  <p className="m-0 font-serif text-[30px] leading-[1.15] tracking-[-0.02em] text-primary">
                    &ldquo;{card.question}&rdquo;
                  </p>
                  <p className="m-0 flex flex-1 gap-2 text-[15px] leading-[1.7] text-muted">
                    {card.honest ? (
                      <Info size={18} strokeWidth={1.8} aria-hidden="true" className="mt-0.5 shrink-0 text-label" />
                    ) : (
                      <ShieldCheck size={18} strokeWidth={1.8} aria-hidden="true" className="mt-0.5 shrink-0 text-success" />
                    )}
                    {card.how}
                  </p>
                  <Link
                    href={`/chat?q=${encodeURIComponent(card.question)}`}
                    tabIndex={isFront ? 0 : -1}
                    className="inline-flex items-center gap-2 self-start border-t border-border pt-3.5 text-sm font-semibold text-primary no-underline"
                  >
                    Ask this question
                    <ArrowRight size={15} aria-hidden="true" />
                  </Link>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
