"use client";

import { ArrowUpRight, Check, Mail, MapPin, Phone } from "lucide-react";
import { type FormEvent, useEffect, useState } from "react";

import { formatDate } from "@/lib/chat/format";
import { publicConfig } from "@/lib/config";
import { fetchOffices, type MissingTopic, type OfficeInfo, sendMissingQuestion, telHref } from "@/lib/site-api";

const FIELD =
  "rounded-(--radius-sm) border border-border bg-bg px-3.5 text-text outline-none focus:border-primary focus:ring-3 focus:ring-primary/15";

function OfficeCard({ office, index }: { office: OfficeInfo; index: number }) {
  return (
    <article className="lift flex flex-col gap-4 rounded-(--radius-lg) border border-border bg-surface-1 p-7">
      <div className="flex flex-wrap justify-between gap-3">
        <span className="font-mono text-[10px] tracking-[0.2em] text-label">OFFICE 0{index + 1}</span>
        {office.hours && (
          <span className="rounded-(--radius-pill) bg-surface-tint px-2.5 py-1 font-mono text-[10px] tracking-[0.06em] text-accent">
            {office.hours}
          </span>
        )}
      </div>
      <h2 className="m-0 font-serif text-[32px] font-normal text-primary">{office.name}</h2>
      {office.phones.length > 0 && (
        <ul className="m-0 flex list-none flex-wrap gap-2 p-0" aria-label={`${office.name} phone numbers`}>
          {office.phones.map((phone) => (
            <li key={phone}>
              <a
                href={telHref(phone)}
                aria-label={`Call ${phone}`}
                className="call-link inline-flex min-h-10 items-center gap-2 rounded-(--radius-sm) border border-border bg-bg px-3.5 font-mono text-xs text-primary no-underline transition-colors hover:border-primary hover:bg-primary hover:text-on-primary"
              >
                <Phone size={14} strokeWidth={2} aria-hidden="true" />
                {phone}
              </a>
            </li>
          ))}
        </ul>
      )}
      {office.email && (
        <a href={`mailto:${office.email}`} className="inline-flex items-center gap-2 text-[15px] font-semibold text-primary">
          <Mail size={16} strokeWidth={2} aria-hidden="true" />
          {office.email}
        </a>
      )}
      {office.location && (
        <p className="m-0 flex items-start gap-2 text-sm text-muted">
          <MapPin size={16} strokeWidth={1.8} aria-hidden="true" className="mt-0.5 shrink-0 text-secondary" />
          {office.location}
        </p>
      )}
      <p className="m-0 border-t border-border pt-3.5 text-[13px] text-muted">
        {office.topics.length > 0 && <>Ask about {office.topics.slice(0, 5).join(", ")}. </>}
        {office.last_verified && <>Last verified {formatDate(office.last_verified)}.</>}
      </p>
    </article>
  );
}

