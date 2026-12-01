import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ChatScreen } from "@/components/chat/ChatScreen";
import type { UseChatOptions } from "@/lib/chat/useChat";

import { routerMock } from "../setup";
import { asWebSocket, FakeWebSocket } from "./fakeSocket";

const OPTIONS: UseChatOptions = {
  wsUrl: "ws://api.test",
  apiUrl: "http://api.test",
  socket: { WebSocketImpl: asWebSocket, random: () => 0.5 },
};

describe("chat opened from the website", () => {
  beforeEach(() => {
    FakeWebSocket.reset();
    window.localStorage.clear();
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        Response.json({ institution_slug: "t", institution_name: null, short_name: null, disclaimer: "d", starter_questions: [] }),
      ),
    );
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("sends the ?q= question once the socket opens, then clears it from the address", async () => {
    const { rerender } = render(<ChatScreen chatOptions={OPTIONS} initialQuestion="  Is there a hostel?  " />);
    expect(routerMock.replace).toHaveBeenCalledWith("/chat");
    act(() => FakeWebSocket.latest().open());
    const ws = FakeWebSocket.latest();
    expect(ws.sentOfType("user_message")).toEqual([
      { type: "user_message", conversation_id: null, text: "Is there a hostel?", modality: "text" },
    ]);
    rerender(<ChatScreen chatOptions={OPTIONS} initialQuestion="  Is there a hostel?  " />);
    expect(ws.sentOfType("user_message")).toHaveLength(1);
    expect(await screen.findByText("1 question so far")).toBeInTheDocument();
  });

  it("opens the profile sheet for ?profile=1", async () => {
    render(<ChatScreen chatOptions={OPTIONS} openProfile />);
    expect(await screen.findByRole("dialog")).toBeInTheDocument();
  });
});
