import { describe, expect, it } from "vitest";

import { LOCAL_API_URL, resolvePublicConfig, wsFromApi } from "@/lib/config";

const empty = {
  nodeEnv: "development",
  apiUrl: undefined,
  wsUrl: undefined,
  supabaseUrl: undefined,
  supabaseAnonKey: undefined,
};

describe("public config", () => {
  it("defaults to the local API and socket in development (no .env.local)", () => {
    const config = resolvePublicConfig(empty);
    expect(config.apiUrl).toBe(LOCAL_API_URL);
    expect(config.wsUrl).toBe("ws://localhost:8000");
  });

  it("derives the socket URL from the API URL when only the API is set", () => {
    const config = resolvePublicConfig({ ...empty, nodeEnv: "production", apiUrl: "https://api.example.test/" });
    expect(config.apiUrl).toBe("https://api.example.test");
    expect(config.wsUrl).toBe("wss://api.example.test");
  });

  it("keeps explicit values", () => {
    const config = resolvePublicConfig({ ...empty, apiUrl: "http://a.test", wsUrl: "ws://b.test" });
    expect(config).toMatchObject({ apiUrl: "http://a.test", wsUrl: "ws://b.test" });
  });

  it("does not guess a URL in production builds or tests", () => {
    for (const nodeEnv of ["production", "test", undefined]) {
      const config = resolvePublicConfig({ ...empty, nodeEnv });
      expect(config.apiUrl).toBeUndefined();
      expect(config.wsUrl).toBeUndefined();
    }
  });

  it("maps http to ws and https to wss", () => {
    expect(wsFromApi("http://x.test")).toBe("ws://x.test");
    expect(wsFromApi("HTTPS://x.test")).toBe("wss://x.test");
    expect(wsFromApi(undefined)).toBeUndefined();
  });
});
