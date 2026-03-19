"use client";

import React from "react";

interface CopyrightFooterProps {
  variant?: "dark" | "light";
}

export default function CopyrightFooter({
  variant = "dark",
}: CopyrightFooterProps) {
  const isDark = variant === "dark";
  const textColor = isDark ? "text-white/20" : "text-diary-ink/30";
  const linkColor = isDark
    ? "text-white/25 hover:text-white/40"
    : "text-diary-ink/35 hover:text-diary-ink/50";

  return (
    <footer className={`w-full py-4 px-6 text-center ${textColor}`}>
      <p className="font-body text-[10px] sm:text-[11px]">
        &copy; {new Date().getFullYear()} Ankit Kumar Tiwari alias Gagan. All
        rights reserved.
      </p>
      <a
        href="mailto:ankitvit2024@gmail.com"
        className={`font-body text-[9px] sm:text-[10px] ${linkColor} transition-colors`}
      >
        ankitvit2024@gmail.com
      </a>
    </footer>
  );
}
