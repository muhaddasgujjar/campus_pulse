import type { Metadata } from "next";

import { SignInShell } from "@/components/site/SignInShell";

export const metadata: Metadata = { title: "Staff sign in" };

/**
 * Staff sign in (DESIGN.md 6.2.1, AUTH-1). Staff accounts are created by an admin in Users;
 * there is no self sign-up and no email is sent. Same screen as /signin, staff tab open.
 */
export default function AdminLoginPage() {
  return <SignInShell initialRole="staff" />;
}
