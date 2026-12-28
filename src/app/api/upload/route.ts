import { NextResponse } from "next/server";

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
]);

export async function POST(req: Request) {
  try {
    const apiKey =
      process.env.IMGBB_API_KEY || process.env.NEXT_PUBLIC_IMGBB_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "ImgBB API key is not configured in .env." },
        { status: 500 }
      );
    }

    const formData = await req.formData().catch(() => null);
    const file = formData?.get("image");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "No image file provided." },
        { status: 400 }
      );
    }

    if (file.size === 0 || file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: "Image file size must be between 1 byte and 5MB." },
        { status: 400 }
      );
    }

    if (!ALLOWED_TYPES.has(file.type)) {
      return NextResponse.json(
        { error: "Unsupported image format. Please use JPG, PNG, WebP, or GIF." },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const base64Image = Buffer.from(arrayBuffer).toString("base64");

    const imgbbBody = new FormData();
    imgbbBody.append("image", base64Image);
    imgbbBody.append("name", file.name.replace(/\.[^.]+$/, ""));

    const response = await fetch(
      `https://api.imgbb.com/1/upload?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        body: imgbbBody,
      }
    );

    const data = await response.json().catch(() => null);

    if (!response.ok || !data?.success) {
      return NextResponse.json(
        {
          error:
            data?.error?.message || "Failed to upload image to ImgBB.",
        },
        { status: response.ok ? 502 : response.status }
      );
    }

    return NextResponse.json({
      success: true,
      url: data.data.display_url || data.data.url,
      deleteUrl: data.data.delete_url || null,
    });
  } catch (err: unknown) {
    console.error("ImgBB upload error:", err);
    const message =
      err instanceof Error ? err.message : "Unexpected upload error.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
