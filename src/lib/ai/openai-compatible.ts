import type { AiAdapter, EditImageRequest, GenerateRequest, GenerateResult } from "./types";

const toSystemPrompt = (mode: GenerateRequest["mode"]) => {
  if (mode === "svg") {
    return "Return only valid SVG markup with no markdown fences.";
  }

  if (mode === "table") {
    return "Return only a semantic HTML table with thead and tbody and no markdown fences.";
  }

  if (mode === "html") {
    return "Return only a clean HTML fragment with no markdown fences.";
  }

  if (mode === "mermaid") {
    return "Return only Mermaid source with no markdown fences.";
  }

  return "Return a concise result for insertion into a document.";
};

const endpointUrl = (request: GenerateRequest, endpoint: string) =>
  request.provider.proxyPath
    ? `${request.provider.proxyPath}/${endpoint}`
    : `${request.provider.baseUrl.replace(/\/$/, "")}/${endpoint}`;

const imageEditEndpointUrl = (request: EditImageRequest, endpoint: string) =>
  request.provider.proxyPath
    ? `${request.provider.proxyPath}/${endpoint}`
    : `${request.provider.baseUrl.replace(/\/$/, "")}/${endpoint}`;

async function readErrorMessage(response: Response): Promise<string> {
  try {
    const json = await response.json();
    return json.error?.message ?? json.message ?? `AI request failed with status ${response.status}`;
  } catch {
    return `AI request failed with status ${response.status}`;
  }
}

function buildHeaders(request: GenerateRequest): Record<string, string> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json"
  };

  if (!request.provider.proxyPath) {
    headers.Authorization = `Bearer ${request.provider.apiKey}`;
  }

  return headers;
}

function buildMultipartHeaders(request: EditImageRequest): Record<string, string> {
  if (request.provider.proxyPath) {
    return {};
  }

  return {
    Authorization: `Bearer ${request.provider.apiKey}`
  };
}

async function generateImage(request: GenerateRequest): Promise<GenerateResult> {
  const response = await fetch(endpointUrl(request, "images/generations"), {
    method: "POST",
    headers: buildHeaders(request),
    body: JSON.stringify({
      model: request.model.id,
      prompt: request.prompt,
      size: "1024x1024",
      n: 1
    })
  });

  if (!response.ok) {
    throw new Error(await readErrorMessage(response));
  }

  const json = await response.json();
  const firstImage = json.data?.[0] ?? {};
  const content =
    firstImage.url ??
    (firstImage.b64_json ? `data:image/png;base64,${firstImage.b64_json}` : "");

  return {
    kind: "image",
    content,
    metadata: json
  } satisfies GenerateResult;
}

export const openAiCompatibleAdapter: AiAdapter = {
  async generate(request) {
    if (request.mode === "image") {
      return generateImage(request);
    }

    const response = await fetch(endpointUrl(request, "chat/completions"), {
      method: "POST",
      headers: buildHeaders(request),
      body: JSON.stringify({
        model: request.model.id,
        messages: [
          { role: "system", content: toSystemPrompt(request.mode) },
          { role: "user", content: request.prompt }
        ],
        temperature: 0.4
      })
    });

    if (!response.ok) {
      throw new Error(await readErrorMessage(response));
    }

    const json = await response.json();
    const content = json.choices?.[0]?.message?.content ?? "";

    return {
      kind: request.mode,
      content,
      metadata: json
    } satisfies GenerateResult;
  },

  async editImage(request) {
    const formData = new FormData();
    formData.append("model", request.model.id);
    formData.append("prompt", request.prompt);
    formData.append("size", "1024x1024");
    formData.append("image", request.image, "image.png");
    formData.append("mask", request.mask, "mask.png");

    const response = await fetch(imageEditEndpointUrl(request, "images/edits"), {
      method: "POST",
      headers: buildMultipartHeaders(request),
      body: formData
    });

    if (!response.ok) {
      throw new Error(await readErrorMessage(response));
    }

    const json = await response.json();
    const firstImage = json.data?.[0] ?? {};
    const content =
      firstImage.url ??
      (firstImage.b64_json ? `data:image/png;base64,${firstImage.b64_json}` : "");

    return {
      kind: "image",
      content,
      metadata: json
    } satisfies GenerateResult;
  }
};
