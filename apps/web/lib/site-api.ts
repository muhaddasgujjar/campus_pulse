/** Website REST calls: office contacts and the missing-question form (app/api/site.py). */

import { publicConfig } from "@/lib/config";

export type OfficeInfo = {
  id: string;
  name: string;
  phones: string[];
  email: string | null;
  hours: string | null;
  location: string | null;
  topics: string[];
  last_verified: string | null;
};

export type MissingTopic = "admissions" | "fees" | "exams" | "other";

function base(apiUrl: string | undefined): string {
  if (!apiUrl) throw new Error("NEXT_PUBLIC_API_URL is not set");
  return apiUrl;
}

/** Offices from the API, or null when it cannot be reached. */
export async function fetchOffices(apiUrl = publicConfig.apiUrl): Promise<OfficeInfo[] | null> {
  try {
    const response = await fetch(`${base(apiUrl)}/api/offices`, { cache: "no-store" });
    return response.ok ? ((await response.json()) as OfficeInfo[]) : null;
  } catch {
    return null;
  }
}

/** Returns an error message, or null when the question was sent. */
export async function sendMissingQuestion(
  topic: MissingTopic,
  question: string,
  apiUrl = publicConfig.apiUrl,
): Promise<string | null> {
  try {
    const response = await fetch(`${base(apiUrl)}/api/missing-question`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ topic, question }),
    });
    if (response.ok) return null;
    if (response.status === 429) return "You're sending questions fast. Please wait a moment.";
    if (response.status === 422) return "Please write your question (at least a few words).";
    return "Couldn't send your question right now. Please try again.";
  } catch {
    return "Can't reach the server. Check your connection and try again.";
  }
}

/** "0322-2757543" -> "tel:03222757543"; "042-37181821-22" keeps the first number only. */
export function telHref(phone: string): string {
  const parts = phone.split("-");
  return `tel:${parts.slice(0, 2).join("")}`;
}
