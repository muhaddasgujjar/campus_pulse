# Campus Pulse AI: Design Guide

Companion to `PRD.md`. This file defines how the product looks and feels so that Figma frames and code match. The visual identity (redesigned 2026-12-01) is green, gold and cream with serif display headings and the graduation-cap mark; see Section 2.

## 1. Design Principles

1. **Familiar first:** the chat should feel like WhatsApp. Nobody should need instructions.
2. **Trust is visible:** sources, "Verified by" badges and dates are part of every answer, not hidden.
3. **Fast and alive:** streaming text, subtle status messages and a follow-up question inside each answer so it never feels slow or boring.
4. **Honest:** a clear "I don't know" state with the right contact is a designed feature.
5. **Calm:** cream surfaces with green and gold accents, generous spacing, restrained motion.
6. **Works on a phone:** mobile first. Most students and freshers will use it on phones.

## 2. Visual Identity

**Redesigned 2026-12-01 (D9 amended by the user).** Green, gold and cream, light theme only. Layout ideas (serif display headings, mono labels, faint grid, soft cards, dark bands) follow the user's Axiom project; content and animations are Campus Pulse's own. `apps/web/styles/tokens.css` is the source of truth; names below match it.

### 2.1 Color tokens
| Token | Value | Use |
|---|---|---|
| `--bg` | #F8F9F6 (cream) | Page background |
| `--surface-1` | #FFFFFF | Cards, bot bubble |
| `--surface-2` | #F1F4EF | Inputs, chips, soft sections |
| `--surface-tint` | #E8F5EC (light green) | Verified badges, fallback card |
| `--border` / `--border-strong` | #DDE5DE / #C9DCCD | Lines |
| `--primary` | #0B3D2E (primary green) | Buttons, user bubble, brand mark, dark bands |
| `--surface-deep` | #072A20 | Closing band, hover on primary |
| `--gold` | #D4AF37 | Decoration, gold buttons, text **on green only** |
| `--secondary` | #6B8F71 | Icons and decoration only |
| `--text` | #1F2937 | Body text |
| `--text-muted` / `--label` | #4B5563 / #4E6B54 | Secondary text / small mono labels |
| `--accent` | #1E5A3C | Links and highlights on light surfaces |
| `--success` / `--warning` / `--danger` | #1E7B4F / #8A5A00 / #B42318 | Status text (each has a `-tint` background) |

**Contrast rules:** gold on cream is about 2:1, so gold is never text on a light surface. Secondary green is about 3.6:1, so it is never small text (use `--label`). Cream on primary green is about 12:1; gold on primary green is about 5.9:1.

### 2.2 Themes
Light only. A dark theme would be a second token set under `[data-theme="dark"]` (not built).

### 2.3 Typography
- **Display:** Instrument Serif 400 (headings, card titles, the greeting), tight tracking (-0.04em on large sizes).
- **Body:** DM Sans 400 to 700. **Labels:** DM Mono, 10 to 11 px, uppercase, 0.2em tracking, with a small gold diamond.
- **Urdu:** Noto Nastaliq Urdu for right-to-left text (`:dir(rtl)`), line height 1.9.
- Messages are 15 to 16 px. Never below 10 px for labels, 12 px for anything read as text.

### 2.4 Iconography and imagery
- Icon set: Lucide, 1.6 to 1.8 px stroke.
- Brand mark: gold graduation cap on primary green (round in the chat, rounded square as the site logo). A slowly rotating text seal ("CAMPUS PULSE AI · VERIFIED ANSWERS · LGU") frames it on the closing band and the sign-in panel.
- Background: a faint 32 px grid, faded at the edges; on dark bands the grid lines are gold at low opacity.

### 2.5 Elevation and effects
White cards with 1 px borders and a soft green shadow on hover. `--glow` (gold) only for the brand mark, the admin role card and the travelling dot.

## 3. Layout

### 3.1 Breakpoints
| Name | Width | Layout |
|---|---|---|
| Mobile | under 640 px | Single column, full-screen chat, bottom composer |
| Tablet | 640 to 1024 px | Centered chat column (max 720 px) |
| Desktop | over 1024 px | Chat column (max 760 px) with a right side panel (sources, deadlines, profile) |

