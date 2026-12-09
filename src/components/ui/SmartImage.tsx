"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";

/**
 * next/image met een merk-fallback wanneer een (externe) afbeelding niet laadt.
 * SVG's worden niet door de image-optimizer gestuurd.
 */
export function SmartImage({ src, alt, fallback = "/dog-illustration.svg", ...props }: ImageProps & { fallback?: string }) {
  const [failed, setFailed] = useState(false);
  const actual = failed ? fallback : src;
  const isSvg = typeof actual === "string" && actual.endsWith(".svg");
  return <Image {...props} alt={alt} src={actual} unoptimized={isSvg || props.unoptimized} onError={() => setFailed(true)} />;
}
