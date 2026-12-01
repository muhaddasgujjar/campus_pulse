"use client";

import {
  ArrowUpRight,
  CircleAlert,
  FileText,
  Headphones,
  Home,
  LayoutGrid,
  Phone,
  SquarePen,
  UserRound,
  WifiOff,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";

import { BrandMark } from "@/components/brand/BrandMark";
import { Composer, type VoiceOptions } from "@/components/chat/Composer";
import { DeadlinesCard } from "@/components/chat/DeadlinesCard";
import { ProfileSheet } from "@/components/chat/ProfileSheet";
import { BotMessage, UserBubble } from "@/components/chat/Messages";
import { LiveOverlay } from "@/components/live/LiveOverlay";
import { accountApi } from "@/lib/account";
import { getAccessToken } from "@/lib/auth";
import { fetchConfig, type PublicConfig } from "@/lib/chat/api";
import { formatDate } from "@/lib/chat/format";
import type { Connection } from "@/lib/chat/state";
import { type UseChatOptions, useChat } from "@/lib/chat/useChat";
import { institution } from "@/lib/institution";
import type { LiveDeps } from "@/lib/voice/live";
import { canSpeak, recognitionCtor } from "@/lib/voice/support";

const noSubscribe = () => () => undefined;
const WIDE = "(min-width: 1280px)";
const subscribeWide = (callback: () => void) => {
  const query = window.matchMedia?.(WIDE);
  query?.addEventListener("change", callback);
  return () => query?.removeEventListener("change", callback);
};
const isWide = () => window.matchMedia?.(WIDE).matches ?? false;
const liveSupported = () => recognitionCtor() !== null && canSpeak();

const CONNECTION_LABEL: Record<Connection, string> = {
  connecting: "Connecting…",
  waking: "Waking up…",
  online: "Online",
  reconnecting: "Reconnecting…",
  offline: "Offline",
};

const DOT: Record<Connection, string> = {
  connecting: "bg-warning",
  waking: "bg-warning",
  online: "bg-success",
  reconnecting: "bg-warning",
  offline: "bg-danger",
};

function Chips({
  items,
  onPick,
  label,
  wrap = false,
}: {
  items: string[];
  onPick: (q: string) => void;
  label: string;
  wrap?: boolean;
}) {
  if (items.length === 0) return null;
  return (
    <ul
      aria-label={label}
      className={`flex gap-2 ${wrap ? "flex-wrap justify-center" : "overflow-x-auto pb-1"}`}
    >
      {items.map((question) => (
        <li key={question} className="shrink-0">
          <button
            type="button"
            onClick={() => onPick(question)}
            className="min-h-11 rounded-(--radius-pill) border border-border bg-surface-2 px-4 text-sm font-medium text-primary transition-[transform,border-color,background-color] duration-200 hover:-translate-y-0.5 hover:border-gold hover:bg-surface-1"
          >
            {question}
          </button>
        </li>
      ))}
    </ul>
  );
}

function Banner({ tone, children }: { tone: "warning" | "danger"; children: React.ReactNode }) {
  return (
    <div
      role="status"
      className={`relative z-20 flex items-center gap-2 border-b px-4 py-2 text-sm ${tone === "danger" ? "border-danger-border bg-danger-tint text-danger" : "border-warning-border bg-warning-tint text-warning"}`}
    >
      {children}
    </div>
  );
}

const RAIL_LINKS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/services", label: "Services", icon: LayoutGrid },
  { href: "/contact", label: "Contact an office", icon: Phone },
];

