import React from "react";
import { SmartImage } from "../ui";

export function ImageWithFallback(
  props: React.ImgHTMLAttributes<HTMLImageElement>,
) {
  const { src, alt = "", ...rest } = props;
  return <SmartImage src={src} alt={alt} {...rest} />;
}
