import React from "react";

interface CoverProps {
  title: string;
  subtitle?: string;
  themeColors?: {
    bg: string;
    text: string;
    accent: string;
  };
}

const Cover = React.forwardRef<HTMLDivElement, CoverProps>(
  ({ title, subtitle, themeColors }, ref) => {
    const bg = themeColors?.bg || "linear-gradient(145deg, #0e0500 0%, #1a0a02 20%, #2c1608 40%, #3a1c0a 55%, #2c1608 70%, #1a0a02 85%, #0e0500 100%)";
    const textColor = themeColors?.text || "#D4A56A";
    const accentColor = themeColors?.accent || "#A07840";

    return (
      <div
        ref={ref}
        className="cover-page"
        style={{ "--cover-bg": bg } as React.CSSProperties}
      >
        {/* Leather grain texture */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            opacity: 0.1,
            backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='4' height='4'%3E%3Crect width='4' height='4' fill='%23000'/%3E%3Crect width='1' height='1' x='1' y='1' fill='%23222' opacity='0.5'/%3E%3C/svg%3E")`,
          }}
        />

        {/* Outer frame */}
        <div
          className="absolute pointer-events-none"
          style={{ inset: 8, border: `1px solid ${accentColor}44`, borderRadius: 2 }}
        />

        {/* Inner frame */}
        <div
          className="absolute pointer-events-none"
          style={{ inset: 14, border: `1px solid ${accentColor}22`, borderRadius: 1 }}
        />

        {/* Corner ornaments */}
        {[
          { top: 10, left: 10 },
          { top: 10, right: 10 },
          { bottom: 10, left: 10 },
          { bottom: 10, right: 10 },
        ].map((pos, i) => (
          <div
            key={i}
            className="absolute w-5 h-5 sm:w-7 sm:h-7 pointer-events-none"
            style={{
              ...pos,
              borderTop: pos.top !== undefined ? `1px solid ${accentColor}33` : "none",
              borderBottom: pos.bottom !== undefined ? `1px solid ${accentColor}33` : "none",
              borderLeft: pos.left !== undefined ? `1px solid ${accentColor}33` : "none",
              borderRight: pos.right !== undefined ? `1px solid ${accentColor}33` : "none",
            }}
          />
        ))}

        {/* Center content */}
        <div className="relative z-10 h-full flex flex-col items-center justify-center text-center px-5">
          {/* Top ornament */}
          <div className="flex items-center gap-2 mb-4">
            <div className="w-6 sm:w-8 h-px" style={{ background: `${accentColor}44` }} />
            <svg width="8" height="8" viewBox="0 0 20 20" fill="none">
              <path d="M10 2L12 8L18 10L12 12L10 18L8 12L2 10L8 8L10 2Z" fill={accentColor} opacity="0.6" />
            </svg>
            <div className="w-6 sm:w-8 h-px" style={{ background: `${accentColor}44` }} />
          </div>

          {/* Title */}
          {title && (
            <h1
              className="font-heading text-lg sm:text-xl tracking-wider leading-tight"
              style={{
                color: textColor,
                textShadow: `0 2px 10px rgba(0,0,0,0.7)`,
                wordWrap: "break-word",
                overflowWrap: "break-word",
                maxWidth: "100%",
              }}
            >
              {title}
            </h1>
          )}

          {/* Subtitle (used on back cover) */}
          {subtitle && (
            <p
              className="font-body text-[10px] sm:text-[11px] mt-2 sm:mt-3 italic tracking-wider"
              style={{ color: `${textColor}55` }}
            >
              {subtitle}
            </p>
          )}

          {/* Bottom ornament */}
          <div className="flex items-center gap-2 mt-4">
            <div className="w-8 sm:w-10 h-px" style={{ background: `${accentColor}33` }} />
            <div className="w-1 h-1 sm:w-1.5 sm:h-1.5 rotate-45" style={{ background: `${accentColor}44` }} />
            <div className="w-8 sm:w-10 h-px" style={{ background: `${accentColor}33` }} />
          </div>
        </div>

        {/* Vignette */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: "radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.4) 100%)",
          }}
        />
      </div>
    );
  }
);

Cover.displayName = "Cover";
export default Cover;
