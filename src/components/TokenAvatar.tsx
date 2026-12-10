"use client";

import React from "react";

const GRADIENTS = [
  "from-[#00E5A0]/25 to-[#0EA5E9]/20 text-[#00E5A0] border-[#00E5A0]/30",
  "from-[#F5A623]/25 to-[#F43F5E]/20 text-[#F5A623] border-[#F5A623]/30",
  "from-[#38BDF8]/25 to-[#6366F1]/25 text-[#38BDF8] border-[#38BDF8]/30",
  "from-[#00E5A0]/20 to-[#161D2C] text-[#F1F5F9] border-[#2A354D]",
];

interface Props {
  ticker: string;
  imageUrl?: string;
  size?: "xs" | "sm" | "md" | "lg";
}

export function TokenAvatar({ ticker, imageUrl, size = "md" }: Props) {
  const isCustomImage =
    imageUrl && !imageUrl.includes("api.dicebear.com") && imageUrl.startsWith("http");

  const sizeClass =
    size === "xs"
      ? "h-7 w-7 text-[10px]"
      : size === "sm"
        ? "h-9 w-9 text-xs"
        : size === "lg"
          ? "h-14 w-14 text-lg"
          : "h-11 w-11 text-sm";

  if (isCustomImage) {
    return (
      <img
        src={imageUrl}
        alt={ticker}
        className={`${sizeClass} shrink-0 rounded-full border border-white/10 object-cover`}
      />
    );
  }

  const hash = ticker
    .split("")
    .reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const style = GRADIENTS[hash % GRADIENTS.length];
  const initials = ticker.replace(/^\$/, "").slice(0, 2).toUpperCase();

  return (
    <div
      className={`${sizeClass} ${style} flex shrink-0 items-center justify-center rounded-full border bg-gradient-to-br font-extrabold tracking-tight`}
    >
      {initials}
    </div>
  );
}
