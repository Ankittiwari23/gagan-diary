import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        hindi: ['"Noto Sans Devanagari"', "sans-serif"],
        heading: ['"Playfair Display"', "serif"],
        body: ['"Lora"', "serif"],
      },
      colors: {
        diary: {
          cream: "#f5f0e8",
          leather: "#8B4513",
          gold: "#D4A574",
          ink: "#2c1810",
          page: "#faf6ef",
        },
      },
    },
  },
  plugins: [],
};

export default config;
