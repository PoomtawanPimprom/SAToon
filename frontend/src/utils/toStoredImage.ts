import type { UploadFile } from "antd/es/upload/interface";
import { readFileAsDataUrl } from "./readFileAsDataUrl";

const JPEG_QUALITY = 0.85;

const loadImage = (source: string): Promise<HTMLImageElement> =>
  new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("not an image"));
    image.src = source;
  });

/**
 * Turns a chosen file into the data URL that the API stores: a JPEG of at most
 * `maxWidth` pixels wide. The thumbnails of antd are too small to read. A
 * picture that was stored before stays as it is.
 */
export async function toStoredImage(
  file: UploadFile,
  maxWidth: number,
): Promise<string> {
  if (!file.originFileObj) {
    return file.url ?? "";
  }
  const original = await readFileAsDataUrl(file.originFileObj);
  const image = await loadImage(original);
  const scale = Math.min(1, maxWidth / image.naturalWidth);

  const canvas = document.createElement("canvas");
  canvas.width = Math.round(image.naturalWidth * scale);
  canvas.height = Math.round(image.naturalHeight * scale);
  const context = canvas.getContext("2d");
  if (!context) {
    return original;
  }
  // JPEG has no transparency; without this it would turn black.
  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(image, 0, 0, canvas.width, canvas.height);

  // Browsers answer "data:," for a canvas that is too tall for them.
  const stored = canvas.toDataURL("image/jpeg", JPEG_QUALITY);
  return stored.startsWith("data:image/") ? stored : original;
}
