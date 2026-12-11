import { useId, useRef, useState } from "react";
import { ImagePlus, RefreshCw, Trash2 } from "lucide-react";

import {
  removeSiteMediaByPublicUrl,
  uploadImageToSiteMedia,
} from "../lib/imageUpload";
import {
  Button,
  Input,
  SmartImage,
  toast,
  type MediaAspectRatio,
} from "@/components/ui";

interface ImageUploadFieldProps {
  label: string;
  folder: string;
  url: string;
  alt: string;
  onUrlChange: (url: string) => void;
  onAltChange: (alt: string) => void;
  aspectRatio?: MediaAspectRatio;
  urlError?: string;
  altError?: string;
  helperText?: string;
}

export function ImageUploadField({
  label,
  folder,
  url,
  alt,
  onUrlChange,
  onAltChange,
  aspectRatio = "16/9",
  urlError,
  altError,
  helperText,
}: ImageUploadFieldProps) {
  const fileInputId = useId();
  const altInputId = useId();
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [compressionMeta, setCompressionMeta] = useState<string>("");

  const hasImage = Boolean(url.trim());

  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setUploading(true);
    const previousUrl = url;
    try {
      const uploaded = await uploadImageToSiteMedia(file, folder);
      onUrlChange(uploaded.publicUrl);

      if (!alt.trim()) {
        const inferred = file.name
          .replace(/\.[^.]+$/, "")
          .replace(/[-_]+/g, " ")
          .trim();
        if (inferred) {
          onAltChange(inferred);
        }
      }

      const kb = Math.max(1, Math.round(uploaded.sizeBytes / 1024));
      const dims =
        uploaded.width > 0 ? `${uploaded.width}×${uploaded.height} · ` : "";
      setCompressionMeta(`Compressed WebP · ${dims}${kb} KB`);
      toast.success("Image compressed to WebP & uploaded", {
        description: `${dims}${kb} KB saved to site-media.`,
      });

      if (previousUrl && previousUrl !== uploaded.publicUrl) {
        void removeSiteMediaByPublicUrl(previousUrl);
      }
    } catch (err) {
      toast.error("Image upload failed", {
        description:
          err instanceof Error ? err.message : "Could not upload image.",
      });
    } finally {
      setUploading(false);
    }
  };

  const handleRemove = async () => {
    const previousUrl = url;
    onUrlChange("");
    setCompressionMeta("");
    if (previousUrl) {
      void removeSiteMediaByPublicUrl(previousUrl);
    }
    toast.info("Image removed — placeholder restored");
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
            id={fileInputId}
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif,image/gif,image/svg+xml"
            onChange={handleFileChange}
            className="sr-only"
          />

          <Button
            type="button"
            variant={hasImage ? "outline" : "secondary"}
            size="sm"
            isLoading={uploading}
            onClick={() => fileRef.current?.click()}
          >
            {hasImage ? <RefreshCw /> : <ImagePlus />}
            {hasImage ? "Replace Image" : "Upload WebP"}
          </Button>

          {hasImage && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleRemove}
              className="text-destructive hover:text-destructive"
            >
              <Trash2 />
              Remove
            </Button>
          )}
        </div>
      </div>

      {/* Live Preview — SmartImage automatically renders MediaPlaceholder when url is empty */}
      <div className="max-w-md overflow-hidden rounded-xs border border-border">
        <SmartImage
          src={url}
          alt={alt || label}
          aspectRatio={aspectRatio}
          placeholderLabel="Image coming soon"
        />
      </div>

      {compressionMeta && (
        <span className="font-mono text-[11px] text-success">
          {compressionMeta}
        </span>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="flex flex-col gap-1">
          <label
            htmlFor={altInputId}
            className="font-sans text-xs font-medium text-foreground"
          >
            Alt Text {hasImage ? "*" : "(required when image is set)"}
          </label>
          <Input
            id={altInputId}
            inputSize="sm"
            value={alt}
            onChange={(e) => onAltChange(e.target.value)}
            placeholder="Describe the frame for accessibility & SEO"
            aria-invalid={Boolean(altError)}
          />
          {altError && <p className="text-xs text-destructive">{altError}</p>}
        </div>

        <div className="flex flex-col gap-1">
          <label className="font-sans text-xs font-medium text-ink-secondary">
            Image URL / Path
          </label>
          <Input
            inputSize="sm"
            value={url}
            onChange={(e) => onUrlChange(e.target.value)}
            placeholder="/assets/... or uploaded site-media URL"
            aria-invalid={Boolean(urlError)}
          />
          {urlError && <p className="text-xs text-destructive">{urlError}</p>}
        </div>
      </div>
    </div>
  );
}
