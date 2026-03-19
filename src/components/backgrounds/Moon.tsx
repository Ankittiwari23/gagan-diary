//Moon.tsx
"use client";

import React from "react";

interface MoonProps {
  size?: number;
  glow?: string;
  top?: string;
  right?: string;
}

export default function Moon({
  size = 80,
  glow = "rgba(200, 220, 255, 0.3)",
  top = "8%",
  right = "12%",
}: MoonProps) {
  return (
    <div
      className="absolute rounded-full pointer-events-none"
      style={{
        width: size,
        height: size,
        top,
        right,
        background: `radial-gradient(circle at 35% 35%, #fffde7, #e8e0c8, #c8b890)`,
        boxShadow: `0 0 ${size / 2}px ${size / 4}px ${glow}, 0 0 ${size}px ${size / 2}px ${glow}`,
      }}
    />
  );
}
