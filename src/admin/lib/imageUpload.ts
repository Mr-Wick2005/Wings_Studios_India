import { supabase } from "@/lib/supabase/client";
import { slugify } from "./schemas";

/* ==========================================================================
   MEDIA UPLOADER — CLIENT-SIDE WEBP IMAGES & DIRECT VIDEO UPLOADS (site-media)
   - Images: compressed to WebP <= 2000px longest edge (<= 5 MB)
   - Videos: MP4, WebM, MOV uploaded directly to `site-media` (<= 50 MB)
   ========================================================================== */

const MAX_DIMENSION = 2000;
const WEBP_QUALITY = 0.86;
const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
const MAX_VIDEO_BYTES = 50 * 1024 * 1024; // 50 MB

const ALLOWED_VIDEO_MIMES = new Set([
  "video/mp4",
  "video/webm",
  "video/quicktime",
]);

export interface CompressedImageResult {
  blob: Blob;
  width: number;
  height: number;
  extension: string;
  mimeType: string;
}

function loadImageElement(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Could not decode the selected image file."));
    };
    img.src = objectUrl;
  });
}

export async function compressImageToWebP(
  file: File,
): Promise<CompressedImageResult> {
  if (!file.type.startsWith("image/")) {
    throw new Error(
      "Only image files (PNG, JPEG, WebP, AVIF, GIF, SVG) are allowed.",
    );
  }

  if (file.type === "image/svg+xml") {
    if (file.size > MAX_IMAGE_BYTES) {
      throw new Error("SVG file exceeds the 5 MB limit.");
    }
    return {
      blob: file,
      width: 0,
      height: 0,
      extension: "svg",
      mimeType: "image/svg+xml",
    };
  }

  const img = await loadImageElement(file);
  const srcWidth = img.naturalWidth || img.width;
  const srcHeight = img.naturalHeight || img.height;

  let targetWidth = srcWidth;
  let targetHeight = srcHeight;

  if (srcWidth > MAX_DIMENSION || srcHeight > MAX_DIMENSION) {
    if (srcWidth >= srcHeight) {
      targetWidth = MAX_DIMENSION;
      targetHeight = Math.max(
        1,
        Math.round((srcHeight * MAX_DIMENSION) / srcWidth),
      );
    } else {
      targetHeight = MAX_DIMENSION;
      targetWidth = Math.max(
        1,
        Math.round((srcWidth * MAX_DIMENSION) / srcHeight),
      );
    }
  }

  const canvas = document.createElement("canvas");
  canvas.width = targetWidth;
  canvas.height = targetHeight;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error(
      "Browser canvas 2D context is unavailable for WebP compression.",
    );
  }

  ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => {
        if (b) resolve(b);
        else reject(new Error("WebP encoding failed."));
      },
      "image/webp",
      WEBP_QUALITY,
    );
  });

  if (blob.size > MAX_IMAGE_BYTES) {
    throw new Error(
      `Compressed WebP image (${(blob.size / (1024 * 1024)).toFixed(2)} MB) exceeds the 5 MB limit.`,
    );
  }

  return {
    blob,
    width: targetWidth,
    height: targetHeight,
    extension: "webp",
    mimeType: "image/webp",
  };
}

export interface UploadedSiteMedia {
  publicUrl: string;
  storagePath: string;
  width: number;
  height: number;
  sizeBytes: number;
  mediaKind?: "image" | "video";
}

export async function uploadImageToSiteMedia(
  file: File,
  folder = "uploads",
): Promise<UploadedSiteMedia> {
  if (!supabase) {
    throw new Error("Supabase is not configured. Check .env.local keys.");
  }

  const compressed = await compressImageToWebP(file);
  const baseName = slugify(file.name.replace(/\.[^.]+$/, "")) || "frame";
  const uniqueSuffix = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const storagePath = `${folder}/${uniqueSuffix}-${baseName}.${compressed.extension}`;

  const { error: uploadError } = await supabase.storage
    .from("site-media")
    .upload(storagePath, compressed.blob, {
      contentType: compressed.mimeType,
      cacheControl: "31536000",
      upsert: false,
    });

  if (uploadError) {
    throw new Error(
      uploadError.message || "Failed to upload image to site-media.",
    );
  }

  const { data } = supabase.storage
    .from("site-media")
    .getPublicUrl(storagePath);

  return {
    publicUrl: data.publicUrl,
    storagePath,
    width: compressed.width,
    height: compressed.height,
    sizeBytes: compressed.blob.size,
    mediaKind: "image",
  };
}

export async function uploadVideoToSiteMedia(
  file: File,
  folder = "videos",
): Promise<UploadedSiteMedia> {
  if (!supabase) {
    throw new Error("Supabase is not configured. Check .env.local keys.");
  }

  const mime = file.type || "video/mp4";
  if (!ALLOWED_VIDEO_MIMES.has(mime)) {
    throw new Error("Only MP4, WebM, and MOV video files are supported.");
  }

  if (file.size > MAX_VIDEO_BYTES) {
    throw new Error(
      `Video file (${(file.size / (1024 * 1024)).toFixed(1)} MB) exceeds the 50 MB limit.`,
    );
  }

  const ext =
    mime === "video/webm" ? "webm" : mime === "video/quicktime" ? "mov" : "mp4";
  const baseName = slugify(file.name.replace(/\.[^.]+$/, "")) || "clip";
  const uniqueSuffix = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const storagePath = `${folder}/${uniqueSuffix}-${baseName}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from("site-media")
    .upload(storagePath, file, {
      contentType: mime,
      cacheControl: "31536000",
      upsert: false,
    });

  if (uploadError) {
    throw new Error(
      uploadError.message || "Failed to upload video to site-media.",
    );
  }

  const { data } = supabase.storage
    .from("site-media")
    .getPublicUrl(storagePath);

  return {
    publicUrl: data.publicUrl,
    storagePath,
    width: 0,
    height: 0,
    sizeBytes: file.size,
    mediaKind: "video",
  };
}

/**
 * Best-effort cleanup of an uploaded object in `site-media` when an admin
 * replaces or removes a previously uploaded storage file.
 */
export async function removeSiteMediaByPublicUrl(url: string): Promise<void> {
  if (!supabase || !url) return;
  const marker = "/storage/v1/object/public/site-media/";
  const idx = url.indexOf(marker);
  if (idx === -1) return;

  const storagePath = decodeURIComponent(url.slice(idx + marker.length));
  if (!storagePath) return;

  await supabase.storage.from("site-media").remove([storagePath]);
}
