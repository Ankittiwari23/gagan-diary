"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface CurtainLoaderProps {
  ready: boolean;
  onOpen?: () => void;
}

export default function CurtainLoader({ ready, onOpen }: CurtainLoaderProps) {
  const [open, setOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    setIsMobile(window.innerWidth < 768);
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    if (ready && !open) {
      const t = setTimeout(() => {
        setOpen(true);
        onOpen?.();
      }, 400);
      return () => clearTimeout(t);
    }
  }, [ready, open, onOpen]);

  const fabricGradientL =
    "linear-gradient(105deg, #08061a 0%, #0e0a28 12%, #140f35 22%, #0e0a28 32%, #140f35 42%, #0e0a28 55%, #140f35 68%, #0e0a28 80%, #08061a 100%)";
  const fabricGradientR =
    "linear-gradient(255deg, #08061a 0%, #0e0a28 12%, #140f35 22%, #0e0a28 32%, #140f35 42%, #0e0a28 55%, #140f35 68%, #0e0a28 80%, #08061a 100%)";
  const fabricGradientMobile =
    "linear-gradient(to top, #08061a 0%, #0e0a28 15%, #140f35 30%, #0e0a28 45%, #140f35 60%, #0e0a28 75%, #08061a 100%)";

  const foldOverlay = (angle: number) =>
    `repeating-linear-gradient(${angle}deg, transparent 0px, transparent 40px, rgba(255,255,255,0.012) 40px, rgba(255,255,255,0.012) 42px, transparent 42px, transparent 80px)`;

  return (
    <AnimatePresence>
      {!open && (
        <>
          {isMobile ? (
            /* Mobile: single curtain lifting from bottom to top */
            <motion.div
              initial={{ y: 0 }}
              exit={{ y: "-100%" }}
              transition={{ duration: 1.2, ease: [0.65, 0, 0.35, 1] }}
              className="fixed inset-0 z-[100]"
              style={{ background: fabricGradientMobile }}
            >
              {/* Horizontal fold lines */}
              <div
                className="absolute inset-0"
                style={{
                  backgroundImage:
                    "repeating-linear-gradient(0deg, transparent 0px, transparent 50px, rgba(255,255,255,0.015) 50px, rgba(255,255,255,0.015) 52px, transparent 52px, transparent 100px)",
                }}
              />
              {/* Subtle sheen */}
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "radial-gradient(ellipse at 50% 40%, rgba(240,194,122,0.04) 0%, transparent 60%)",
                }}
              />
              {/* Bottom edge fringe/shadow */}
              <div
                className="absolute bottom-0 left-0 right-0 h-8"
                style={{
                  background:
                    "linear-gradient(to top, rgba(0,0,0,0.5), transparent)",
                }}
              />
              {/* Tassel detail at bottom center */}
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex flex-col items-center">
                <div
                  className="w-[1px] h-5"
                  style={{ background: "rgba(240,194,122,0.2)" }}
                />
                <div
                  className="w-2 h-2 rounded-full"
                  style={{
                    background:
                      "radial-gradient(circle, rgba(240,194,122,0.3), rgba(240,194,122,0.1))",
                  }}
                />
              </div>
            </motion.div>
          ) : (
            <>
              {/* Desktop: Left curtain */}
              <motion.div
                initial={{ x: 0, scaleX: 1 }}
                exit={{ x: "-105%", scaleX: 0.85 }}
                transition={{ duration: 1.3, ease: [0.65, 0, 0.35, 1] }}
                className="fixed inset-y-0 left-0 w-1/2 z-[100]"
                style={{
                  background: fabricGradientL,
                  transformOrigin: "left center",
                }}
              >
                {/* Vertical fold lines */}
                <div
                  className="absolute inset-0"
                  style={{ backgroundImage: foldOverlay(90) }}
                />
                {/* Sheen */}
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      "radial-gradient(ellipse at 70% 50%, rgba(240,194,122,0.03) 0%, transparent 50%)",
                  }}
                />
                {/* Inner edge — gathered fabric look */}
                <div
                  className="absolute right-0 top-0 h-full w-6"
                  style={{
                    background:
                      "linear-gradient(to left, rgba(0,0,0,0.4), rgba(10,8,30,0.3) 40%, transparent)",
                  }}
                />
                {/* Gold trim on inner edge */}
                <div
                  className="absolute right-0 top-0 h-full w-[1.5px]"
                  style={{
                    background:
                      "linear-gradient(to bottom, rgba(240,194,122,0.05), rgba(240,194,122,0.2) 30%, rgba(240,194,122,0.25) 50%, rgba(240,194,122,0.2) 70%, rgba(240,194,122,0.05))",
                  }}
                />
                {/* Tassel — top right */}
                <div className="absolute top-6 right-3 flex flex-col items-center">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{
                      background:
                        "radial-gradient(circle, rgba(240,194,122,0.25), rgba(240,194,122,0.08))",
                    }}
                  />
                  <div
                    className="w-[1px] h-8"
                    style={{ background: "rgba(240,194,122,0.15)" }}
                  />
                  <div
                    className="w-2.5 h-2.5 rounded-full"
                    style={{
                      background:
                        "radial-gradient(circle, rgba(240,194,122,0.3), rgba(240,194,122,0.08))",
                    }}
                  />
                </div>
              </motion.div>

              {/* Desktop: Right curtain */}
              <motion.div
                initial={{ x: 0, scaleX: 1 }}
                exit={{ x: "105%", scaleX: 0.85 }}
                transition={{ duration: 1.3, ease: [0.65, 0, 0.35, 1] }}
                className="fixed inset-y-0 right-0 w-1/2 z-[100]"
                style={{
                  background: fabricGradientR,
                  transformOrigin: "right center",
                }}
              >
                {/* Vertical fold lines */}
                <div
                  className="absolute inset-0"
                  style={{ backgroundImage: foldOverlay(90) }}
                />
                {/* Sheen */}
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      "radial-gradient(ellipse at 30% 50%, rgba(240,194,122,0.03) 0%, transparent 50%)",
                  }}
                />
                {/* Inner edge */}
                <div
                  className="absolute left-0 top-0 h-full w-6"
                  style={{
                    background:
                      "linear-gradient(to right, rgba(0,0,0,0.4), rgba(10,8,30,0.3) 40%, transparent)",
                  }}
                />
                {/* Gold trim on inner edge */}
                <div
                  className="absolute left-0 top-0 h-full w-[1.5px]"
                  style={{
                    background:
                      "linear-gradient(to bottom, rgba(240,194,122,0.05), rgba(240,194,122,0.2) 30%, rgba(240,194,122,0.25) 50%, rgba(240,194,122,0.2) 70%, rgba(240,194,122,0.05))",
                  }}
                />
                {/* Tassel — top left */}
                <div className="absolute top-6 left-3 flex flex-col items-center">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{
                      background:
                        "radial-gradient(circle, rgba(240,194,122,0.25), rgba(240,194,122,0.08))",
                    }}
                  />
                  <div
                    className="w-[1px] h-8"
                    style={{ background: "rgba(240,194,122,0.15)" }}
                  />
                  <div
                    className="w-2.5 h-2.5 rounded-full"
                    style={{
                      background:
                        "radial-gradient(circle, rgba(240,194,122,0.3), rgba(240,194,122,0.08))",
                    }}
                  />
                </div>
              </motion.div>
            </>
          )}

          {/* Center title — "Gagan's Diary" */}
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="fixed inset-0 z-[101] flex items-center justify-center pointer-events-none"
          >
            <div className="text-center">
              <motion.div
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
              >
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 40 40"
                  className="mx-auto mb-3 sm:mb-4"
                  style={{ opacity: 0.4 }}
                >
                  <path
                    d="M20 4L24 16L36 20L24 24L20 36L16 24L4 20L16 16L20 4Z"
                    fill="#F0C27A"
                  />
                </svg>

                <h2
                  className="font-heading text-2xl sm:text-4xl tracking-wider"
                  style={{
                    color: "#F0C27A",
                    textShadow:
                      "0 2px 20px rgba(240,194,122,0.3), 0 0 60px rgba(240,194,122,0.1)",
                    opacity: 0.85,
                  }}
                >
                  Gagan&apos;s Diary
                </h2>

                <div className="flex items-center justify-center gap-3 mt-3">
                  <div
                    className="w-8 h-[0.5px]"
                    style={{ background: "rgba(240,194,122,0.2)" }}
                  />
                  <div
                    className="w-1 h-1 rotate-45"
                    style={{ background: "rgba(240,194,122,0.25)" }}
                  />
                  <div
                    className="w-8 h-[0.5px]"
                    style={{ background: "rgba(240,194,122,0.2)" }}
                  />
                </div>
              </motion.div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
