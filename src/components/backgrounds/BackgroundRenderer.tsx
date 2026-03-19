//BackroundRenderer.tsx
"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { useThemeContext } from "@/components/theme/ThemeProvider";
import Moon from "./Moon";
import {
  starryNightConfig,
  moonlitConfig,
  sunsetConfig,
  rainConfig,
  springConfig,
} from "./particleConfigs";

const ParticlesBackground = dynamic(() => import("./ParticlesBackground"), {
  ssr: false,
});

export default function BackgroundRenderer() {
  const { themeId, theme } = useThemeContext();
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 640);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  const particleConfig = {
    "night-stars": starryNightConfig,
    moonlit: moonlitConfig,
    sunset: sunsetConfig,
    rain: rainConfig,
    spring: springConfig,
    vintage: null,
  }[themeId];

  const showMoon = themeId === "night-stars" || themeId === "moonlit";

  const moonSize = isMobile
    ? themeId === "moonlit" ? 60 : 45
    : themeId === "moonlit" ? 110 : 80;

  return (
    <div
      className="fixed inset-0 z-0 transition-all duration-1000"
      style={{ background: theme.bgGradient }}
    >
      {particleConfig && (
        <ParticlesBackground
          key={themeId}
          id={`particles-${themeId}`}
          config={particleConfig}
        />
      )}

      {showMoon && (
        <Moon
          size={moonSize}
          glow={
            themeId === "moonlit"
              ? "rgba(120, 160, 255, 0.15)"
              : "rgba(200, 220, 255, 0.12)"
          }
          top={isMobile ? "3.5%" : "8%"}
          right={isMobile ? "30%" : "10%"}
        />
      )}

      {/* Vintage paper texture */}
      {themeId === "vintage" && (
        <div
          className="absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100' height='100' filter='url(%23n)' opacity='0.5'/%3E%3C/svg%3E")`,
          }}
        />
      )}

      {/* Ambient gradient overlay for depth */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: "radial-gradient(ellipse at 50% 0%, transparent 60%, rgba(0,0,0,0.3) 100%)",
        }}
      />
    </div>
  );
}

