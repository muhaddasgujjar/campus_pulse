"use client";

import { ArrowRight, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { type FormEvent, useEffect, useState } from "react";

import { fetchConfig } from "@/lib/chat/api";
import { defaultQuestions, heroWords } from "@/lib/site";

function reducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
}

/** The rolling word in the headline: the next word slides up every 2.4 s, a gold line draws under it. */
function RollingWord() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (reducedMotion()) return;
    const timer = window.setInterval(() => setIndex((i) => (i + 1) % heroWords.length), 2400);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <span className="relative inline-block h-[1.04em] overflow-hidden align-bottom">
      <span
        className="flex flex-col transition-transform duration-600 ease-(--ease-swap)"
        style={{ transform: `translateY(-${index * 1.04}em)` }}
      >
        {heroWords.map((word) => (
          <span key={word} className="h-[1.04em] whitespace-nowrap italic">
            {word}
          </span>
        ))}
      </span>
      <span className="underline-draw absolute inset-x-0 bottom-[0.06em] h-1 rounded-(--radius-pill) bg-gold" />
    </span>
  );
}

/** Home hero: headline, ask box (opens the chat with the question) and suggestions. */
export function Hero() {
  const router = useRouter();
  const [question, setQuestion] = useState("");
  const [suggestions, setSuggestions] = useState<string[]>([...defaultQuestions]);

  useEffect(() => {
    void fetchConfig().then((config) => {
      if (config?.starter_questions?.length) setSuggestions(config.starter_questions.slice(0, 3));
    });
  }, []);

  const ask = (text: string) => {
    const trimmed = text.trim();
    router.push(trimmed ? `/chat?q=${encodeURIComponent(trimmed)}` : "/chat");
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    ask(question);
  };

  return (
    <section id="ask" aria-labelledby="hero-title" className="relative overflow-hidden">
      <div aria-hidden="true" className="bg-grid mask-fade absolute inset-0" />
      <div aria-hidden="true" className="pointer-events-none absolute top-[52%] left-1/2 size-275 -translate-1/2">
        <div className="orbit-slow absolute inset-0 rounded-(--radius-pill) border border-dashed border-border-strong">
          <span className="absolute -top-1.25 left-1/2 size-2.5 -translate-x-1/2 rounded-(--radius-pill) bg-gold shadow-(--glow)" />
        </div>
        <div className="orbit-rev absolute inset-42 rounded-(--radius-pill) border border-border">
          <span className="absolute top-1/2 -left-1 size-2 -translate-y-1/2 rounded-(--radius-pill) bg-secondary" />
        </div>
      </div>

      <div className="relative mx-auto flex max-w-300 flex-col items-center px-5 pt-24 pb-26 text-center sm:px-8">
        <p className="m-0 inline-flex items-center gap-2.5 font-mono text-[11px] tracking-[0.22em] text-label uppercase">
          <span aria-hidden="true" className="size-1.5 rotate-45 bg-gold" />
          Lahore Garrison University · Student assistant
        </p>
        <h1
          id="hero-title"
          className="m-0 mt-5.5 max-w-235 font-serif text-[clamp(44px,6.4vw,84px)] leading-[1.02] font-normal tracking-[-0.04em] text-primary"
        >
          <span className="sr-only">Your campus questions, answered with proof.</span>
          <span aria-hidden="true">
            Your <RollingWord /> questions,
            <br />
            answered with proof.
          </span>
        </h1>
        <p className="m-0 mt-6 max-w-155 text-[17px] leading-[1.7] text-muted">
          Admissions, fees, deadlines, offices and policies, straight from records approved by
          university offices. Type or speak, in English or Urdu.
        </p>

        <form onSubmit={submit} className="mt-9 flex w-full max-w-165 flex-wrap gap-2 text-start">
          <label className="relative flex min-w-0 flex-[1_1_320px]">
            <span className="sr-only">Ask a question</span>
            <Search
              size={16}
              strokeWidth={2}
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-secondary"
            />
            <input
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              maxLength={1000}
              placeholder="Ask about fees, eligibility, deadlines…"
              className="min-h-13 w-full rounded-(--radius-md) border border-border bg-surface-1 ps-11 pe-4 text-[15px] text-text outline-none placeholder:text-muted focus:border-primary focus:ring-3 focus:ring-primary/15"
            />
          </label>
          <button
            type="submit"
            className="inline-flex min-h-13 items-center gap-2 rounded-(--radius-md) bg-primary px-5.5 text-[15px] font-semibold text-on-primary transition-colors hover:bg-primary-hover"
          >
            Ask Campus Pulse
            <ArrowRight size={15} strokeWidth={2} aria-hidden="true" />
          </button>
        </form>
        <ul aria-label="Try a question" className="m-0 mt-3 flex w-full max-w-165 list-none flex-wrap gap-2 p-0">
          {suggestions.map((text) => (
            <li key={text}>
              <button
                type="button"
                onClick={() => ask(text)}
                className="min-h-9 rounded-(--radius-pill) border border-border bg-surface-2 px-3.5 font-mono text-[11px] text-label transition-colors hover:border-gold hover:bg-surface-1"
              >
                {text}
              </button>
            </li>
          ))}
        </ul>
        <p className="m-0 mt-5 font-mono text-[11px] text-label">
          No sign-up needed · English, اردو and Roman Urdu · audio never stored
        </p>
      </div>
    </section>
  );
}
