import { ThemeId } from "./store/types";

export interface ThemeConfig {
  id: ThemeId;
  name: string;
  label: string;
  bgGradient: string;
  textColor: string;
  titleColor: string;
  pageColor: string;
  pageTextColor: string;
  pageTitleColor: string;
  ruleLineColor: string;
  pageShadow: string;
  accentColor: string;
  coverBg: string;
  coverTextColor: string;
  coverAccent: string;
}

export const themes: Record<ThemeId, ThemeConfig> = {
  "night-stars": {
    id: "night-stars",
    name: "Night Stars",
    label: "Celestial Night",
    bgGradient: "linear-gradient(135deg, #0B0E26 0%, #141852 30%, #1B1464 60%, #0B0E26 100%)",
    textColor: "#e8e0d4",
    titleColor: "#F0C27A",
    pageColor: "#fefcf7",
    pageTextColor: "#1a1208",
    pageTitleColor: "#5C3D1A",
    ruleLineColor: "rgba(92, 61, 26, 0.12)",
    pageShadow: "0 8px 60px rgba(0, 0, 0, 0.6), 0 0 80px rgba(100, 100, 255, 0.08)",
    accentColor: "#F0C27A",
    coverBg: "linear-gradient(145deg, #1a0a00 0%, #3a1808 25%, #5C2E12 50%, #3a1808 75%, #1a0a00 100%)",
    coverTextColor: "#F0C27A",
    coverAccent: "#D4A56A",
  },
  moonlit: {
    id: "moonlit",
    name: "Moonlit",
    label: "Moonlit Sapphire",
    bgGradient: "linear-gradient(135deg, #0a1628 0%, #0f2847 30%, #163a68 60%, #0a1628 100%)",
    textColor: "#d0dff0",
    titleColor: "#7CB4E8",
    pageColor: "#faf8f4",
    pageTextColor: "#1a1a2e",
    pageTitleColor: "#2a4a6e",
    ruleLineColor: "rgba(42, 74, 110, 0.1)",
    pageShadow: "0 8px 60px rgba(0, 0, 0, 0.5), 0 0 80px rgba(100, 150, 255, 0.08)",
    accentColor: "#7CB4E8",
    coverBg: "linear-gradient(145deg, #0a1020 0%, #1a2848 25%, #2a4878 50%, #1a2848 75%, #0a1020 100%)",
    coverTextColor: "#C8DFFF",
    coverAccent: "#7CB4E8",
  },
  sunset: {
    id: "sunset",
    name: "Sunset",
    label: "Golden Dusk",
    bgGradient: "linear-gradient(135deg, #1a0530 0%, #6B1839 30%, #C84B31 50%, #E8A317 80%, #1a0530 100%)",
    textColor: "#ffe8d0",
    titleColor: "#FFD700",
    pageColor: "#fdf8f0",
    pageTextColor: "#2c1006",
    pageTitleColor: "#8B3A0F",
    ruleLineColor: "rgba(139, 58, 15, 0.1)",
    pageShadow: "0 8px 60px rgba(0, 0, 0, 0.5), 0 0 60px rgba(200, 75, 49, 0.1)",
    accentColor: "#FFD700",
    coverBg: "linear-gradient(145deg, #1a0510 0%, #6B1839 25%, #A0302A 50%, #6B1839 75%, #1a0510 100%)",
    coverTextColor: "#FFD700",
    coverAccent: "#E8A317",
  },
  rain: {
    id: "rain",
    name: "Rain",
    label: "Monsoon Night",
    bgGradient: "linear-gradient(135deg, #0a1a1a 0%, #1a3340 30%, #2a4a58 50%, #1a3340 80%, #0a1a1a 100%)",
    textColor: "#c0d8e0",
    titleColor: "#5EC4D0",
    pageColor: "#f8fafa",
    pageTextColor: "#1a2a2a",
    pageTitleColor: "#2a5050",
    ruleLineColor: "rgba(42, 80, 80, 0.1)",
    pageShadow: "0 8px 60px rgba(0, 0, 0, 0.5), 0 0 60px rgba(94, 196, 208, 0.06)",
    accentColor: "#5EC4D0",
    coverBg: "linear-gradient(145deg, #0a1818 0%, #1a3038 25%, #2a4858 50%, #1a3038 75%, #0a1818 100%)",
    coverTextColor: "#5EC4D0",
    coverAccent: "#3A8890",
  },
  spring: {
    id: "spring",
    name: "Spring",
    label: "Enchanted Garden",
    bgGradient: "linear-gradient(135deg, #0a1a10 0%, #1a4030 30%, #2a6848 50%, #1a4830 80%, #0a1a10 100%)",
    textColor: "#d0f0d8",
    titleColor: "#7AE88C",
    pageColor: "#f8fcf8",
    pageTextColor: "#1a2a1a",
    pageTitleColor: "#2a5a3a",
    ruleLineColor: "rgba(42, 90, 58, 0.1)",
    pageShadow: "0 8px 60px rgba(0, 0, 0, 0.5), 0 0 60px rgba(122, 232, 140, 0.06)",
    accentColor: "#7AE88C",
    coverBg: "linear-gradient(145deg, #0a180a 0%, #1a3820 25%, #2a5838 50%, #1a3820 75%, #0a180a 100%)",
    coverTextColor: "#7AE88C",
    coverAccent: "#4AA85A",
  },
  vintage: {
    id: "vintage",
    name: "Vintage",
    label: "Antique Parchment",
    bgGradient: "linear-gradient(135deg, #2a1a0a 0%, #4a3018 30%, #6a4828 50%, #4a3018 80%, #2a1a0a 100%)",
    textColor: "#e8d8c0",
    titleColor: "#D4A56A",
    pageColor: "#f5eedd",
    pageTextColor: "#2c1810",
    pageTitleColor: "#5C3D1A",
    ruleLineColor: "rgba(92, 61, 26, 0.15)",
    pageShadow: "0 8px 60px rgba(0, 0, 0, 0.5), 0 0 60px rgba(139, 69, 19, 0.08)",
    accentColor: "#D4A56A",
    coverBg: "linear-gradient(145deg, #1a0a00 0%, #3a2010 25%, #5C3818 50%, #3a2010 75%, #1a0a00 100%)",
    coverTextColor: "#D4A56A",
    coverAccent: "#A07840",
  },
};

export const themeList = Object.values(themes);
export const defaultTheme: ThemeId = "night-stars";
