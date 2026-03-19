"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { themeList } from "@/lib/themes";
import { useThemeContext } from "./ThemeProvider";

const themeIcons: Record<string, string> = {
  "night-stars": "✦",
  moonlit: "☽",
  sunset: "◐",
  rain: "☂",
  spring: "❀",
  vintage: "⚜",
};

interface ThemeSwitcherProps {
  inline?: boolean;
}

export default function ThemeSwitcher({ inline = false }: ThemeSwitcherProps) {
  const { themeId, setTheme, theme } = useThemeContext();
  const [open, setOpen] = useState(false);

  const content = (
    <div className="relative">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            className="absolute bottom-16 right-0 rounded-xl p-3 shadow-2xl"
            style={{
              background: "rgba(10, 10, 30, 0.85)",
              backdropFilter: "blur(20px)",
              border: "1px solid rgba(255,255,255,0.08)",
            }}
          >
            <p className="text-[10px] text-white/30 mb-2 px-1 font-body tracking-widest uppercase">
              Theme
            </p>
            <div className="flex flex-col gap-1 min-w-[170px]">
              {themeList.map((t) => (
                <button
                  key={t.id}
                  onClick={() => {
                    setTheme(t.id);
                    setOpen(false);
                  }}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs transition-all ${
                    themeId === t.id
                      ? "text-white"
                      : "text-white/50 hover:text-white/80"
                  }`}
                  style={{
                    background:
                      themeId === t.id ? `${t.accentColor}22` : "transparent",
                  }}
                >
                  <span className="text-base" style={{ color: t.accentColor }}>
                    {themeIcons[t.id]}
                  </span>
                  <span className="font-body">{t.label}</span>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setOpen(!open)}
        className="w-11 h-11 rounded-full shadow-lg flex items-center justify-center text-lg backdrop-blur-md transition-colors"
        style={{
          background: `${theme.accentColor}33`,
          color: theme.accentColor,
          border: `1.5px solid ${theme.accentColor}55`,
          boxShadow: `0 4px 20px ${theme.accentColor}15`,
        }}
        title="Change theme"
      >
        {themeIcons[themeId]}
      </motion.button>
    </div>
  );

  if (inline) return content;

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {content}
    </div>
  );
}