### 3.2 Chat screen anatomy
```
┌──────────────────────────────────────────┐
│ [cap] Campus Pulse AI        ● online  ⋯ │  header (sticky)
│       Lahore Garrison University         │
├──────────────────────────────────────────┤
│  ┌ Upcoming deadlines ─────────────────┐ │  deadline card (dismissible)
│  │ Fee submission · 12 Oct             │ │
│  └─────────────────────────────────────┘ │
│                                          │
│  (cap) ┌───────────────────────────┐     │  bot bubble
│        │ The tuition fee for BSCS  │     │
│        │ is Rs 7,744 per credit    │     │
│        │ hour (FY 2026-27).        │     │
│        │ ✔ Verified by Admission   │     │  verified badge
│        │   Office · 2 Oct 2026     │     │
│        │ [Fee Structure] [Policies]│     │  source chips
│        │ ▶ Listen   👍  👎         │     │  actions
│        └───────────────────────────┘     │
│                    ┌───────────────────┐ │  user bubble
│                    │ And semester 2?   │ │
│                    └───────────────────┘ │
├──────────────────────────────────────────┤
│ [ Type a message…            ] [mic/send]│  composer
│ Answers are based on information verified│  disclaimer (12 px, muted)
│ by LGU offices. Please confirm important │
│ decisions with the relevant office.      │
└──────────────────────────────────────────┘
```

## 4. Components

| Component | Spec |
|---|---|
| **Header** | Brand mark avatar, title, status dot (green online, amber reconnecting or waking up, red offline), menu (profile, language, theme, delete my data) |
| **Message bubble (user)** | `--user-bubble`, white text, radius 14 with a smaller bottom-right corner, right aligned, timestamp 12 px muted |
| **Message bubble (bot)** | `--surface-1`, `--text`, radius 14 with a smaller bottom-left corner, left aligned, avatar on first message of a group |
| **Streaming text** | Tokens append in place. A blinking caret while streaming. No layout jump |
| **Typing and status** | Three-dot indicator, then short status text: "Searching fee records…", "Reading the handbook…", "Writing…" |
| **Source chip** | Pill, `--surface-2`, accent text, icon (file or office), title. Opens a bottom sheet with title, office, last verified date, and link |
| **Verified badge** | Small check icon, "Verified by <office> · <date>", success color. If expired: warning color, "May be outdated · last verified <date>" |
| **Passed-date notice** | Inline warning row: "This date has passed. Please confirm with <office>." |
| **Fallback card** | `--surface-tint` (light green) card: "I don't have verified information on this." plus office name, phone buttons (tap to call), email, and "Tell us what you were looking for" |
| **Quick replies** | Removed 2026-12-01 (user): no chips under answers; each answer ends with a follow-up question instead. Starter questions stay on the empty chat |
| **Deadline card** | Collapsible card with up to 3 upcoming dates, color-coded: danger under 3 days, warning under 14 days |
| **Composer** | Rounded input, grows to 5 lines, mic button when empty, send button when text exists, attach not needed in MVP |
| **Voice note bubble** | Waveform, duration, play and pause, transcript shown under it (collapsible) |
| **Feedback** | Thumbs up and down under each bot message. Thumbs down opens a small sheet with 3 reasons and a free text field |
| **Toasts** | Bottom, 4 seconds, for errors and confirmations |
| **Skeletons** | For history loading and admin tables |

## 5. Voice Experience

### 5.1 Voice message (WhatsApp-style)
1. **Idle:** mic button in the composer (accent outline).
2. **Recording** (hold or tap): the composer turns into a recording bar: red dot, timer, live waveform, "slide to cancel", lock icon to keep recording hands-free. Active mic uses `--glow`.
3. **Sending:** voice bubble appears with a waveform and "Transcribing…".
4. **Transcript:** shown under the bubble, editable via "Edit and resend".
5. **Reply:** bot text streams in. A "Listen" button plays the spoken version (TTS) with a progress bar.
Limits shown in UI: 60 seconds maximum. Permission errors show a friendly "Allow microphone access" explainer.
Browser support: Chrome, Edge and Android Chrome show a live transcript while recording. In other browsers the audio is sent for server transcription and the transcript appears after sending. A small privacy note says that browser speech recognition may send audio to the browser vendor's speech service.

