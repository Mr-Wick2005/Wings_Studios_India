import * as React from "react";

import { cn } from "@/lib/utils";
import {
  MediaPlaceholder,
  type MediaAspectRatio,
} from "./media-placeholder";
import { Skeleton } from "./skeleton";

export interface SmartImageProps
  extends Omit<React.ImgHTMLAttributes<HTMLImageElement>, "src" | "alt"> {
  /** Image URL. If empty, null, undefined, or broken, MediaPlaceholder renders automatically. */
  src?: string | null;
  /** Required accessible alt text (pass "" for purely decorative imagery). */
  alt: string;
  /** Frame aspect ratio ("16/9", "2.39/1", "4/5", "4/3", "1/1", "fill", or undefined for intrinsic sizing). */
  aspectRatio?: MediaAspectRatio;
  /** Label shown inside MediaPlaceholder when image is missing or fails. */
  placeholderLabel?: string;
  /** Compact mode for small icons/logos when falling back to MediaPlaceholder. */
  compactPlaceholder?: boolean;
  /** Object fit behavior when rendered inside an aspect-ratio frame. */
  fit?: "cover" | "contain";
  /** Eagerly loads critical above-the-fold imagery. */
  priority?: boolean;
  /** Optional className applied to the outer frame container. */
  wrapperClassName?: string;
}

const SmartImage = React.forwardRef<HTMLImageElement, SmartImageProps>(
  (
    {
      src,
      alt,
      aspectRatio,
      placeholderLabel = "Image coming soon",
      compactPlaceholder = false,
      fit = "cover",
      priority = false,
      wrapperClassName,
      className,
      style,
      onLoad,
      onError,
      ...imgProps
    },
    forwardedRef,
  ) => {
    const trimmedSrc = typeof src === "string" ? src.trim() : "";
    const [hasError, setHasError] = React.useState(false);
    const [isLoaded, setIsLoaded] = React.useState(false);
    const internalRef = React.useRef<HTMLImageElement | null>(null);

    const setRefs = React.useCallback(
      (node: HTMLImageElement | null) => {
        internalRef.current = node;
        if (typeof forwardedRef === "function") {
          forwardedRef(node);
        } else if (forwardedRef) {
          forwardedRef.current = node;
        }
      },
      [forwardedRef],
    );

    React.useEffect(() => {
      setHasError(false);
      setIsLoaded(false);

      const img = internalRef.current;
      if (img && img.complete) {
        if (img.naturalWidth > 0) {
          setIsLoaded(true);
        } else if (trimmedSrc) {
          setHasError(true);
        }
      }
    }, [trimmedSrc]);

    if (!trimmedSrc || hasError) {
      return (
        <MediaPlaceholder
          aspectRatio={aspectRatio ?? "16/9"}
          label={placeholderLabel}
          compact={compactPlaceholder}
          className={wrapperClassName ?? className}
          style={style}
        />
      );
    }

    const handleLoad = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
      setIsLoaded(true);
      onLoad?.(e);
    };

    const handleError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
      setHasError(true);
      onError?.(e);
    };

    // React 18 DOM attribute compatibility for fetchpriority
    const priorityAttr = priority
      ? ({ fetchpriority: "high" } as React.ImgHTMLAttributes<HTMLImageElement>)
      : undefined;

    // Intrinsic mode (e.g. inline navbar/footer logos with explicit h-10 w-auto)
    if (!aspectRatio) {
      return (
        <img
          ref={setRefs}
          src={trimmedSrc}
          alt={alt}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          onLoad={handleLoad}
          onError={handleError}
          style={style}
          className={cn(
            "transition-opacity duration-ui ease-cinematic",
            fit === "contain" ? "object-contain" : "object-cover",
            className,
          )}
          {...priorityAttr}
          {...imgProps}
        />
      );
    }

    const cssAspect =
      aspectRatio === "fill" ? undefined : aspectRatio.replace(":", "/");

    return (
      <div
        data-slot="smart-image"
        style={cssAspect ? { aspectRatio: cssAspect } : undefined}
        className={cn(
          "relative w-full overflow-hidden bg-surface-1",
          aspectRatio === "fill" && "h-full",
          wrapperClassName,
        )}
      >
        {!isLoaded && (
          <Skeleton className="absolute inset-0 size-full rounded-none border-0" />
        )}
        <img
          ref={setRefs}
          src={trimmedSrc}
          alt={alt}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          onLoad={handleLoad}
          onError={handleError}
          style={style}
          className={cn(
            "size-full transition-opacity duration-ui ease-cinematic",
            fit === "contain" ? "object-contain" : "object-cover",
            isLoaded ? "opacity-100" : "opacity-0",
            className,
          )}
          {...priorityAttr}
          {...imgProps}
        />
      </div>
    );
  },
);
SmartImage.displayName = "SmartImage";

export { SmartImage };
