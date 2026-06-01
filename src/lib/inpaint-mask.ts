export function createInpaintMaskImageData(selectionOverlay: ImageData): ImageData {
  const output = new Uint8ClampedArray(selectionOverlay.data.length);

  for (let index = 0; index < selectionOverlay.data.length; index += 4) {
    const isSelectedForEdit = selectionOverlay.data[index + 3] > 0;

    output[index] = isSelectedForEdit ? 0 : 255;
    output[index + 1] = isSelectedForEdit ? 0 : 255;
    output[index + 2] = isSelectedForEdit ? 0 : 255;
    output[index + 3] = isSelectedForEdit ? 0 : 255;
  }

  return new ImageData(output, selectionOverlay.width, selectionOverlay.height);
}