### 5.2 Live mode (hands-free)
- Full-screen overlay launched from a headset icon in the header.
- Center: the brand mark with concentric rings that **pulse with the voice level** (listening = green, thinking = slow rotation of the orbiting dot, speaking = rings expand with the audio).
- Captions below in 2 lines (what you said, what the agent says).
- Controls: mute, end call, switch to text. Tap anywhere to interrupt the agent.
- Live mode needs speech recognition support. In unsupported browsers show "Live mode works in Chrome and Edge" and keep the headset icon disabled.
- If the microphone, network or provider fails, close gracefully and return to the chat with a note.

## 6. Screens

### 6.1 Public
1. **Home (`/`):** sticky header; hero with a rolling word ("Your *fee* questions, answered with proof.") and an ask box that opens the chat with the question (`/chat?q=`); measured scores that count up; "What students ask" stacked card deck (pausable) that shows each question and *where* its answer comes from; "No source, no answer" four steps; services bento; roles band (RBAC) on dark green; faculty ribbon; FAQ; closing band with the seal. **No LGU facts in page code**: fees, phones and dates appear only through the API.
2. **Services (`/services`):** students / staff tabs with service cards, voice band.
3. **Contact (`/contact`):** office cards from `GET /api/offices` (tap to call), campus card, "Didn't find your answer?" form (`POST /api/missing-question`, goes to the unanswered queue).
4. **Sign in (`/signin`, `/admin`):** student tab (continue as guest, or save a profile in the chat) and staff tab (email and password) beside the role matrix on dark green.
5. **Chat (`/chat`):** Section 3.2. Desktop adds a dark-green side rail (brand, this chat, site links, staff sign in) and, on wide screens, a details panel (deadlines, where the last answer came from, office contacts link).
6. **Student profile (sheet):** program, semester, section, language. "Delete my data". Opens directly with `/chat?profile=1`.
7. **Source sheet**, **offline and error states:** Section 8.

### 6.2 Admin portal (desktop first)
Layout: left sidebar (Dashboard, Content, Approvals, Unanswered, Users, Audit, Settings), top bar with search and profile, content area.

1. **Login:** centered card, brand mark, email and password, error text inline.
2. **Dashboard:** KPI cards (questions today, fallback rate, avg latency, thumbs-up rate), a free-tier usage card (AI calls today, database size against 500 MB, Redis commands this month), line chart (questions per day), bar chart (top categories), table (top 10 questions), "Needs attention" list (expired entries, thumbs-down answers, open unanswered).
3. **Content list:** tabs (Knowledge, Documents, Faculty, Timetable, Fees, Offices, Key dates). Table with status chips (draft, pending, approved, archived), expiry column with warning color, filters, bulk actions.
4. **Entry editor:** two-column form (fields and live preview of how the bot will cite it). Required: category, department, last verified, expiry. Buttons: Save draft, Submit for approval.
5. **Document upload:** drag and drop, extracted text preview, chunk preview count, required metadata, submit.
6. **Timetable import:** upload CSV, validation table with row-level errors highlighted, confirm.
7. **Approvals:** queue with side-by-side diff (current vs proposed), comment box, Approve and Reject.
8. **Unanswered questions:** list with count and last seen, actions "Create entry", "Mark handled", "Ignore".
9. **Users:** table with role, department, active toggle, invite form.
10. **Audit log:** filterable table (actor, action, table, date), row drawer with JSON diff.
11. **Settings:** institution name, disclaimer text, starter questions, contacts, live-fetch sources.

Tables are dense but readable (row height 48 px, zebra off, hover highlight). Destructive actions need a confirm dialog.

## 7. Motion

- Durations: 150 ms (hover, press), 250 ms (sheets, cards), 400 ms (page transitions, ring pulses).
- Easing: `cubic-bezier(0.2, 0.8, 0.2, 1)`.
- Allowed: bubble fade-and-rise on arrival, caret blink, waveform, ring pulse, skeleton shimmer, status-text shimmer, slowly panning grid behind the chat.
- Website only: rolling headline word with a drawn gold underline, count-up scores, stacked card deck (auto-advance with a pause button, WCAG 2.2.2), scroll reveal, travelling dot on the steps line, card lift on hover, slowly orbiting dots and seal.
- Not allowed: bouncing, full-screen animations during answers, autoplaying sound.
- Respect `prefers-reduced-motion`: disable ring pulses and rise animations, keep instant state changes.

