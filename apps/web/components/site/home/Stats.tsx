"use client";

import { useEffect, useRef, useState } from "react";

import { measured } from "@/lib/site";

const STATS = [
  { value: measured.correct, suffix: "%", label: `correct answers on the ${measured.items}-question test set` },
  { value: measured.fallback, suffix: "%", label: "honest “I don’t know” when no verified data exists" },
  { value: measured.invented, suffix: "", label: "invented fees, phone numbers or dates" },
  { value: 4, suffix: " roles", label: "checked on the server for every request" },
];

/** Evaluation numbers that count up once they scroll into view. */
export function Stats() {
  const ref = useRef<HTMLElement>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const node = ref.current;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (!node || reduce || typeof IntersectionObserver === "undefined") {
      setProgress(1);
      return;
    }
    let frame = 0;
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      const start = performance.now();
      const step = (now: number) => {
        const t = Math.min(1, (now - start) / 1400);
        setProgress(t);
        if (t < 1) frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    });
    observer.observe(node);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  const eased = 1 - Math.pow(1 - progress, 3);

  return (
    <section ref={ref} aria-label="Measured quality" className="border-y border-border bg-surface-1">
      <dl className="mx-auto m-0 grid max-w-300 grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-7 px-5 py-11 sm:px-8">
        {STATS.map((stat) => (
          <div key={stat.label} className="flex flex-col-reverse gap-2 border-s-2 border-gold ps-4.5">
            <dt className="text-sm leading-normal text-muted">{stat.label}</dt>
            <dd className="m-0 font-serif text-[52px] leading-none tracking-[-0.03em] text-primary">
              {Math.round(stat.value * eased)}
              {stat.suffix}
            </dd>
          </div>
        ))}
      </dl>
      <p className="sr-only">Measured on {measured.date}.</p>
    </section>
  );
}
