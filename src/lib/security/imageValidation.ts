import {
  ALLOWED_IMAGE_MIME_TYPES,
  type AllowedImageMimeType,
  MAX_IMAGE_BYTES,
} from "@/config/constants";

export interface ImageValidationSuccess {
  valid: true;
  mimeType: AllowedImageMimeType;
  bytes: Uint8Array;
  byteLength: number;
}

export interface ImageValidationFailure {
  valid: false;
  error: string;
}

export type ImageValidationResult = ImageValidationSuccess | ImageValidationFailure;

const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a] as const;
const JPEG_SIGNATURE = [0xff, 0xd8, 0xff] as const;
const RIFF_SIGNATURE = [0x52, 0x49, 0x46, 0x46] as const;
const WEBP_SIGNATURE = [0x57, 0x45, 0x42, 0x50] as const;

function matchesBytes(bytes: Uint8Array, offset: number, expected: readonly number[]): boolean {
  if (bytes.length < offset + expected.length) {
    return false;
  }
  return expected.every((value, idx) => bytes[offset + idx] === value);
}

/**
 * Inspects file magic bytes to identify the true image format regardless of file extension or declared MIME.
 */
export function detectImageMimeFromMagicBytes(bytes: Uint8Array): AllowedImageMimeType | null {
  if (matchesBytes(bytes, 0, PNG_SIGNATURE)) {
    return "image/png";
  }
  if (matchesBytes(bytes, 0, JPEG_SIGNATURE)) {
    return "image/jpeg";
  }
  if (matchesBytes(bytes, 0, RIFF_SIGNATURE) && matchesBytes(bytes, 8, WEBP_SIGNATURE)) {
    return "image/webp";
  }
  return null;
}

function decodeBase64Image(rawBase64: string): Uint8Array | null {
  const cleaned = rawBase64.replace(/^data:[^;]+;base64,/, "").replace(/\s+/g, "");
  if (cleaned.length === 0 || !/^[A-Za-z0-9+/]+={0,2}$/.test(cleaned)) {
    return null;
  }
  try {
    const buffer = Buffer.from(cleaned, "base64");
    return buffer.length > 0 ? new Uint8Array(buffer) : null;
  } catch {
    return null;
  }
}

function verifyDecodedImageBytes(
  bytes: Uint8Array,
  declaredMime: AllowedImageMimeType,
): ImageValidationResult {
  if (bytes.byteLength > MAX_IMAGE_BYTES) {
    return { valid: false, error: "Screenshot exceeds the 4 MB size limit." };
  }
  const detectedMime = detectImageMimeFromMagicBytes(bytes);
  if (!detectedMime) {
    return { valid: false, error: "File signature is not a valid PNG, JPG, or WebP image." };
  }
  if (detectedMime !== declaredMime) {
    return { valid: false, error: "File contents do not match the declared image type." };
  }
  return { valid: true, mimeType: detectedMime, bytes, byteLength: bytes.byteLength };
}

/**
 * Validates an uploaded screenshot by checking declared MIME, decoded byte size (<= 4 MB),
 * and verifying magic bytes match the declared format.
 */
export function validateImageUpload(
  rawBase64: string,
  declaredMime: string,
): ImageValidationResult {
  if (!(ALLOWED_IMAGE_MIME_TYPES as readonly string[]).includes(declaredMime)) {
    return { valid: false, error: "Only PNG, JPG, and WebP screenshots are supported." };
  }

  const bytes = decodeBase64Image(rawBase64);
  if (!bytes) {
    return { valid: false, error: "The uploaded screenshot data could not be decoded." };
  }

  return verifyDecodedImageBytes(bytes, declaredMime as AllowedImageMimeType);
}
