import { describe, expect, it } from "vitest";

import {
  answerBlocks,
  answerParts,
  formatDate,
  inlineRuns,
  linkify,
  stripMarkdown,
  verifiedBadge,
} from "@/lib/chat/format";
import { parseServerEvent, type Source } from "@/lib/chat/protocol";

const source = (patch: Partial<Source> = {}): Source => ({
  title: "Test Fee Page",
  office: null,
  url: null,
  last_verified: "2026-10-05",
  expired: false,
  ...patch,
});

describe("formatDate", () => {
  it("formats ISO dates as '5 Oct 2026' and rejects junk", () => {
    expect(formatDate("2026-10-05")).toBe("5 Oct 2026");
    expect(formatDate("2026-01-31T10:00:00Z")).toBe("31 Jan 2026");
    expect(formatDate("yesterday")).toBeNull();
    expect(formatDate(null)).toBeNull();
  });
});

describe("verifiedBadge", () => {
  it("names the office and the oldest verified date", () => {
    const badge = verifiedBadge([
      source({ last_verified: "2026-10-09" }),
      source({ title: "Other", office: "Test Office", last_verified: "2026-10-02" }),
    ]);
    expect(badge).toEqual({ kind: "verified", text: "Verified by Test Office · 2 Oct 2026" });
  });

  it("says 'Last verified' when no office is known", () => {
    expect(verifiedBadge([source()])?.text).toBe("Last verified 5 Oct 2026");
  });

  it("warns when any source is expired", () => {
    expect(verifiedBadge([source({ expired: true })])).toEqual({
      kind: "outdated",
      text: "May be outdated · last verified 5 Oct 2026",
    });
  });

  it("is absent without dated sources", () => {
    expect(verifiedBadge([])).toBeNull();
    expect(verifiedBadge([source({ last_verified: null })])).toBeNull();
  });
});

describe("answerParts", () => {
  it("drops the trailing source line only when chips show the sources", () => {
    const text = "Fee is Rs 1,000.\nSource: Test Fee Page · last verified Mon, 5 Oct 2026";
    expect(answerParts(text, true).body).toBe("Fee is Rs 1,000.");
    expect(answerParts(text, false).body).toBe(text);
  });

  it("turns passed-date sentences into notices", () => {
    const text =
      "Last date to apply: Fri, 2 Oct 2026. This date has passed. Please confirm with the Test Office.";
    const parts = answerParts(text, false);
    expect(parts.body).toBe("Last date to apply: Fri, 2 Oct 2026.");
    expect(parts.passedNotices).toEqual(["This date has passed. Please confirm with the Test Office."]);
  });
});

describe("linkify", () => {
  it("links phone numbers (dialling the first of a range) and emails", () => {
    const segments = linkify("Call 000-1234567 or 0000-1234567-22, or write to test@example.edu.");
    expect(segments.filter((s) => s.kind !== "text")).toEqual([
      { kind: "phone", text: "000-1234567", href: "tel:0001234567" },
      { kind: "phone", text: "0000-1234567-22", href: "tel:00001234567" },
      { kind: "email", text: "test@example.edu", href: "mailto:test@example.edu" },
    ]);
    expect(segments.map((s) => s.text).join("")).toBe(
      "Call 000-1234567 or 0000-1234567-22, or write to test@example.edu.",
    );
  });

  it("leaves fees and dates alone", () => {
    expect(linkify("Rs 7,744 per credit hour, FY 2026-27")).toEqual([
      { kind: "text", text: "Rs 7,744 per credit hour, FY 2026-27" },
    ]);
  });
});

describe("parseServerEvent", () => {
  it("accepts known events and ignores the rest", () => {
    expect(parseServerEvent('{"type":"pong"}')).toEqual({ type: "pong" });
    expect(parseServerEvent('{"type":"shout"}')).toBeNull();
    expect(parseServerEvent("not json")).toBeNull();
    expect(parseServerEvent("[1]")).toBeNull();
  });
});

describe("stripMarkdown", () => {
  it("drops bold and heading markers but keeps lists and the words", () => {
    const text = "## Fees\n**Source:** Fee Structure\n- Admission fee: Rs 17,500\n__Note__ 2*3";
    expect(stripMarkdown(text)).toBe(
      "Fees\nSource: Fee Structure\n- Admission fee: Rs 17,500\nNote 2*3",
    );
  });

  it("is not applied to shown answers any more: bold stays, headings go", () => {
    expect(answerParts("## Fees\n**Rs 1,000** per credit hour", false).body).toBe(
      "Fees\n**Rs 1,000** per credit hour",
    );
    expect(answerParts("__Rs 1,000__ each", false).body).toBe("**Rs 1,000** each");
  });
});

describe("answerBlocks", () => {
  it("splits paragraphs and bullet or numbered lists", () => {
    const text = "Sure! Here are the fees:\n- Tuition: Rs 1\n* Admission: Rs 2\n\nWant more?\n1. one\n2) two";
    expect(answerBlocks(text)).toEqual([
      { kind: "paragraph", text: "Sure! Here are the fees:" },
      { kind: "list", ordered: false, items: ["Tuition: Rs 1", "Admission: Rs 2"] },
      { kind: "paragraph", text: "Want more?" },
      { kind: "list", ordered: true, items: ["one", "two"] },
    ]);
  });

  it("keeps single line breaks inside a paragraph", () => {
    expect(answerBlocks("Line one\nLine two")).toEqual([{ kind: "paragraph", text: "Line one\nLine two" }]);
  });
});

describe("inlineRuns", () => {
  it("finds bold runs and leaves unpaired markers as text", () => {
    expect(inlineRuns("Tuition is **Rs 7** per hour")).toEqual([
      { bold: false, text: "Tuition is " },
      { bold: true, text: "Rs 7" },
      { bold: false, text: " per hour" },
    ]);
    expect(inlineRuns("2 ** 3")).toEqual([{ bold: false, text: "2 ** 3" }]);
  });
});
