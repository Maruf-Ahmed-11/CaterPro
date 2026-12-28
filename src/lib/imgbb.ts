export const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
export const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/jpg",
];

/**
 * Validates and uploads an image File to ImgBB through the server
 * proxy (/api/upload) and returns the hosted image URL string.
 */
export async function uploadImageToImgBB(file: File): Promise<string> {
  if (!file) {
    throw new Error("No image file selected.");
  }

  if (file.size > MAX_IMAGE_SIZE) {
    throw new Error("Image file size must be less than 5MB.");
  }

  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    throw new Error("Unsupported image format. Please use JPG, PNG, WebP, or GIF.");
  }

  const formData = new FormData();
  formData.append("image", file);

  const response = await fetch("/api/upload", {
    method: "POST",
    body: formData,
  });

  const data = await response.json().catch(() => null);

  if (!response.ok || !data?.url) {
    throw new Error(data?.error || "Failed to upload image to ImgBB.");
  }

  return data.url as string;
}
