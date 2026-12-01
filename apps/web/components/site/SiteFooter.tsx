import Link from "next/link";

import { institution } from "@/lib/institution";

/** Site footer (public pages). */
export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-surface-2">
      <div className="mx-auto flex max-w-300 flex-wrap justify-between gap-x-18 gap-y-9 px-5 pt-14 pb-10 sm:px-8">
        <div className="flex max-w-90 flex-col gap-3">
          <span className="font-serif text-[26px] text-primary">Campus Pulse</span>
          <p className="m-0 text-[13px] leading-[1.7] text-muted">{institution.disclaimer}</p>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap gap-14 text-sm">
          <div className="flex flex-col gap-2.5">
            <span className="font-mono text-[10px] tracking-[0.2em] text-label">PRODUCT</span>
            <Link className="text-label no-underline hover:text-primary" href="/chat">
              Chat
            </Link>
            <Link className="text-label no-underline hover:text-primary" href="/services">
              Services
            </Link>
            <Link className="text-label no-underline hover:text-primary" href="/#faq">
              FAQ
            </Link>
          </div>
          <div className="flex flex-col gap-2.5">
            <span className="font-mono text-[10px] tracking-[0.2em] text-label">UNIVERSITY</span>
            <Link className="text-label no-underline hover:text-primary" href="/contact">
              Contact offices
            </Link>
            <Link className="text-label no-underline hover:text-primary" href="/signin">
              Staff portal
            </Link>
          </div>
        </nav>
      </div>
      <p className="mx-auto m-0 max-w-300 border-t border-border px-5 pt-4.5 pb-7 font-mono text-[10px] tracking-[0.14em] text-label uppercase sm:px-8">
        Final year project · {institution.name}
      </p>
    </footer>
  );
}
