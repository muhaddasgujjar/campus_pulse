/**
 * Public runtime config. Only NEXT_PUBLIC_* values belong here: they are inlined into the
 * browser bundle. Never put the Supabase service role key or database URLs in the web app.
 * Each variable must be referenced literally (process.env.NEXT_PUBLIC_X) for Next.js to inline it.
 */

/** The API that `make api-dev` / `make api-local` start. Used only by `next dev`. */
export const LOCAL_API_URL = "http://localhost:8000";

function clean(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  return trimmed ? trimmed.replace(/\/+$/, "") : undefined;
}

/** http://host -> ws://host, https://host -> wss://host (the chat socket lives on the API). */
export function wsFromApi(apiUrl: string | undefined): string | undefined {
  if (!apiUrl) return undefined;
  return apiUrl.replace(/^http(s?):\/\//i, (_, s: string) => `ws${s.toLowerCase()}://`);
}

type RawEnv = {
  nodeEnv: string | undefined;
  apiUrl: string | undefined;
  wsUrl: string | undefined;
  supabaseUrl: string | undefined;
  supabaseAnonKey: string | undefined;
};

/**
 * Without `.env.local` the chat used to show "You're offline" at once (no socket URL, so no
 * connection was even tried). Under `next dev` the API URL now defaults to the local API, and
 * the socket URL is always derived from the API URL when it is not set. Production builds and
 * tests keep failing visibly when NEXT_PUBLIC_API_URL is missing: a guessed URL would be wrong.
 */
export function resolvePublicConfig(env: RawEnv) {
  const apiUrl = clean(env.apiUrl) ?? (env.nodeEnv === "development" ? LOCAL_API_URL : undefined);
  return {
    apiUrl,
    wsUrl: clean(env.wsUrl) ?? wsFromApi(apiUrl),
    supabaseUrl: clean(env.supabaseUrl),
    supabaseAnonKey: env.supabaseAnonKey?.trim() || undefined,
  } as const;
}

export const publicConfig = resolvePublicConfig({
  nodeEnv: process.env.NODE_ENV,
  apiUrl: process.env.NEXT_PUBLIC_API_URL,
  wsUrl: process.env.NEXT_PUBLIC_WS_URL,
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL,
  supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
});
