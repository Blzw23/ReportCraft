import type { AiModel, AiProvider } from "../types";

type EnvMap = Record<string, string | undefined>;

const inferCapabilities = (modelId: string): AiModel["capabilities"] => {
  if (modelId.includes("image") || modelId.includes("seedream")) {
    return ["image", "html"];
  }

  return ["text", "svg", "html", "table", "mermaid"];
};

const parseModels = (raw: string | undefined): AiModel[] => {
  if (!raw) {
    return [];
  }

  return raw
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean)
    .map((id) => ({
      id,
      label: id,
      capabilities: inferCapabilities(id)
    }));
};

export function parseSeededProviders(env: EnvMap): AiProvider[] {
  const indices = new Set<number>();

  Object.keys(env).forEach((key) => {
    const match = key.match(/^VITE_PROVIDER_(\d+)_ID$/);
    if (match) {
      indices.add(Number(match[1]));
    }
  });

  return [...indices]
    .sort((a, b) => a - b)
    .map<AiProvider | null>((index) => {
      const prefix = `VITE_PROVIDER_${index}_`;
      const id = env[`${prefix}ID`]?.trim();
      const name = env[`${prefix}NAME`]?.trim();

      if (!id || !name) {
        return null;
      }

      return {
        id,
        name,
        baseUrl: "",
        apiKey: "",
        transport: "openai",
        proxyPath: `/api/provider-${index}`,
        models: parseModels(env[`${prefix}MODELS`])
      };
    })
    .filter((provider): provider is AiProvider => provider !== null);
}
