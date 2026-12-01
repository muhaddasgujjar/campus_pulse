"use client";

import { ArrowLeft, Check, Minus } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { LoginForm } from "@/components/admin/LoginForm";
import { BrandMark } from "@/components/brand/BrandMark";

type Role = "student" | "staff";
type Cell = "yes" | "own" | "no";

/** The RBAC matrix of app/core/rbac.py, in plain words (AUTH-3). */
const MATRIX: { action: string; cells: [Cell, Cell, Cell, Cell] }[] = [
  { action: "Chat, voice and deadlines", cells: ["yes", "yes", "yes", "yes"] },
  { action: "Save a profile", cells: ["no", "yes", "yes", "yes"] },
  { action: "Edit answers and documents", cells: ["no", "no", "own", "yes"] },
  { action: "Approve content", cells: ["no", "no", "no", "yes"] },
  { action: "Manage users", cells: ["no", "no", "no", "yes"] },
  { action: "Audit log and dashboard", cells: ["no", "no", "no", "yes"] },
  { action: "Settings and data export", cells: ["no", "no", "no", "yes"] },
];

const CELL_LABEL: Record<Cell, string> = {
  yes: "Allowed",
  own: "Allowed for their own office or department",
  no: "Not allowed",
};

function MatrixCell({ cell }: { cell: Cell }) {
  if (cell === "no") {
    return (
      <span aria-label={CELL_LABEL.no} className="inline-flex text-secondary">
        <Minus size={14} aria-hidden="true" />
      </span>
    );
  }
  return (
    <span
      aria-label={CELL_LABEL[cell]}
      className={`inline-flex h-6 min-w-6 items-center justify-center rounded-(--radius-pill) px-1 text-xs font-bold ${cell === "yes" ? "bg-gold text-on-gold" : "bg-secondary text-surface-deep"}`}
    >
      <Check size={12} strokeWidth={3} aria-hidden="true" />
      {cell === "own" && <span aria-hidden="true">*</span>}
    </span>
  );
}

