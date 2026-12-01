import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import HomePage from "@/app/page";
import { wakeApi } from "@/lib/wake";
import { routerMock } from "./setup";

describe("home page", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("renders the headline, the greeting and links into the chat", () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
    render(<HomePage />);
    expect(
      screen.getByRole("heading", { level: 1, name: "Your campus questions, answered with proof." }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Ask me anything about LGU/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Start a chat" })).toHaveAttribute("href", "/chat");
  });

  it("opens the chat with the question typed in the hero", () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
    render(<HomePage />);
    fireEvent.change(screen.getByLabelText("Ask a question"), { target: { value: "Is there a hostel?" } });
    fireEvent.click(screen.getByRole("button", { name: /Ask Campus Pulse/ }));
    expect(routerMock.push).toHaveBeenCalledWith("/chat?q=Is%20there%20a%20hostel%3F");
  });

  it("shows where answers come from, never the LGU facts themselves", () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
    const { container } = render(<HomePage />);
    // Rule 1: fees, phone numbers and dates come from the API only.
    expect(container.textContent).not.toMatch(/Rs\s?\d|042-|0322-|\d{1,2} Oct 20\d\d/);
    const deckLink = screen.getAllByRole("link", { name: "Ask this question" })[0];
    expect(deckLink.getAttribute("href")).toMatch(/^\/chat\?q=/);
  });

  it("opens one FAQ answer at a time", () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
    render(<HomePage />);
    const first = screen.getByRole("button", { name: "Are the answers official?" });
    const second = screen.getByRole("button", { name: "Is my voice recorded?" });
    expect(first).toHaveAttribute("aria-expanded", "true");
    fireEvent.click(second);
    expect(second).toHaveAttribute("aria-expanded", "true");
    expect(first).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByText(/Audio is never stored\. Your browser/)).toBeVisible();
  });
});

describe("supabase client", () => {
  it("is null when the public Supabase env vars are not set", async () => {
    const { getSupabaseBrowserClient } = await import("@/lib/supabase");
    expect(getSupabaseBrowserClient()).toBeNull();
  });
});

describe("wakeApi", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("pings /healthz once when an API URL is set", () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response("{}"));
    vi.stubGlobal("fetch", fetchMock);
    wakeApi("http://api.test");
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0]?.[0]).toBe("http://api.test/healthz");
  });

  it("does nothing without an API URL", () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    wakeApi(undefined);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("swallows network errors", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
    expect(() => wakeApi("http://api.test")).not.toThrow();
    await Promise.resolve();
  });
});
