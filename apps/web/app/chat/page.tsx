import type { Metadata } from "next";

import { ChatScreen } from "@/components/chat/ChatScreen";

export const metadata: Metadata = { title: "Chat" };

/**
 * Chat (DESIGN.md 3.2): WhatsApp-style chat over the /ws/chat WebSocket (M3).
 * `?q=` sends a question typed on the website; `?profile=1` opens the profile sheet.
 */
export default async function ChatPage(props: PageProps<"/chat">) {
  const { q, profile } = await props.searchParams;
  return <ChatScreen initialQuestion={typeof q === "string" ? q : undefined} openProfile={profile === "1"} />;
}
