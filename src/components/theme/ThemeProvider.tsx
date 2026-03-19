"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { ThemeId } from "@/lib/store/types";
import { themes, defaultTheme, ThemeConfig } from "@/lib/themes";

interface ThemeContextValue {
  themeId: ThemeId;
  theme: ThemeConfig;
  setTheme: (id: ThemeId) => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  themeId: defaultTheme,
  theme: themes[defaultTheme],
  setTheme: () => {},
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [themeId, setThemeId] = useState<ThemeId>(defaultTheme);

  useEffect(() => {
    const saved = localStorage.getItem("gagan-diary-theme") as ThemeId | null;
    if (saved && themes[saved]) {
      setThemeId(saved);
    }
  }, []);

  const setTheme = useCallback((id: ThemeId) => {
    setThemeId(id);
    localStorage.setItem("gagan-diary-theme", id);
  }, []);

  const value: ThemeContextValue = {
    themeId,
    theme: themes[themeId],
    setTheme,
  };

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useThemeContext() {
  return useContext(ThemeContext);
}
