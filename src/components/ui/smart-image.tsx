import * as React from "react";

import { resolveStudioImage } from "@/lib/assets/manifest";
import { cn } from "@/lib/utils";
import {
  MediaPlaceholder,
  type MediaAspectRatio,
} from "./media-placeholder";
import { Skeleton } from "./skeleton";

export interface SmartImageProps
  extends Omit<React.ImgHTMLAttributes<HTMLImageElement>, "src" | "alt"> {
  src?: string | null;
  alt: string;
  aspectRatio?: MediaAspectRatio | "native";
  placeholderLabel?: string;
  compactPlaceholder?: boolean;
  fit?: "cover" | "contain";
  /** Set true ONLY for above-the-fold hero/LCP imagery. Below-fold images stay lazy-loaded. */
  priority?: boolean;
  wrapperClassName?: string;
}

const SmartImage = React.forwardRef<HTMLImageElement, SmartImageProps>(
  (
    {
      src,
      alt,
      aspectRatio,
      placeholderLabel = "Frame reserved in studio archive",
      compactPlaceholder = false,
      fit = "cover",
      priority = false,
      wrapperClassName,
      className,
      style,
      width,
      height,
      loading,
      decoding,
      onLoad,
      onError,
      ...imgProps
    },
    forwardedRef,
  ) => {
    const trimmedSrc = typeof src === "string" ? src.trim() : "";
    const manifestEntry = React.useMemo(
      () => resolveStudioImage(trimmedSrc),
      [trimmedSrc],
    );

    const canonicalSrc = manifestEntry ? manifestEntry.fallbackSrc : trimmedSrc;
    const avifSrc = manifestEntry?.avifSrc;
    const webpSrc = manifestEntry?.webpSrc;
    const intrinsicWidth = width ?? manifestEntry?.width;
    const intrinsicHeight = height ?? manifestEntry?.height;

    const isVerifiedPriority = Boolean(manifestEntry && priority);

    const [hasError, setHasError] = React.useState(false);
    const [isLoaded, setIsLoaded] = React.useState(isVerifiedPriority);
    const internalRef = React.useRef<HTMLImageElement | null>(null);
    const prevSrcRef = React.useRef<string>(canonicalSrc);

    if (prevSrcRef.current !== canonicalSrc) {
      prevSrcRef.current = canonicalSrc;
      if (hasError) setHasError(false);
      setIsLoaded(Boolean(manifestEntry && priority));
    }

    const syncCompleteState = React.useCallback(
      (img: HTMLImageElement | null) => {
        if (!img) return;
        if (priority) {
          img.setAttribute("fetchpriority", "high");
        } else {
          img.removeAttribute("fetchpriority");
        }
        if (img.complete) {
          if (img.naturalWidth > 0) {
            setIsLoaded(true);
          } else if (canonicalSrc) {
            setHasError(true);
          }
        }
      },
      [canonicalSrc, priority],
    );

    const setRefs = React.useCallback(
      (node: HTMLImageElement | null) => {
        internalRef.current = node;
        if (typeof forwardedRef === "function") {
          forwardedRef(node);
        } else if (forwardedRef) {
          forwardedRef.current = node;
        }
        syncCompleteState(node);
      },
      [forwardedRef, syncCompleteState],
    );

    React.useLayoutEffect(() => {
      syncCompleteState(internalRef.current);
    }, [canonicalSrc, syncCompleteState]);

    if (!canonicalSrc || hasError) {
      const fallbackRatio: MediaAspectRatio =
        aspectRatio === "native"
          ? (manifestEntry?.nativeAspect ?? "16/9")
          : (aspectRatio ?? "16/9");

      return (
        <MediaPlaceholder
          aspectRatio={fallbackRatio}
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

    const mergedImgStyle: React.CSSProperties = {
      ...(manifestEntry && fit === "cover"
        ? { objectPosition: manifestEntry.objectPosition }
        : undefined),
      ...style,
    };

    // Strict lazy-loading for all below-fold media; eager only when `priority` is true.
    const loadingMode = loading ?? (priority ? "eager" : "lazy");
    const decodingMode = decoding ?? (priority ? "sync" : "async");

    if (!aspectRatio) {
      const imgNode = (
        <img
          ref={setRefs}
          src={canonicalSrc}
          alt={alt}
          width={intrinsicWidth}
          height={intrinsicHeight}
          loading={loadingMode}
          decoding={decodingMode}
          onLoad={handleLoad}
          onError={handleError}
          style={mergedImgStyle}
          className={cn(
            "transition-opacity duration-ui ease-cinematic",
            fit === "contain" ? "object-contain" : "object-cover",
            className,
          )}
          {...imgProps}
        />
      );

      if (!avifSrc && !webpSrc) return imgNode;

      return (
        <picture className="inline-flex shrink-0">
          {avifSrc && <source srcSet={avifSrc} type="image/avif" />}
          {webpSrc && <source srcSet={webpSrc} type="image/webp" />}
          {imgNode}
        </picture>
      );
    }

    const cssAspect =
      aspectRatio === "fill"
        ? undefined
        : aspectRatio === "native"
          ? (manifestEntry?.nativeAspect ?? "16/9")
          : aspectRatio.replace(":", "/");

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
        <picture className="block size-full">
          {avifSrc && <source srcSet={avifSrc} type="image/avif" />}
          {webpSrc && <source srcSet={webpSrc} type="image/webp" />}
          <img
            ref={setRefs}
            src={canonicalSrc}
            alt={alt}
            width={intrinsicWidth}
            height={intrinsicHeight}
            loading={loadingMode}
            decoding={decodingMode}
            onLoad={handleLoad}
            onError={handleError}
            style={mergedImgStyle}
            className={cn(
              "size-full transition-opacity duration-ui ease-cinematic",
              fit === "contain" ? "object-contain" : "object-cover",
              isLoaded ? "opacity-100" : "opacity-0",
              className,
            )}
            {...imgProps}
          />
        </picture>
      </div>
    );
  },
);
SmartImage.displayName = "SmartImage";

export { SmartImage };
