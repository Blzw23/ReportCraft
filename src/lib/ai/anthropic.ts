import type { AiAdapter, GenerateRequest, GenerateResult } from "./types";

const toSystemPrompt = (mode: GenerateRequest["mode"]) => {
  if (mode === "svg") {
    return "Return only valid SVG markup. No markdown fences.";
  }

  if (mode === "table") {
    return "Return only semantic HTML table markup. No markdown fences.";
  }

  if (mode === "html") {
    return "Return only an HTML fragment. No markdown fences.";
  }

  if (mode === "mermaid") {
    return "Return only Mermaid syntax. No markdown fences.";
  }

  return "Return concise content suitable for insertion into a document.";
};

export const anthropicAdapter: AiAdapter = {
  async generate(request) {
    const response = await fetch(`${request.provider.baseUrl.replace(/\/$/, "")}/messages`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": request.provider.apiKey,
        "anthropic-version": "2023-06-01"
      },
      body: JSON.stringify({
        model: request.model.id,
        max_tokens: 1600,
        system: toSystemPrompt(request.mode),
        messages: [{ role: "user", content: request.prompt }]
      })
    });

    if (!response.ok) {
      throw new Error(`AI request failed with status ${response.status}`);
    }

    const json = await response.json();
    const content = json.content?.[0]?.text ?? "";

    return {
      kind: request.mode,
      content,
      metadata: json
    } satisfies GenerateResult;
  }
};
