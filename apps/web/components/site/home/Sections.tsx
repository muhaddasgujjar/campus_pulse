import {
  ArrowUpRight,
  Banknote,
  CalendarDays,
  Database,
  FileText,
  Languages,
  MessageCircle,
  Mic,
  ScrollText,
  ShieldCheck,
} from "lucide-react";
import Link from "next/link";

import { BrandMark } from "@/components/brand/BrandMark";
import { Eyebrow, SectionTitle } from "@/components/site/Eyebrow";
import { Reveal } from "@/components/site/Reveal";

const STEPS = [
  { icon: MessageCircle, title: "You ask", body: "Text, a voice note, or hands-free live mode." },
  { icon: Database, title: "We look it up", body: "Fee, office and date tables, or approved policy documents." },
  { icon: ShieldCheck, title: "We check it", body: "Numbers not in the source are blocked. Dates are compared with today." },
  { icon: FileText, title: "You see the proof", body: "Which office verified it, and when. No data? The office's contact instead." },
];

/** "No source, no answer": four steps joined by a dashed line a gold dot travels along. */
export function HowItWorks() {
  return (
    <section id="how" className="scroll-mt-20 border-t border-border">
      <div className="mx-auto flex max-w-300 flex-col gap-14 px-5 py-26 sm:px-8">
        <Reveal className="flex max-w-175 flex-col gap-3.5">
          <Eyebrow>How every answer is checked</Eyebrow>
          <SectionTitle className="text-primary">No source, no answer.</SectionTitle>
          <p className="m-0 text-[15px] leading-[1.7] text-muted">
            Exact data comes from official tables. Policies come from documents a staff member
            approved. Anything that can&apos;t be backed up goes to the right office.
          </p>
        </Reveal>
        <div className="relative">
          <div
            aria-hidden="true"
            className="absolute inset-x-[12%] top-7.5 hidden h-0.5 bg-[repeating-linear-gradient(to_right,var(--border-strong)_0_8px,transparent_8px_14px)] lg:block"
          >
            <span className="travel-dot absolute -top-1.25 -ms-1.5 size-3 rounded-(--radius-pill) bg-gold shadow-(--glow)" />
          </div>
          <ol className="relative m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-6 p-0">
            {STEPS.map((step, index) => (
              <Reveal as="li" key={step.title} delay={index * 100} className="flex flex-col items-center gap-3.5 text-center">
                <span
                  className="node-glow inline-flex size-15 items-center justify-center rounded-(--radius-pill) border-2 border-border bg-surface-1"
                  style={{ animationDelay: `${index * 1.5}s` }}
                >
                  <step.icon size={24} strokeWidth={1.6} aria-hidden="true" className="text-primary" />
                </span>
                <span className="font-mono text-[10px] tracking-[0.2em] text-label">STEP 0{index + 1}</span>
                <h3 className="m-0 font-serif text-[26px] font-normal text-primary">{step.title}</h3>
                <p className="m-0 max-w-60 text-sm leading-[1.65] text-muted">{step.body}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

function BentoCard({
  icon: Icon,
  title,
  body,
  children,
  wide = false,
  meta,
}: {
  icon: typeof Mic;
  title: string;
  body: string;
  children: React.ReactNode;
  wide?: boolean;
  meta?: string;
}) {
  return (
    <article
      className={`lift flex min-w-0 flex-col gap-5 rounded-(--radius-lg) border border-border bg-surface-1 p-7 ${wide ? "md:col-span-2" : ""}`}
    >
      <div className="flex items-start justify-between gap-3">
        <span className="lift-icon inline-flex size-11 items-center justify-center rounded-(--radius-md) bg-surface-tint text-primary">
          <Icon size={20} strokeWidth={1.7} aria-hidden="true" />
        </span>
        {meta && <span className="font-mono text-[10px] tracking-[0.16em] text-label">{meta}</span>}
      </div>
      <div aria-hidden="true">{children}</div>
      <div>
        <h3 className="m-0 font-serif text-[26px] font-normal text-primary">{title}</h3>
        <p className="m-0 mt-1.5 text-sm leading-[1.65] text-muted">{body}</p>
      </div>
    </article>
  );
}

/** Services bento grid; each card has a small animated picture of what it does. */
export function ServicesBento() {
  return (
    <section className="border-t border-border bg-surface-2">
      <div className="mx-auto flex max-w-300 flex-col gap-12 px-5 py-26 sm:px-8">
        <Reveal className="flex flex-wrap items-end justify-between gap-5">
          <div className="flex max-w-170 flex-col gap-3.5">
            <Eyebrow>Services</Eyebrow>
            <SectionTitle className="text-primary">Everything the front desk knows.</SectionTitle>
          </div>
          <Link href="/services" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary no-underline">
            All services
            <ArrowUpRight size={15} aria-hidden="true" />
          </Link>
        </Reveal>
        <div className="grid grid-cols-1 gap-4.5 md:grid-cols-3">
          <BentoCard
            wide
            icon={Banknote}
            meta="FEE TABLE"
            title="Fees, exactly as published"
            body="Read straight from the fee table, always with the fiscal year. Never estimated."
          >
            <div className="overflow-hidden rounded-(--radius-md) border border-border text-[13px]">
              <div className="grid grid-cols-[2fr_1fr_1fr] bg-bg px-3.5 py-2.5 font-mono text-[10px] tracking-widest text-label">
                <span>PROGRAM</span>
                <span>PER CR. HOUR</span>
                <span>ADMISSION</span>
              </div>
              {[0, 1].map((row) => (
                <div
                  key={row}
                  className={`relative grid grid-cols-[2fr_1fr_1fr] items-center gap-3 overflow-hidden border-t border-border px-3.5 py-3.5 ${row === 0 ? "bg-warning-tint" : ""}`}
                >
                  {row === 0 && (
                    <span className="sheen absolute inset-y-0 w-2/5 bg-linear-to-r from-transparent via-gold/30 to-transparent" />
                  )}
                  <span className="h-2 w-3/4 rounded-(--radius-pill) bg-primary/70" />
                  <span className="h-2 w-1/2 rounded-(--radius-pill) bg-secondary/60" />
                  <span className="h-2 w-1/2 rounded-(--radius-pill) bg-secondary/60" />
                </div>
              ))}
            </div>
          </BentoCard>

          <BentoCard icon={CalendarDays} title="Deadlines that know today" body="Passed dates are clearly marked as passed.">
            <div className="relative h-14">
              <span className="absolute inset-x-0 top-6.5 h-0.5 bg-border" />
              <span className="absolute top-5 left-[14%] flex flex-col items-center gap-1.5">
                <span className="size-3 rounded-(--radius-pill) bg-border-strong" />
                <span className="font-mono text-[10px] text-muted line-through">PASSED</span>
              </span>
              <span className="absolute top-5 left-[70%] flex flex-col items-center gap-1.5">
                <span className="relative size-3">
                  <span className="ping absolute inset-0 rounded-(--radius-pill) bg-gold" />
                  <span className="absolute inset-0 rounded-(--radius-pill) bg-gold" />
                </span>
                <span className="font-mono text-[10px] text-primary">TODAY</span>
              </span>
            </div>
          </BentoCard>

          <BentoCard icon={Mic} title="Voice, both ways" body="Voice notes, read-aloud answers and a hands-free live mode.">
            <div className="flex h-14 items-end gap-1.25">
              {[34, 50, 26, 44, 54, 30, 46, 22].map((height, index) => (
                <span
                  key={index}
                  className={`eq-bar w-1.5 rounded-[3px] ${index === 4 ? "bg-gold" : index % 3 === 2 ? "bg-secondary" : "bg-primary"}`}
                  style={{ height, animationDelay: `${-index * 0.17}s` }}
                />
              ))}
            </div>
          </BentoCard>

          <BentoCard icon={ScrollText} title="Policies, cited" body="Answers from approved documents, with the document named.">
            <div className="fan relative flex h-14 justify-center">
              <span className="fan-a absolute h-13 w-10 rounded-(--radius-sm) border border-border-strong bg-surface-tint" />
              <span className="fan-b absolute h-13 w-10 rounded-(--radius-sm) border border-border-strong bg-surface-2" />
              <span className="absolute flex h-13 w-10 flex-col gap-1 rounded-(--radius-sm) border border-primary bg-surface-1 px-1.75 py-2.5">
                <span className="h-0.75 rounded-sm bg-primary" />
                <span className="h-0.75 rounded-sm bg-border-strong" />
                <span className="h-0.75 w-3/4 rounded-sm bg-border-strong" />
              </span>
            </div>
          </BentoCard>

          <BentoCard icon={Languages} title="Urdu and Roman Urdu" body="Ask the way you'd ask a friend on campus.">
            <p dir="rtl" lang="ur" className="m-0 flex h-14 items-center justify-end text-lg text-primary">
              داخلے کی آخری تاریخ کیا ہے؟
            </p>
          </BentoCard>
        </div>
      </div>
    </section>
  );
}

const ROLES = [
  { name: "Guest", body: "Chat, voice and deadlines. No account, no email." },
  { name: "Student", body: "A saved profile, deadlines for your program, private chat history, delete any time." },
  { name: "Staff", body: "Edit answers and upload PDF or Word files for their own office or department." },
  { name: "Admin", body: "Approves every change before students see it, manages users, reads the audit log." },
];

/** Roles band (RBAC, AUTH-1 to AUTH-3) on dark green. */
export function Roles() {
  return (
    <section id="roles" className="relative scroll-mt-20 overflow-hidden bg-surface-dark text-on-dark">
      <div aria-hidden="true" className="bg-grid-dark mask-fade absolute inset-0" />
      <div className="relative mx-auto flex max-w-300 flex-col gap-12 px-5 py-26 sm:px-8">
        <Reveal className="flex flex-col items-center gap-3.5 text-center">
          <Eyebrow tone="dark">Roles and access</Eyebrow>
          <SectionTitle className="max-w-190">Students ask. Offices keep it right.</SectionTitle>
          <p className="m-0 max-w-140 text-[15px] leading-[1.7] text-on-dark-muted">
            Each role is checked on the server for every request, not just hidden on screen.
          </p>
        </Reveal>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(250px,1fr))] gap-4.5">
          {ROLES.map((role, index) => {
            const admin = role.name === "Admin";
            return (
              <Reveal
                as="article"
                key={role.name}
                delay={index * 90}
                className={`lift-dark relative flex flex-col gap-3 rounded-(--radius-lg) border p-7 ${admin ? "border-gold bg-surface-dark-2 shadow-(--glow)" : "border-border-dark bg-surface-dark-2"}`}
              >
                {admin && (
                  <span className="absolute -top-3 left-7 rounded-(--radius-pill) bg-gold px-3 py-1 font-mono text-[10px] tracking-[0.14em] text-on-gold">
                    FINAL SAY
                  </span>
                )}
                <span className="font-mono text-[10px] tracking-[0.2em] text-on-dark-muted">ROLE 0{index + 1}</span>
                <h3 className="m-0 font-serif text-[30px] font-normal">{role.name}</h3>
                <p className="m-0 text-sm leading-[1.65] text-on-dark-muted">{role.body}</p>
              </Reveal>
            );
          })}
        </div>
        <div className="flex justify-center">
          <Link
            href="/signin?role=staff"
            className="inline-flex min-h-12 items-center gap-2 rounded-(--radius-md) bg-gold px-6 text-sm font-bold text-on-gold no-underline transition-colors hover:bg-gold-hover"
          >
            Staff sign in
            <ArrowUpRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}

/** Closing call to action with a slowly rotating seal. */
export function ClosingCta() {
  return (
    <section className="relative overflow-hidden bg-surface-deep text-on-dark">
      <div aria-hidden="true" className="bg-grid-dark absolute inset-0" />
      <div className="relative mx-auto flex max-w-225 flex-col items-center gap-6.5 px-5 py-26 text-center sm:px-8">
        <div aria-hidden="true" className="relative size-37">
          <svg viewBox="0 0 160 160" className="orbit-slow absolute inset-0 size-full text-gold">
            <defs>
              <path id="cta-seal" d="M80,80 m-62,0 a62,62 0 1,1 124,0 a62,62 0 1,1 -124,0" />
            </defs>
            <text className="font-mono" fontSize="10.5" letterSpacing="3.2" fill="currentColor">
              <textPath href="#cta-seal">CAMPUS PULSE AI · VERIFIED ANSWERS · LGU ·</textPath>
            </text>
          </svg>
          <span className="absolute inset-8.5 flex items-center justify-center">
            <BrandMark size={80} className="border border-gold" />
          </span>
        </div>
        <h2 className="m-0 font-serif text-[clamp(40px,5vw,64px)] leading-[1.02] font-normal tracking-[-0.04em]">
          Hi, I&apos;m Campus Pulse.
          <br />
          <span className="text-gold italic">Ask me anything about LGU.</span>
        </h2>
        <div className="flex flex-wrap justify-center gap-2.5">
          <Link
            href="/chat"
            className="inline-flex min-h-13 items-center rounded-(--radius-md) bg-gold px-7 font-bold text-on-gold no-underline transition-colors hover:bg-gold-hover"
          >
            Start a chat
          </Link>
          <Link
            href="/contact"
            className="inline-flex min-h-13 items-center rounded-(--radius-md) border border-border-dark px-6 font-semibold text-on-dark no-underline hover:border-gold"
          >
            Contact an office
          </Link>
        </div>
      </div>
    </section>
  );
}
