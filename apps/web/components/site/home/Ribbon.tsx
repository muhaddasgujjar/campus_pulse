"use client";

import { useEffect, useState } from "react";

import { campusUnits } from "@/lib/institution";

/** Faculties and offices; the gold highlight moves from one to the next. */
export function Ribbon() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => setActive((i) => (i + 1) % campusUnits.length), 1600);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <section aria-label="Covers every faculty and office" className="border-b border-border bg-surface-1">
      <div className="mx-auto flex max-w-300 flex-col items-center gap-4.5 px-5 py-10 sm:px-8">
        <p className="m-0 font-mono text-[10px] tracking-[0.22em] text-label uppercase">
          Across every faculty and office
        </p>
        <ul className="m-0 flex list-none flex-wrap justify-center gap-x-9 gap-y-2.5 p-0">
          {campusUnits.map((name, index) => (
            <li
              key={name}
              className={`flex items-center gap-2.5 font-serif text-[22px] transition-colors duration-500 ${index === active ? "text-primary" : "text-label"}`}
            >
              <span
                aria-hidden="true"
                className={`size-1.5 rotate-45 transition-colors duration-500 ${index === active ? "bg-gold" : "bg-border-strong"}`}
              />
              {name}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
