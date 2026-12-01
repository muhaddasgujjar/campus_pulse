import type { Metadata } from "next";

import { SignInShell } from "@/components/site/SignInShell";

export const metadata: Metadata = { title: "Sign in" };

/** Sign in for students (guest or profile) and staff (AUTH-1, AUTH-4). `?role=staff` opens the staff tab. */
export default async function SignInPage(props: PageProps<"/signin">) {
  const { role } = await props.searchParams;
  return <SignInShell initialRole={role === "staff" ? "staff" : "student"} />;
}