## 8. States and Microcopy

| State | UI | Copy |
|---|---|---|
| Empty chat | Welcome block and starter chips | "Hi, I'm Campus Pulse. Ask me anything about LGU." |
| Loading history | Skeleton bubbles | n/a |
| Streaming | Status line and caret | "Searching fee records…" |
| Fallback | Fallback card | "I don't have verified information on this. The Exam Office can help: 042-37181828." |
| Expired data | Warning badge | "May be outdated · last verified 2 Mar 2026" |
| Passed date | Warning row | "This date has passed. Please confirm with the Admission Office." |
| Offline | Banner, composer disabled | "You're offline. Reconnecting…" |
| Provider down | Banner and plain answer if possible | "The assistant is busy right now. Here is what I found." |
| Rate limited | Inline notice | "You're sending messages fast. Please wait a moment." |
| Waking up (server cold start) | Header dot amber, skeleton reply, progress text | "Waking up the assistant. This can take up to a minute the first time." |
| Assistant at capacity (AI quota) | Inline notice, queue status, then the fallback card | "Lots of students are asking right now. Please try again in a minute, or contact the office." |
| No Urdu voice on this device, Hindi voice available (Chrome on Windows) | Urdu replies are read by the Hindi voice from a Devanagari version (the student still sees Urdu). Live mode shows a one-time note | "No Urdu voice on this device: Urdu answers are read with the Hindi voice." |
| Neither an Urdu nor a Hindi voice | "Listen" button hidden for Urdu replies; live mode shows captions only | "Voice playback isn't available in Urdu on this device." |
| Mic denied | Explainer sheet | "Allow microphone access to send voice messages." |
| Admin empty table | Illustration and CTA | "No entries yet. Add the first one." |

Tone: friendly, short, plain English. Avoid slang. Urdu copy must be reviewed by a native speaker. Never promise official outcomes ("You are eligible"). Say "According to the Admission Policy, the minimum is 50%".

## 9. Accessibility and Internationalisation

- WCAG 2.1 AA: contrast, focus rings (2 px `--accent` outline), labels on all controls, touch targets at least 44 px.
- Full keyboard use, including the admin tables. Screen reader labels for the mic button, status changes (`aria-live="polite"` for streaming), and source chips.
- **RTL:** use logical CSS properties (`margin-inline-start`, `padding-inline-end`). Bubbles mirror in RTL. Mixed English and Urdu text uses `dir="auto"` per message.
- Language toggle persists. Dates are shown as "5 Oct 2026" in both languages (Urdu digits are optional).
- Do not use color alone for status. Pair with icon and text.

## 10. Content Rules for the UI

- Bot answers: lead with the answer, then the details, then the source line.
- Fees: always show the currency (Rs), the unit (per credit hour or per semester) and the fiscal year.
- Dates: "Mon, 5 Oct 2026".
- Phone numbers are tappable links. Emails open the mail app.
- Long answers use short paragraphs and at most one list. No headings inside chat bubbles.

## 11. Optional: 3D Avatar (Could, not in the approved proposal)

If time remains after Phase 4:
- Lightweight 3D head or bust (glTF or VRM) shown only in Live mode, replacing the ring animation.
- States: idle, listening (head tilt), thinking, speaking (mouth driven by audio amplitude).
- Must have a 2D fallback (the rings) on low-end devices or when WebGL is unavailable. The chat must never depend on it.

## 12. Figma Handoff Checklist

1. Create a Figma library from Section 2 tokens (color styles, text styles, radius, effects).
2. Build components in Section 4 with variants and dark and light themes.
3. Design mobile frames first: Welcome, Chat (empty, streaming, answer with sources, fallback), Voice recording, Voice note bubble, Live mode, Profile sheet.
4. Then desktop admin frames: Login, Dashboard, Content list, Entry editor, Upload, Approvals, Unanswered, Audit.
5. Add an RTL (Urdu) version of the Chat screen.
6. Export tokens to `apps/web/styles/tokens.css` and keep names identical.
7. Name frames to match route names (`/`, `/chat`, `/admin/dashboard`) so Claude Code can map them.
