const MAX_FILE_SIZE = 100 * 1024 * 1024; // 100MB

const ACCEPTED_VIDEO_TYPES = [
  "video/mp4",
  "video/quicktime",
  "video/webm",
];

const ACCEPTED_IMAGE_TYPES = [
  "image/png",
  "image/jpeg",
  "image/webp",
];

export type MediaType = "video" | "image";

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

export function validateFile(
  file: File,
  expectedType: MediaType
): ValidationResult {
  // Size check
  if (file.size > MAX_FILE_SIZE) {
    const sizeMB = Math.round(file.size / 1024 / 1024);
    return {
      valid: false,
      error: `Ficheiro demasiado grande (${sizeMB}MB). Máximo: 100MB.`,
    };
  }

  // Type check
  const acceptedTypes =
    expectedType === "video" ? ACCEPTED_VIDEO_TYPES : ACCEPTED_IMAGE_TYPES;

  if (!acceptedTypes.includes(file.type)) {
    const formats =
      expectedType === "video" ? "MP4, MOV, WebM" : "PNG, JPG, WebP";
    return {
      valid: false,
      error: `Formato não suportado (${file.type || "desconhecido"}). Aceites: ${formats}.`,
    };
  }

  return { valid: true };
}

export function getAcceptString(type: MediaType): string {
  if (type === "video") {
    return "video/mp4,video/quicktime,video/webm";
  }
  return "image/png,image/jpeg,image/webp";
}
