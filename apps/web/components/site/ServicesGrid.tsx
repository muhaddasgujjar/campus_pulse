"use client";

import {
  Banknote,
  CalendarDays,
  ChartColumn,
  ClipboardList,
  Clock,
  FileText,
  GraduationCap,
  Inbox,
  PenLine,
  Phone,
  ShieldCheck,
  Upload,
} from "lucide-react";
import { useState } from "react";

type Service = { icon: typeof Phone; meta: string; title: string; body: string; example: string };

const STUDENTS: Service[] = [
  { icon: GraduationCap, meta: "ADMISSION POLICY", title: "Admissions", body: "Eligibility, required subjects, entry tests and how to apply.", example: "Who can apply for CS?" },
  { icon: Banknote, meta: "FEE TABLE", title: "Fee structure", body: "Tuition per credit hour, admission fee and charges per program, always with the fiscal year.", example: "Fees for BSCS?" },
  { icon: CalendarDays, meta: "KEY DATES", title: "Deadlines", body: "Upcoming dates at a glance. Passed dates are clearly marked as passed.", example: "Last date to apply?" },
  { icon: Phone, meta: "OFFICE TABLE", title: "Offices and contacts", body: "Phone numbers, emails, hours and location for each office. Tap to call.", example: "Exam Office number?" },
  { icon: FileText, meta: "APPROVED DOCUMENTS", title: "Policies and handbook", body: "Answers from approved policy documents, with the document named as the source.", example: "Do I need maths?" },
  { icon: Clock, meta: "TIMETABLE TABLE", title: "Timetable and faculty", body: "Class times and faculty contacts, once departments share their verified data.", example: "My timetable on Tuesday?" },
];

const STAFF: Service[] = [
  { icon: PenLine, meta: "STAFF · OWN OFFICE", title: "Answer editor", body: "Write or update an answer and preview exactly how the assistant will cite it.", example: "Draft, then submit" },
  { icon: Upload, meta: "STAFF · OWN OFFICE", title: "Document upload", body: "Upload text PDFs and Word files. The text is previewed before it is submitted.", example: "PDF · DOCX" },
  { icon: ShieldCheck, meta: "ADMIN ONLY", title: "Approvals", body: "Every change waits for an admin, with a side-by-side diff. Approved content is live in seconds.", example: "Approve or reject" },
  { icon: Inbox, meta: "STAFF AND ADMIN", title: "Unanswered questions", body: "See what students asked that had no answer, and turn it into a new entry.", example: "Create entry" },
  { icon: ChartColumn, meta: "ADMIN ONLY", title: "Dashboard", body: "Questions per day, fallback rate, response time, thumbs-up rate and free-tier usage.", example: "KPIs and charts" },
  { icon: ClipboardList, meta: "ADMIN ONLY", title: "Audit log", body: "Every admin change recorded with who, what and when, and a before-and-after view.", example: "Diff drawer" },
];

const TABS = [
  { id: "students", label: "For students", items: STUDENTS },
  { id: "staff", label: "For staff and admins", items: STAFF },
] as const;

/** Services: a tab switch (gold underline slides between tabs) and the service cards. */
export function ServicesGrid() {
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("students");
  const current = TABS.find((t) => t.id === tab) ?? TABS[0];

  return (
    <>
      <div role="tablist" aria-label="Who is this for" className="mt-4 flex gap-8 border-b border-border">
        {TABS.map((t) => (
          <button
            key={t.id}
            id={`tab-${t.id}`}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            aria-controls="services-panel"
            onClick={() => setTab(t.id)}
            className={`relative -mb-px min-h-12 border-b-2 text-[15px] font-semibold transition-colors duration-300 ${tab === t.id ? "border-gold text-primary" : "border-transparent text-muted hover:text-primary"}`}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div
        id="services-panel"
        role="tabpanel"
        aria-labelledby={`tab-${tab}`}
        className="mt-10 grid grid-cols-[repeat(auto-fit,minmax(300px,1fr))] gap-4.5"
      >
        {current.items.map((service, index) => (
          <article
            key={`${tab}-${service.title}`}
            className="lift bubble-in flex flex-col gap-4 rounded-(--radius-lg) border border-border bg-surface-1 p-7"
            style={{ animationDelay: `${index * 70}ms` }}
          >
            <div className="flex items-start justify-between">
              <span className="lift-icon inline-flex size-12 items-center justify-center rounded-(--radius-md) bg-surface-tint text-primary">
                <service.icon size={22} strokeWidth={1.7} aria-hidden="true" />
              </span>
              <span className="font-mono text-[10px] tracking-[0.16em] text-label">{service.meta}</span>
            </div>
            <h2 className="m-0 font-serif text-[28px] leading-[1.1] font-normal tracking-[-0.02em] text-primary">
              {service.title}
            </h2>
            <p className="m-0 flex-1 text-sm leading-[1.7] text-muted">{service.body}</p>
            <span className="self-start rounded-(--radius-pill) border border-border bg-surface-2 px-3 py-1.5 font-mono text-[11px] text-primary">
              {service.example}
            </span>
          </article>
        ))}
      </div>
    </>
  );
}
