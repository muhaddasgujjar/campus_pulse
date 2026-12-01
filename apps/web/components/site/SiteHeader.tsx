"use client";

import { ArrowUpRight, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

import { BrandMark } from "@/components/brand/BrandMark";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/services", label: "Services" },
  { href: "/#how", label: "How it works" },
  { href: "/#faq", label: "FAQ" },
  { href: "/contact", label: "Contact" },
];

/** Sticky site header with a phone menu (public pages). */
export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-bg/90 backdrop-blur-md">
      <div className="mx-auto flex min-h-17 max-w-300 items-center gap-6 px-5 sm:px-8">
        <Link href="/" className="flex items-center gap-2.5 text-primary no-underline" aria-label="Campus Pulse, home">
          <BrandMark size={36} shape="square" />
          <span className="font-serif text-[23px] tracking-[-0.02em]">Campus Pulse</span>
        </Link>

        <nav aria-label="Primary" className="hidden flex-1 items-center gap-7 text-sm font-medium md:flex">
          {LINKS.map((link) => {
            const current = link.href === pathname;
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={current ? "page" : undefined}
                className={`no-underline transition-colors ${current ? "font-semibold text-primary" : "text-label hover:text-primary"}`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="ms-auto hidden items-center gap-2 md:flex">
          <Link
            href="/signin"
            className="inline-flex min-h-11 items-center rounded-(--radius-sm) px-4 text-sm font-semibold text-primary no-underline hover:bg-surface-tint"
          >
            Sign in
          </Link>
          <Link
            href="/chat"
            className="inline-flex min-h-11 items-center gap-2 rounded-(--radius-sm) bg-primary px-4.5 text-sm font-semibold text-on-primary no-underline transition-colors hover:bg-primary-hover"
          >
            Open chat
            <ArrowUpRight size={15} strokeWidth={2} aria-hidden="true" />
          </Link>
        </div>

        <button
          type="button"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
          className="ms-auto inline-flex size-11 items-center justify-center rounded-(--radius-sm) text-primary hover:bg-surface-tint md:hidden"
        >
          {open ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
        </button>
      </div>

      {open && (
        <nav aria-label="Primary mobile" className="sheet-rise border-t border-border bg-bg px-5 pt-2 pb-5 md:hidden">
          <ul className="m-0 flex list-none flex-col p-0">
            {LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="flex min-h-11 items-center rounded-(--radius-sm) px-3 text-[15px] font-medium text-primary no-underline hover:bg-surface-tint"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-3 grid grid-cols-2 gap-2 border-t border-border pt-4">
            <Link
              href="/signin"
              className="inline-flex min-h-11 items-center justify-center rounded-(--radius-sm) border border-border font-semibold text-primary no-underline"
            >
              Sign in
            </Link>
            <Link
              href="/chat"
              className="inline-flex min-h-11 items-center justify-center rounded-(--radius-sm) bg-primary font-semibold text-on-primary no-underline"
            >
              Open chat
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
