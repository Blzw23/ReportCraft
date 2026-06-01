import { afterEach, describe, expect, it, vi } from "vitest";
import { createInpaintMaskImageData } from "./inpaint-mask";

describe("createInpaintMaskImageData", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("converts visible selection alpha into transparent edit pixels", () => {
    vi.stubGlobal(
      "ImageData",
      class {
        data: Uint8ClampedArray;
        width: number;
        height: number;

        constructor(data: Uint8ClampedArray, width: number, height: number) {
          this.data = data;
          this.width = width;
          this.height = height;
        }
      }
    );

    const source = new ImageData(
      new Uint8ClampedArray([
        0, 0, 0, 0,
        116, 86, 220, 158
      ]),
      2,
      1
    );

    const mask = createInpaintMaskImageData(source);

    expect([...mask.data]).toEqual([
      255, 255, 255, 255,
      0, 0, 0, 0
    ]);
  });
});
