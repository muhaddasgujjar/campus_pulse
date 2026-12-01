import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ContactPanel } from "@/components/site/ContactPanel";
import { SignInShell } from "@/components/site/SignInShell";
import { telHref } from "@/lib/site-api";

const OFFICE = {
  id: "o1",
  name: "Test Office",
  phones: ["0300-0000000", "042-1111111-22"],
  email: "test@example.test",
  hours: "Mon to Fri, 09:00 to 17:00",
  location: "Test Campus, Test City",
  topics: ["exams"],
  last_verified: "2026-10-05",
};

describe("ContactPanel", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("shows offices from the API with tap-to-call links and the campus card", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => Response.json([OFFICE])));
    render(<ContactPanel apiUrl="http://api.test" />);
    expect(await screen.findByRole("heading", { name: "Test Office" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Call 0300-0000000" })).toHaveAttribute("href", "tel:03000000000");
    expect(screen.getByRole("link", { name: "test@example.test" })).toHaveAttribute("href", "mailto:test@example.test");
    expect(screen.getByText("Test Campus, Test City", { selector: "span" })).toBeInTheDocument();
    expect(screen.getByText(/Last verified 5 Oct 2026/)).toBeInTheDocument();
  });

  it("says so when the offices cannot be loaded", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
    render(<ContactPanel apiUrl="http://api.test" />);
    expect(await screen.findByText(/can't be loaded right now/)).toBeInTheDocument();
  });

  it("sends a missing question and thanks the student", async () => {
    const fetchMock = vi.fn<(input: RequestInfo | URL, init?: RequestInit) => Promise<Response>>(
      async (input) => {
        if (String(input).endsWith("/api/missing-question")) return new Response(null, { status: 204 });
        return Response.json([]);
      },
    );
    vi.stubGlobal("fetch", fetchMock);
    render(<ContactPanel apiUrl="http://api.test" />);
    fireEvent.change(screen.getByLabelText("Topic"), { target: { value: "fees" } });
    fireEvent.change(screen.getByLabelText("Your question"), { target: { value: "Is there a hostel?" } });
    fireEvent.click(screen.getByRole("button", { name: "Send question" }));
    expect(await screen.findByText(/Staff will see your question/)).toBeInTheDocument();
    const call = fetchMock.mock.calls.find(([url]) => String(url).endsWith("/api/missing-question"));
    expect(JSON.parse(String(call?.[1]?.body))).toEqual({ topic: "fees", question: "Is there a hostel?" });
  });

  it("shows the rate-limit message", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL) =>
        String(input).endsWith("/api/missing-question") ? new Response(null, { status: 429 }) : Response.json([]),
      ),
    );
    render(<ContactPanel apiUrl="http://api.test" />);
    fireEvent.change(screen.getByLabelText("Your question"), { target: { value: "Is there a gym?" } });
    fireEvent.click(screen.getByRole("button", { name: "Send question" }));
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent(/sending questions fast/));
  });
});

describe("SignInShell", () => {
  it("switches between the student and staff tabs", () => {
    render(<SignInShell />);
    expect(screen.getByRole("heading", { level: 1, name: "Welcome, student." })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Save a student profile" })).toHaveAttribute("href", "/chat?profile=1");
    fireEvent.click(screen.getByRole("tab", { name: "Staff or admin" }));
    expect(screen.getByRole("heading", { level: 1, name: "Staff and admin." })).toBeInTheDocument();
    expect(screen.getByLabelText("Email")).toBeInTheDocument();
  });

  it("shows the role matrix with labelled cells", () => {
    render(<SignInShell initialRole="staff" />);
    const row = screen.getByRole("row", { name: /Edit answers and documents/ });
    expect(row).toBeInTheDocument();
    expect(screen.getAllByLabelText("Allowed for their own office or department")).toHaveLength(1);
  });
});

describe("telHref", () => {
  it("keeps the first number of a range", () => {
    expect(telHref("042-37181821-22")).toBe("tel:04237181821");
    expect(telHref("0322-2757543")).toBe("tel:03222757543");
  });
});
