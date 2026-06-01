import { afterEach, describe, expect, it, vi } from "vitest";
import { openAiCompatibleAdapter } from "./openai-compatible";
import type { AiProvider } from "../../types";

const provider: AiProvider = {
  id: "gateway",
  name: "Gateway",
  baseUrl: "https://example.com/llm/1",
  apiKey: "secret",
  transport: "openai",
  proxyPath: "/api/provider-1",
  models: []
};

describe("openAiCompatibleAdapter", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("uses image generation endpoint for image mode and returns a data url", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        data: [{ b64_json: "abc123" }]
      })
    });
    vi.stubGlobal("fetch", fetchMock);

    const result = await openAiCompatibleAdapter.generate({
      provider,
      model: { id: "gpt-image-2", label: "gpt-image-2", capabilities: ["image"] },
      mode: "image",
      prompt: "draw a diagram"
    });

    expect(fetchMock).toHaveBeenCalledWith(
      "/api/provider-1/images/generations",
      expect.objectContaining({
        method: "POST",
        body: expect.stringContaining("\"prompt\":\"draw a diagram\"")
      })
    );
    expect(result).toMatchObject({
      kind: "image",
      content: "data:image/png;base64,abc123"
    });
  });

  it("includes upstream error messages when requests fail", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 400,
        json: async () => ({
          error: { message: "The requested operation is unsupported." }
        })
      })
    );

    await expect(
      openAiCompatibleAdapter.generate({
        provider,
        model: { id: "gpt-image-2", label: "gpt-image-2", capabilities: ["image"] },
        mode: "image",
        prompt: "draw"
      })
    ).rejects.toThrow("The requested operation is unsupported.");
  });

  it("sends multipart image edits to the edits endpoint", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        data: [{ url: "https://example.com/edited.png" }]
      })
    });
    vi.stubGlobal("fetch", fetchMock);

    const result = await openAiCompatibleAdapter.editImage?.({
      provider,
      model: { id: "gpt-image-2", label: "gpt-image-2", capabilities: ["image"] },
      image: new Blob(["image"], { type: "image/png" }),
      mask: new Blob(["mask"], { type: "image/png" }),
      prompt: "redraw the selected area"
    });

    expect(fetchMock).toHaveBeenCalledWith(
      "/api/provider-1/images/edits",
      expect.objectContaining({
        method: "POST",
        body: expect.any(FormData)
      })
    );
    expect(result).toMatchObject({
      kind: "image",
      content: "https://example.com/edited.png"
    });
  });
});
