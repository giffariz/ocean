"use client";

import Image from "next/image";
import { useState } from "react";
import { Sparkles } from "lucide-react";

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
  accent?: string;
}

export default function ResilientImage({
  src,
  alt,
  className = "object-cover object-top",
  sizes = "(max-width: 768px) 100vw, 400px",
  priority = false,
  accent = "#E5B869",
}: ResilientImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center"
        style={{
          background: `radial-gradient(circle at 50% 35%, ${accent}33 0%, #17181B 65%, #141518 100%)`,
        }}
      >
        <Sparkles className="w-7 h-7 text-zinc-400 mb-2 opacity-60" />
        <span className="font-tt-mono text-[10px] uppercase tracking-widest text-zinc-400">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