/** Sign in (AUTH-1 to AUTH-4): student or staff tab on cream, the role matrix on dark green. */
export function SignInShell({ initialRole = "student" }: { initialRole?: Role }) {
  const [role, setRole] = useState<Role>(initialRole);

  return (
    <div className="flex min-h-dvh flex-wrap bg-bg">
      <main className="relative flex min-w-0 flex-[1_1_460px] items-center justify-center px-6 pt-24 pb-12">
        <Link
          href="/"
          className="absolute top-7 left-7 inline-flex min-h-10 items-center gap-1.5 rounded-(--radius-sm) px-3 text-[13px] font-medium text-muted no-underline hover:bg-surface-tint hover:text-primary"
        >
          <ArrowLeft size={15} aria-hidden="true" />
          Back to home
        </Link>
        <div className="flex w-full max-w-100 flex-col gap-6">
          <div className="flex flex-col gap-2.5">
            <p className="m-0 inline-flex items-center gap-2.5 font-mono text-[11px] tracking-[0.22em] text-label uppercase">
              <span aria-hidden="true" className="size-1.5 rotate-45 bg-gold" />
              Sign in
            </p>
            <h1 className="m-0 font-serif text-[46px] leading-[1.02] font-normal tracking-[-0.03em] text-primary">
              {role === "student" ? "Welcome, student." : "Staff and admin."}
            </h1>
          </div>

          <div role="tablist" aria-label="I am" className="relative grid grid-cols-2 rounded-(--radius-md) bg-surface-tint p-1">
            <span
              aria-hidden="true"
              className="absolute inset-y-1 w-[calc(50%-4px)] rounded-[9px] bg-surface-1 shadow-(--shadow-soft) transition-[left] duration-400 ease-(--ease-swap)"
              style={{ left: role === "student" ? 4 : "50%" }}
            />
            {(["student", "staff"] as const).map((value) => (
              <button
                key={value}
                type="button"
                role="tab"
                aria-selected={role === value}
                onClick={() => setRole(value)}
                className={`relative min-h-10.5 text-sm font-semibold ${role === value ? "text-primary" : "text-label"}`}
              >
                {value === "student" ? "Student" : "Staff or admin"}
              </button>
            ))}
          </div>

          {role === "student" ? (
            <div key="student" className="bubble-in flex flex-col gap-3.5">
              <p className="m-0 text-sm leading-[1.65] text-muted">
                No email or roll number needed. Save a profile to see deadlines for your program and
                keep your chats private.
              </p>
              <Link
                href="/chat"
                className="flex min-h-12.5 items-center justify-center rounded-(--radius-md) bg-primary font-semibold text-on-primary no-underline hover:bg-primary-hover"
              >
                Continue as guest
              </Link>
              <Link
                href="/chat?profile=1"
                className="flex min-h-12.5 items-center justify-center rounded-(--radius-md) border border-primary bg-surface-1 font-semibold text-primary no-underline hover:bg-surface-tint"
              >
                Save a student profile
              </Link>
              <p className="m-0 font-mono text-[11px] leading-[1.6] text-label">
                Program, semester and section only. Delete your data any time.
              </p>
            </div>
          ) : (
            <div key="staff" className="bubble-in flex flex-col gap-3.5">
              <p className="m-0 text-sm leading-[1.65] text-muted">
                Accounts are created by an admin. Ask your admin if you don&apos;t have one.
              </p>
              <LoginForm />
            </div>
          )}
        </div>
      </main>

      <aside className="relative flex min-w-0 flex-[1_1_520px] flex-col justify-center gap-8 overflow-hidden bg-surface-dark px-[clamp(24px,5vw,72px)] py-16 text-on-dark">
        <div aria-hidden="true" className="bg-grid-dark absolute inset-0" />
        <div className="relative flex items-center gap-4">
          <div aria-hidden="true" className="relative size-18">
            <svg viewBox="0 0 160 160" className="orbit-slow absolute inset-0 size-full text-gold">
              <defs>
                <path id="signin-seal" d="M80,80 m-64,0 a64,64 0 1,1 128,0 a64,64 0 1,1 -128,0" />
              </defs>
              <text className="font-mono" fontSize="15" letterSpacing="4" fill="currentColor">
                <textPath href="#signin-seal">CAMPUS PULSE · LGU ·</textPath>
              </text>
            </svg>
            <span className="absolute inset-4.5 flex items-center justify-center">
              <BrandMark size={36} className="border border-gold" />
            </span>
          </div>
          <span className="font-serif text-[26px]">Campus Pulse</span>
        </div>
        <h2 className="relative m-0 max-w-125 font-serif text-[clamp(36px,3.6vw,50px)] leading-[1.05] font-normal tracking-[-0.03em]">
          Your role decides <span className="text-gold italic">what you can change.</span>
        </h2>
        <div className="relative max-w-150 overflow-x-auto rounded-(--radius-lg) border border-border-dark bg-surface-deep/70">
          <table className="w-full min-w-115 border-collapse text-[13px]">
            <caption className="px-4.5 pt-4 pb-2 text-start font-mono text-[10px] tracking-[0.2em] text-gold">
              WHAT EACH ROLE CAN DO · CHECKED ON THE SERVER
            </caption>
            <thead>
              <tr className="font-mono text-[10px] tracking-widest text-on-dark-muted">
                <th scope="col" className="px-4.5 py-2.5 text-start font-medium">ACTION</th>
                <th scope="col" className="px-2 py-2.5 font-medium">GUEST</th>
                <th scope="col" className="px-2 py-2.5 font-medium">STUDENT</th>
                <th scope="col" className="px-2 py-2.5 font-medium">STAFF</th>
                <th scope="col" className="px-2 py-2.5 font-medium">ADMIN</th>
              </tr>
            </thead>
            <tbody>
              {MATRIX.map((row) => (
                <tr key={row.action} className="border-t border-border-dark">
                  <th scope="row" className="px-4.5 py-2.75 text-start font-medium">{row.action}</th>
                  {row.cells.map((cell, index) => (
                    <td key={index} className="px-2 py-2.75 text-center">
                      <MatrixCell cell={cell} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <p className="m-0 px-4.5 pt-2.5 pb-4 font-mono text-[10px] leading-[1.6] text-on-dark-muted">
            * Own office or department only · every admin change is written to the audit log
          </p>
        </div>
      </aside>
    </div>
  );
}
