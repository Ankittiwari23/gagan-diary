import type { ISourceOptions } from "@tsparticles/engine";

export const starryNightConfig: ISourceOptions = {
  fullScreen: false,
  background: { color: { value: "transparent" } },
  particles: {
    number: { value: 120, density: { enable: true } },
    color: { value: ["#ffffff", "#fffacd", "#e0e8ff"] },
    shape: { type: "circle" },
    opacity: {
      value: { min: 0.2, max: 1 },
      animation: { enable: true, speed: 0.8, startValue: "random", sync: false },
    },
    size: {
      value: { min: 0.5, max: 2.5 },
    },
    move: {
      enable: true,
      speed: 0.15,
      direction: "none",
      random: true,
      outModes: { default: "out" },
    },
  },
};

export const moonlitConfig: ISourceOptions = {
  fullScreen: false,
  background: { color: { value: "transparent" } },
  particles: {
    number: { value: 60, density: { enable: true } },
    color: { value: ["#c8d8ff", "#a0b8e8", "#e8f0ff"] },
    shape: { type: "circle" },
    opacity: {
      value: { min: 0.1, max: 0.6 },
      animation: { enable: true, speed: 0.5, startValue: "random", sync: false },
    },
    size: {
      value: { min: 1, max: 4 },
    },
    move: {
      enable: true,
      speed: 0.2,
      direction: "none",
      random: true,
      outModes: { default: "out" },
    },
  },
};

export const sunsetConfig: ISourceOptions = {
  fullScreen: false,
  background: { color: { value: "transparent" } },
  particles: {
    number: { value: 40, density: { enable: true } },
    color: { value: ["#ffb347", "#ff6b6b", "#ffd93d"] },
    shape: { type: "circle" },
    opacity: {
      value: { min: 0.15, max: 0.5 },
      animation: { enable: true, speed: 0.4, startValue: "random", sync: false },
    },
    size: {
      value: { min: 2, max: 6 },
    },
    move: {
      enable: true,
      speed: 0.3,
      direction: "top",
      random: true,
      outModes: { default: "out" },
    },
  },
};

export const rainConfig: ISourceOptions = {
  fullScreen: false,
  background: { color: { value: "transparent" } },
  particles: {
    number: { value: 100, density: { enable: true } },
    color: { value: "#a0c4e8" },
    shape: { type: "edge" },
    opacity: { value: { min: 0.1, max: 0.4 } },
    size: {
      value: { min: 1, max: 2 },
    },
    move: {
      enable: true,
      speed: 8,
      direction: "bottom",
      straight: true,
      outModes: { default: "out" },
    },
  },
};

export const springConfig: ISourceOptions = {
  fullScreen: false,
  background: { color: { value: "transparent" } },
  particles: {
    number: { value: 30, density: { enable: true } },
    color: { value: ["#ffb7c5", "#ff69b4", "#fff0f5", "#98fb98"] },
    shape: { type: "circle" },
    opacity: {
      value: { min: 0.2, max: 0.6 },
      animation: { enable: true, speed: 0.3, startValue: "random", sync: false },
    },
    size: {
      value: { min: 3, max: 7 },
    },
    move: {
      enable: true,
      speed: 1,
      direction: "bottom-right",
      random: true,
      outModes: { default: "out" },
    },
  },
};
