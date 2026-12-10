import React from "react";
import {
  MediaPlaceholder,
  SmartImage,
  type MediaAspectRatio,
} from "./ui";

interface MediaProps {
  src?: string | null;
  alt?: string;
  aspectRatio?: MediaAspectRatio;
  placeholderLabel?: string;
  className?: string;
  style?: React.CSSProperties;
  videoProps?: React.VideoHTMLAttributes<HTMLVideoElement>;
  imgProps?: Omit<React.ImgHTMLAttributes<HTMLImageElement>, "src" | "alt">;
}

export function Media({
  src,
  alt = "",
  aspectRatio,
  placeholderLabel = "Image coming soon",
  className = "",
  style = {},
  videoProps = {},
  imgProps = {},
}: MediaProps) {
  const [videoFailed, setVideoFailed] = React.useState(false);
  const trimmed = typeof src === "string" ? src.trim() : "";
  const isVideo = Boolean(trimmed) && /\.(mp4|webm|ogg|avi|mov)$/i.test(trimmed);

  React.useEffect(() => {
    setVideoFailed(false);
  }, [trimmed]);

  if (isVideo) {
    if (videoFailed) {
      return (
        <MediaPlaceholder
          aspectRatio={aspectRatio ?? "fill"}
          label="Video coming soon"
          className={className}
          style={style}
        />
      );
    }

    return (
      <video
        src={trimmed}
        className={className}
        style={style}
        autoPlay
        muted
        loop
        playsInline
        onError={() => setVideoFailed(true)}
        {...videoProps}
      />
    );
  }

  return (
    <SmartImage
      src={trimmed}
      alt={alt}
      aspectRatio={aspectRatio}
      placeholderLabel={placeholderLabel}
      className={className}
      style={style}
      {...imgProps}
    />
  );
}
