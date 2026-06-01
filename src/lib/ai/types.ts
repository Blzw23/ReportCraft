import type { AiCapability, AiModel, AiProvider } from "../../types";

export type GenerateRequest = {
  provider: AiProvider;
  model: AiModel;
  mode: AiCapability;
  prompt: string;
};

export type GenerateResult = {
  kind: AiCapability;
  content: string;
  metadata?: Record<string, unknown>;
};

export type EditImageRequest = {
  provider: AiProvider;
  model: AiModel;
  image: Blob;
  mask: Blob;
  prompt: string;
};

export interface AiAdapter {
  generate(request: GenerateRequest): Promise<GenerateResult>;
  editImage?(request: EditImageRequest): Promise<GenerateResult>;
}
