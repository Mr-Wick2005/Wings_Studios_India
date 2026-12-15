import { useId, useRef, useState } from "react";
import { Film, ImagePlus, RefreshCw, Trash2, Upload } from "lucide-react";

import {
  removeSiteMediaByPublicUrl,
  uploadImageToSiteMedia,
  uploadVideoToSiteMedia,
} from "../lib/imageUpload";
import { resolveVideoPosterUrl } from "@/lib/assets/manifest";
import {
  Button,
  Input,
  SmartImage,
  toast,
  type MediaAspectRatio,
} from "@/components/ui";

export interface MediaUploadFieldProps {
  label: string;
  folder: string;
  /** "video" restricts to MP4/WebM/MOV; "image" restricts to images; "any" allows both */
  accept?: "video" | "image" | "any";
  url: string;
  posterUrl?: string;
  onUrlChange: (url: string, detectedKind?: "image" | "video") => void;
  aspectRatio?: MediaAspectRatio;
  helperText?: string;
  error?: string;
}

const VIDEO_EXT_RE = /\.(mp4|webm|mov|m4v)(\?.*)?$/i;

export function isVideoUrl(url: string): boolean {
  return VIDEO_EXT_RE.test(url.trim());
}

export function MediaUploadField({
  label,
  folder,
  accept = "video",
  url,
  posterUrl,
  onUrlChange,
  aspectRatio = "16/9",
  helperText,
  error,
}: MediaUploadFieldProps) {
  const inputId = useId();
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [metaNote, setMetaNote] = useState("");

  const trimmed = url.trim();
  const hasMedia = Boolean(trimmed);
  const showingVideo =
    accept === "video" || (accept === "any" && isVideoUrl(trimmed));

  const acceptAttr =
    accept === "video"
      ? "video/mp4,video/webm,video/quicktime"
      : accept === "image"
        ? "image/jpeg,image/png,image/webp,image/avif,image/gif,image/svg+xml"
        : "image/jpeg,image/png,image/webp,image/avif,video/mp4,video/webm,video/quicktime";

  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setUploading(true);
    const previousUrl = url;
    try {
      const isVid = file.type.startsWith("video/");
      const uploaded = isVid
        ? await uploadVideoToSiteMedia(file, folder)
        : await uploadImageToSiteMedia(file, folder);

      onUrlChange(uploaded.publicUrl, isVid ? "video" : "image");

      const sizeLabel =
        uploaded.sizeBytes >= 1024 * 1024
          ? `${(uploaded.sizeBytes / (1024 * 1024)).toFixed(2)} MB`
          : `${Math.max(1, Math.round(uploaded.sizeBytes / 1024))} KB`;

      setMetaNote(
        isVid
          ? `Uploaded Video · ${sizeLabel}`
          : `Compressed WebP · ${sizeLabel}`,
      );
      toast.success(
        isVid ? "Video uploaded to site-media" : "Image uploaded to site-media",
        { description: `${sizeLabel} ready on CDN.` },
      );

      if (previousUrl && previousUrl !== uploaded.publicUrl) {
        void removeSiteMediaByPublicUrl(previousUrl);
      }
    } catch (err) {
      toast.error("Media upload failed", {
        description:
          err instanceof Error ? err.message : "Could not upload media.",
      });
    } finally {
      setUploading(false);
    }
  };

  const handleRemove = () => {
    const previousUrl = url;
    onUrlChange("");
    setMetaNote("");
    if (previousUrl) {
      void removeSiteMediaByPublicUrl(previousUrl);
    }
    toast.info("Media cleared");
  };

  return (
    <div className="flex flex-col gap-3 rounded-sm border border-border bg-surface-1 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="font-display text-sm font-medium text-foreground">
            {label}
          </span>
          {helperText && (
            <p className="font-sans text-xs text-ink-muted">{helperText}</p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            id={inputId}
            ref={fileRef}
            type="file"
            accept={acceptAttr}
            onChange={handleFileChange}
            className="sr-only"
          />
          <Button
            type="button"
            variant={hasMedia ? "outline" : "secondary"}
            size="sm"
            isLoading={uploading}
            onClick={() => fileRef.current?.click()}
          >
            {hasMedia ? (
              <RefreshCw />
            ) : accept === "video" ? (
              <Film />
            ) : accept === "image" ? (
              <ImagePlus />
            ) : (
              <Upload />
            )}
            {hasMedia
              ? "Replace File"
              : accept === "video"
                ? "Upload Video (MP4/WebM)"
                : accept === "any"
                  ? "Upload Photo or Video"
                  : "Upload Image"}
          </Button>

          {hasMedia && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleRemove}
              className="text-destructive hover:text-destructive"
            >
              <Trash2 />
              Clear
            </Button>
          )}
        </div>
      </div>

      {hasMedia && (
        <div className="max-w-md overflow-hidden rounded-xs border border-border bg-black">
          {showingVideo ? (
            <video
              src={trimmed}
              poster={resolveVideoPosterUrl(posterUrl) || undefined}
              controls
              muted
              playsInline
              preload="metadata"
              className="aspect-video w-full object-cover"
            />
          ) : (
            <SmartImage
              src={trimmed}
              alt={label}
              aspectRatio={aspectRatio}
            />
          )}
        </div>
      )}

      {metaNote && (
        <span className="font-mono text-[11px] text-success">{metaNote}</span>
      )}

      <div className="flex flex-col gap-1">
        <label className="font-sans text-xs font-medium text-ink-secondary">
          Media URL / Path
        </label>
        <Input
          inputSize="sm"
          value={url}
          onChange={(e) =>
            onUrlChange(
              e.target.value,
              isVideoUrl(e.target.value) ? "video" : "image",
            )
          }
          placeholder={
            accept === "video"
              ? "/assets/background_video.mp4 or uploaded video URL"
              : "/assets/... or uploaded photo/video URL"
          }
          aria-invalid={Boolean(error)}
        />
        {error && <p className="text-xs text-destructive">{error}</p>}
      </div>
    </div>
  );
}
