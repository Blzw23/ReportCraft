import { describe, expect, it } from "vitest";
import { parseSeededProviders } from "./env";

describe("parseSeededProviders", () => {
  it("parses seeded providers from vite-style env variables", () => {
    const providers = parseSeededProviders({
      VITE_PROVIDER_1_ID: "gateway",
      VITE_PROVIDER_1_NAME: "Gateway",
      VITE_PROVIDER_1_MODELS: "kimi-k2.6-ali,gpt-image-2",
      VITE_PROVIDER_2_ID: "deepseek",
      VITE_PROVIDER_2_NAME: "DeepSeek",
      VITE_PROVIDER_2_MODELS: "deepseek-chat,deepseek-reasoner"
    });

    expect(providers).toHaveLength(2);
    expect(providers[0]).toMatchObject({
      id: "gateway",
      name: "Gateway",
      baseUrl: "",
      apiKey: "",
      proxyPath: "/api/provider-1"
    });
    expect(providers[0].models.map((model) => model.id)).toEqual([
      "kimi-k2.6-ali",
      "gpt-image-2"
    ]);
    expect(providers[1]).toMatchObject({
      id: "deepseek",
      name: "DeepSeek",
      baseUrl: "",
      apiKey: "",
      proxyPath: "/api/provider-2"
    });
    expect(providers[1].models.map((model) => model.id)).toEqual([
      "deepseek-chat",
      "deepseek-reasoner"
    ]);
  });
});
