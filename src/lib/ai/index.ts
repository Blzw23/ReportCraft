import type { AiProvider } from "../../types";
import { anthropicAdapter } from "./anthropic";
import { openAiCompatibleAdapter } from "./openai-compatible";
import type { AiAdapter } from "./types";

export function getAdapter(provider: AiProvider): AiAdapter {
  if (provider.transport === "anthropic") {
    return anthropicAdapter;
  }

  return openAiCompatibleAdapter;
}
