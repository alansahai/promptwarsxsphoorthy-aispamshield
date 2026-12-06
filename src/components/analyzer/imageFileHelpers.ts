import {
  ALLOWED_IMAGE_MIME_TYPES,
  type AllowedImageMimeType,
  MAX_IMAGE_BYTES,
} from "@/config/constants";

export interface SelectedImageData {
  base64: string;
  mimeType: AllowedImageMimeType;
  fileName: string;
  sizeBytes: number;
  previewUrl: string;
}

/**
 * Formats byte sizes as KB or MB for screenshot previews.
 */
export function formatKilobytes(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

/**
 * Validates client-side screenshot MIME type and 4 MB size limit.
 */
export function validateSelectedFile(file: File): string | null {
  if (!(ALLOWED_IMAGE_MIME_TYPES as readonly string[]).includes(file.type)) {
    return "Please choose a PNG, JPG, or WebP screenshot.";
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return "Screenshot is larger than 4 MB. Please choose a smaller image.";
  }
  return null;
}

function readFileAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") return reject(new Error("Could not read file."));
      const commaIdx = reader.result.indexOf(",");
      resolve(commaIdx >= 0 ? reader.result.slice(commaIdx + 1) : reader.result);
    };
    reader.onerror = () => reject(new Error("Could not read file."));
    reader.readAsDataURL(file);
  });
}

/**
 * Reads an image file into base64 and creates a temporary blob preview URL.
 */
export async function buildSelectedImageData(file: File): Promise<SelectedImageData> {
  const base64 = await readFileAsBase64(file);
  return {
    base64,
    mimeType: file.type as AllowedImageMimeType,
    fileName: file.name,
    sizeBytes: file.size,
    previewUrl: URL.createObjectURL(file),
  };
}