/** Desktop side rail (lg and up): brand, the current chat, site links, staff sign in. */
function SideRail({ questions }: { questions: number }) {
  return (
    <nav
      aria-label="Campus Pulse"
      className="relative hidden w-70 shrink-0 flex-col overflow-hidden bg-surface-dark text-on-dark lg:flex"
    >
      <div aria-hidden="true" className="bg-grid-dark absolute inset-0 opacity-60" />
      <Link href="/" className="relative flex items-center gap-2.5 border-b border-border-dark p-5 text-on-dark no-underline">
        <BrandMark size={36} shape="square" className="border border-gold" />
        <span className="flex flex-col leading-tight">
          <span className="font-serif text-[21px]">Campus Pulse</span>
          <span className="font-mono text-[9px] tracking-[0.16em] text-on-dark-muted uppercase">{institution.name}</span>
        </span>
      </Link>
      <span className="relative px-5 pt-5 pb-2 font-mono text-[9px] tracking-[0.2em] text-on-dark-muted">THIS CHAT</span>
      <p className="relative mx-2.5 my-0 rounded-(--radius-sm) border-s-2 border-gold bg-surface-dark-2 px-3 py-2.5 text-sm font-semibold">
        {questions === 0 ? "New conversation" : `${questions} ${questions === 1 ? "question" : "questions"} so far`}
      </p>
      <span className="relative px-5 pt-6 pb-2 font-mono text-[9px] tracking-[0.2em] text-on-dark-muted">EXPLORE</span>
      <ul className="relative m-0 flex list-none flex-col gap-0.5 px-2.5">
        {RAIL_LINKS.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              className="flex min-h-11 items-center gap-3 rounded-(--radius-sm) px-3 text-sm text-on-dark no-underline transition-colors hover:bg-surface-dark-2"
            >
              <link.icon size={16} strokeWidth={1.75} aria-hidden="true" className="text-gold" />
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
      <div className="relative mt-auto border-t border-border-dark p-4">
        <Link
          href="/signin?role=staff"
          className="flex min-h-11 items-center justify-between rounded-(--radius-sm) px-3 text-sm text-on-dark-muted no-underline hover:bg-surface-dark-2 hover:text-on-dark"
        >
          Staff sign in
          <ArrowUpRight size={14} aria-hidden="true" />
        </Link>
      </div>
    </nav>
  );
}

type SourceLine = { title: string; office: string | null; last_verified: string | null };

/** Wide screens: where the latest answer came from (read-only; the chips open the source sheet). */
function SourceDetails({ sources }: { sources: SourceLine[] }) {
  if (sources.length === 0) return null;
  return (
    <section
      aria-labelledby="source-details-title"
      className="bubble-in flex flex-col gap-3 rounded-(--radius-lg) bg-surface-dark p-5 text-on-dark"
    >
      <h2 id="source-details-title" className="m-0 font-mono text-[10px] font-normal tracking-[0.2em] text-gold">
        WHERE THE LAST ANSWER CAME FROM
      </h2>
      <ul className="m-0 flex list-none flex-col gap-3 p-0">
        {sources.map((source) => (
          <li key={`${source.title}-${source.office ?? ""}`} className="flex gap-2.5">
            <FileText size={16} strokeWidth={1.75} aria-hidden="true" className="mt-0.5 shrink-0 text-gold" />
            <span className="flex flex-col gap-0.5">
              <span className="font-serif text-lg leading-tight">{source.title}</span>
              <span className="text-xs text-on-dark-muted">
                {[source.office, formatDate(source.last_verified)].filter(Boolean).join(" · ")}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

const HEADER_BUTTON =
  "inline-flex size-11 items-center justify-center rounded-(--radius-sm) text-primary hover:bg-surface-tint";

/** The chat screen (DESIGN.md Section 3.2): rail, header, messages, quick replies, composer, details. */
export function ChatScreen({
  chatOptions,
  voiceOptions,
  liveOptions,
  initialQuestion,
  openProfile = false,
}: {
  chatOptions?: UseChatOptions;
  voiceOptions?: VoiceOptions;
  /** Overrides browser detection and APIs for live mode (tests). */
  liveOptions?: { enabled?: boolean; deps?: LiveDeps };
  /** A question from the website (?q=), sent once when the chat opens. */
  initialQuestion?: string;
  /** Open the profile sheet at once (?profile=1 from the sign-in page). */
  openProfile?: boolean;
}) {
  const router = useRouter();
  const { state, send, retry, rate, newChat, dismissNotice, setAuthToken } = useChat(chatOptions);
  const [profileOpen, setProfileOpen] = useState(openProfile);
  const [program, setProgram] = useState<string | null>(null);
  const [config, setConfig] = useState<PublicConfig | null>(null);
  const [editRequest, setEditRequest] = useState<{ text: string; nonce: number } | null>(null);
  const [liveOpen, setLiveOpen] = useState(false);
  const [liveNote, setLiveNote] = useState<string | null>(null);
  const detectedLive = useSyncExternalStore(noSubscribe, liveSupported, () => false);
  const wide = useSyncExternalStore(subscribeWide, isWide, () => false);
  const canGoLive = liveOptions?.enabled ?? detectedLive;
  const bottom = useRef<HTMLDivElement>(null);
  const askedInitial = useRef(false);

  useEffect(() => {
    void fetchConfig(chatOptions?.apiUrl).then(setConfig);
  }, [chatOptions?.apiUrl]);

  // A question typed on the website: send it once (questions queue until the socket opens),
  // then drop it from the address so a reload does not ask again.
  useEffect(() => {
    const question = initialQuestion?.trim();
    if (!question || askedInitial.current) return;
    askedInitial.current = true;
    send(question.slice(0, 1000));
    router.replace("/chat");
  }, [initialQuestion, send, router]);

  // A returning signed-in student: their program filters the deadlines card.
  useEffect(() => {
    void getAccessToken().then(async (token) => {
      if (!token) return;
      const me = await accountApi.me().catch(() => null);
      if (me) setProgram(me.program);
    });
  }, []);

  const starters = useMemo(() => config?.starter_questions ?? [], [config]);
  const disclaimer = config?.disclaimer || institution.disclaimer;
  const name = config?.institution_name || institution.name;
  const { messages, connection, notice } = state;
  const last = messages[messages.length - 1];
  const questionCount = messages.filter((m) => m.role === "user").length;

  const lastText = last?.text;
  useEffect(() => {
    bottom.current?.scrollIntoView?.({ block: "end" });
  }, [messages.length, lastText]);

  const latestAnswer = [...messages].reverse().find((m) => m.role === "assistant" && m.status === "done");

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-bg">
      <SideRail questions={questionCount} />

      <div className="relative flex min-w-0 flex-1 flex-col">
        <header className="relative z-20 flex shrink-0 items-center gap-3 border-b border-border bg-surface-1 px-4 py-3 sm:px-6">
          <BrandMark size={40} />
          <div className="flex min-w-0 flex-1 flex-col">
            <span className="truncate font-serif text-[22px] leading-tight text-primary">{institution.productName}</span>
            <span className="flex min-w-0 items-center gap-2 text-xs text-label" aria-live="polite">
              <span aria-hidden="true" className={`size-2 shrink-0 rounded-(--radius-pill) ${DOT[connection]}`} />
              {CONNECTION_LABEL[connection]}
              <span aria-hidden="true" className="hidden truncate sm:inline">
                · {name}
              </span>
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              setLiveNote(null);
              setLiveOpen(true);
            }}
            disabled={!canGoLive || connection === "offline"}
            aria-label="Live mode"
            title={canGoLive ? "Talk hands-free" : "Live mode works in Chrome and Edge"}
            className={`${HEADER_BUTTON} disabled:cursor-not-allowed disabled:opacity-40`}
          >
            <Headphones size={20} strokeWidth={1.75} aria-hidden="true" />
          </button>
          <button type="button" onClick={() => setProfileOpen(true)} aria-label="Your profile" className={HEADER_BUTTON}>
            <UserRound size={20} strokeWidth={1.75} aria-hidden="true" />
          </button>
          {messages.length > 0 && (
            <button type="button" onClick={newChat} aria-label="New chat" className={HEADER_BUTTON}>
              <SquarePen size={20} strokeWidth={1.75} aria-hidden="true" />
            </button>
          )}
        </header>

        {liveNote && (
          <Banner tone="warning">
            <span className="flex-1">{liveNote}</span>
            <button type="button" onClick={() => setLiveNote(null)} className="text-accent underline">
              Dismiss
            </button>
          </Banner>
        )}
        {profileOpen && (
          <ProfileSheet
            onClose={() => setProfileOpen(false)}
            onSaved={(profile, token) => {
              setProgram(profile.program);
              setAuthToken(token);
            }}
            onDeleted={() => {
              setProfileOpen(false);
              setProgram(null);
              setAuthToken(null);
              newChat();
            }}
          />
        )}
        {liveOpen && (
          <LiveOverlay
            messages={messages}
            notice={notice}
            onAsk={(text) => send(text, { seconds: null })}
            onClose={(note) => {
              setLiveOpen(false);
              if (note) setLiveNote(note);
            }}
            deps={liveOptions?.deps}
          />
        )}
        {connection === "waking" && (
          <Banner tone="warning">Waking up the assistant. This can take up to a minute the first time.</Banner>
        )}
        {connection === "offline" && (
          <Banner tone="danger">
            <WifiOff size={16} strokeWidth={1.75} aria-hidden="true" />
            You&apos;re offline. Reconnecting…
          </Banner>
        )}
        {connection === "reconnecting" && <Banner tone="warning">Connection lost. Reconnecting…</Banner>}

        <main className="relative flex min-h-0 flex-1 flex-col overflow-y-auto">
          <div aria-hidden="true" className="bg-grid bg-grid-pan pointer-events-none fixed inset-0 -z-0 opacity-80" />
          <div className="relative mx-auto flex w-full max-w-190 flex-1 flex-col gap-4 px-4 py-5 sm:px-6">
            {messages.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-6 py-6 text-center">
                <BrandMark size={72} glow />
                <p className="m-0 max-w-120 font-serif text-[clamp(28px,4vw,38px)] leading-[1.1] tracking-[-0.02em] text-primary">
                  {institution.greeting}
                </p>
                <Chips items={starters} onPick={send} label="Starter questions" wrap />
                {!wide && <DeadlinesCard program={program} onAsk={send} />}
              </div>
            ) : (
              <div className="flex flex-col gap-4" aria-live="polite" aria-relevant="additions">
                {messages.map((message, index) =>
                  message.role === "user" ? (
                    <UserBubble
                      key={message.localId}
                      message={message}
                      onRetry={retry}
                      onEdit={(text) => setEditRequest({ text, nonce: Date.now() })}
                    />
                  ) : (
                    <BotMessage
                      key={message.localId}
                      message={message}
                      onRate={rate}
                      showAvatar={messages[index - 1]?.role !== "assistant"}
                    />
                  ),
                )}
              </div>
            )}

            {notice && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-(--radius-md) border border-warning-border bg-warning-tint px-4 py-3 text-sm"
              >
                <CircleAlert size={16} strokeWidth={1.75} aria-hidden="true" className="mt-0.5 shrink-0 text-warning" />
                <p className="m-0 flex-1">{notice.message}</p>
                <button type="button" onClick={dismissNotice} className="text-accent underline">
                  Dismiss
                </button>
              </div>
            )}

            <div ref={bottom} />
          </div>
        </main>

        <div className="relative z-10 shrink-0 border-t border-border bg-surface-1">
          <div className="mx-auto w-full max-w-190">
            <Composer
              onSend={(text) => send(text)}
              onSendVoice={(transcript, seconds) => send(transcript, { seconds: Math.round(seconds) })}
              disabled={connection === "offline"}
              disclaimer={disclaimer}
              editRequest={editRequest}
              voice={{ apiUrl: chatOptions?.apiUrl, ...voiceOptions }}
            />
          </div>
        </div>
      </div>

      {wide && (
        <aside aria-label="Details" className="flex w-80 shrink-0 flex-col gap-3.5 overflow-y-auto border-s border-border bg-surface-2 p-5">
          <DeadlinesCard program={program} onAsk={send} />
          <SourceDetails sources={latestAnswer?.sources ?? []} />
          <section className="flex flex-col gap-2.5 rounded-(--radius-lg) border border-border bg-surface-1 p-5">
            <h2 className="m-0 font-mono text-[10px] font-normal tracking-[0.2em] text-label">NEED A PERSON?</h2>
            <p className="m-0 text-sm leading-relaxed text-muted">
              For official decisions, call or email the office directly.
            </p>
            <Link href="/contact" className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
              Office contacts
              <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
          </section>
        </aside>
      )}
    </div>
  );
}