function MissingForm({ apiUrl }: { apiUrl: string | undefined }) {
  const [topic, setTopic] = useState<MissingTopic>("admissions");
  const [question, setQuestion] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setState("sending");
    setError(null);
    const problem = await sendMissingQuestion(topic, question, apiUrl);
    if (problem) {
      setError(problem);
      setState("idle");
      return;
    }
    setState("sent");
  }

  return (
    <form
      onSubmit={submit}
      aria-labelledby="missing-title"
      className="flex min-w-0 flex-[1_1_360px] flex-col gap-4 self-start rounded-(--radius-lg) border border-border bg-surface-1 p-7.5 shadow-(--shadow-soft)"
    >
      <span className="font-mono text-[10px] tracking-[0.2em] text-label">MISSING ANSWER</span>
      <h2 id="missing-title" className="m-0 font-serif text-[32px] leading-[1.1] font-normal text-primary">
        Didn&apos;t find your answer?
      </h2>
      <p className="m-0 text-sm leading-[1.65] text-muted">
        Tell us what you were looking for. It goes to the staff who keep the answers up to date.
      </p>
      {state === "sent" ? (
        <div
          role="status"
          className="bubble-in flex items-center gap-2.5 rounded-(--radius-sm) border border-border-strong bg-surface-tint p-4 text-[15px] text-accent"
        >
          <Check size={18} strokeWidth={2.4} aria-hidden="true" />
          Thanks. Staff will see your question.
        </div>
      ) : (
        <>
          <label className="flex flex-col gap-2 text-[13px] font-semibold text-text">
            Topic
            <select
              value={topic}
              onChange={(event) => setTopic(event.target.value as MissingTopic)}
              className={`min-h-12 font-medium ${FIELD}`}
            >
              <option value="admissions">Admissions</option>
              <option value="fees">Fees</option>
              <option value="exams">Exams</option>
              <option value="other">Other</option>
            </select>
          </label>
          <label className="flex flex-col gap-2 text-[13px] font-semibold text-text">
            Your question
            <textarea
              rows={5}
              required
              minLength={3}
              maxLength={1000}
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              placeholder="For example: Is there a hostel for girls?"
              className={`resize-y py-3 font-medium ${FIELD}`}
            />
          </label>
          <p className="m-0 font-mono text-[11px] text-label">
            Don&apos;t include your CNIC, roll number or phone number.
          </p>
          {error && (
            <p role="alert" className="shake m-0 rounded-(--radius-sm) border border-danger-border bg-danger-tint px-3.5 py-3 text-[13px] text-danger">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={state === "sending" || question.trim().length < 3}
            className="min-h-12.5 rounded-(--radius-md) bg-primary font-semibold text-on-primary transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
          >
            {state === "sending" ? "Sending…" : "Send question"}
          </button>
        </>
      )}
    </form>
  );
}

/** Contact page body: offices from GET /api/offices, the campus card and the form. */
export function ContactPanel({ apiUrl = publicConfig.apiUrl }: { apiUrl?: string }) {
  const [offices, setOffices] = useState<OfficeInfo[] | null | undefined>(undefined);

  useEffect(() => {
    void fetchOffices(apiUrl).then(setOffices);
  }, [apiUrl]);

  const campus = offices?.find((office) => office.location)?.location ?? null;

  return (
    <section className="mx-auto flex max-w-300 flex-wrap gap-5 px-5 pt-4 pb-24 sm:px-8">
      <div className="grid min-w-0 flex-[999_1_560px] grid-cols-[repeat(auto-fit,minmax(280px,1fr))] content-start gap-4.5">
        {offices === undefined &&
          [0, 1].map((key) => (
            <div key={key} aria-hidden="true" className="h-64 animate-pulse rounded-(--radius-lg) border border-border bg-surface-1" />
          ))}
        {offices === null && (
          <p role="alert" className="col-span-full m-0 rounded-(--radius-md) border border-border bg-surface-1 p-5 text-sm text-muted">
            Office contacts can&apos;t be loaded right now. Please try again in a minute.
          </p>
        )}
        {offices?.map((office, index) => <OfficeCard key={office.id} office={office} index={index} />)}
        {campus && (
          <article className="relative col-span-full flex flex-wrap items-center gap-7 overflow-hidden rounded-(--radius-lg) bg-surface-dark p-8 text-on-dark">
            <div aria-hidden="true" className="bg-grid-dark absolute inset-0" />
            <div aria-hidden="true" className="relative flex size-21 shrink-0 items-center justify-center">
              {[0, 0.8, 1.6].map((delay) => (
                <span
                  key={delay}
                  className="ripple absolute inset-5.5 rounded-(--radius-pill) border-[1.5px] border-gold"
                  style={{ animationDelay: `${delay}s` }}
                />
              ))}
              <MapPin size={30} className="relative fill-gold text-surface-dark" />
            </div>
            <div className="relative flex flex-[1_1_260px] flex-col gap-1.5">
              <span className="font-mono text-[10px] tracking-[0.2em] text-gold">CAMPUS</span>
              <span className="font-serif text-[30px]">{campus}</span>
            </div>
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(campus)}`}
              target="_blank"
              rel="noreferrer"
              className="relative inline-flex min-h-12 items-center gap-2 rounded-(--radius-md) bg-gold px-5 text-sm font-bold text-on-gold no-underline hover:bg-gold-hover"
            >
              Open in Maps
              <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          </article>
        )}
      </div>
      <MissingForm apiUrl={apiUrl} />
    </section>
  );
}
