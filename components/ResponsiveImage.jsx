"use client";
import Image from "next/image";
import { useState } from "react";
import { canOptimizeImage } from "../image-config.mjs";
export default function ResponsiveImage({
  src,
  alt = "",
  sizes = "(max-width: 767px) 50vw, (max-width: 1199px) 25vw, 20vw",
  fill = false,
  width = 1600,
  height = 1067,
  style,
  ...props
}) {
  const [fallback, setFallback] = useState(false);
  if (!src) return null;
  return (
    <Image
      src={src}
      alt={alt}
      sizes={sizes}
      quality={85}
      {...(fill ? { fill: true } : { width, height })}
      style={{ objectFit: "cover", ...style }}
      {...props}
      unoptimized={fallback || !canOptimizeImage(src)}
      onError={() => setFallback(true)}
    />
  );
}
