"use client";

import Image from "next/image";
import { type CSSProperties, useState } from "react";
import type { Photo } from "@/data/portfolio";

export default function PortfolioImage({ image, sizes, eager = false, style }: {
  image?: Photo;
  sizes: string;
  eager?: boolean;
  style?: CSSProperties;
}) {
  const [failed, setFailed] = useState("");
  if (!image?.src || failed === image.src) {
    return <span className="photo-fallback" role="img" aria-label={image?.alt || "Image unavailable"}>Rock Castle</span>;
  }
  return (
    <Image
      {...image}
      alt={image.alt}
      unoptimized={image.src.startsWith("/api/media/") || image.src.startsWith("https://")}
      sizes={sizes}
      style={style}
      loading={eager ? "eager" : "lazy"}
      draggable={false}
      onError={() => setFailed(image.src)}
    />
  );
}
