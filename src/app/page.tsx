"use client";

import React, { useEffect, useState, useMemo, useCallback } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import dynamic from "next/dynamic";
import { Diary, Poetry } from "@/lib/store/types";
import CopyrightFooter from "@/components/ui/CopyrightFooter";
import CurtainLoader from "@/components/ui/CurtainLoader";

const BackgroundRenderer = dynamic(
  () => import("@/components/backgrounds/BackgroundRenderer"),
  { ssr: false }
);

const AnonMessageButton = dynamic(
  () => import("@/components/ui/AnonMessageButton"),
  { ssr: false }
);

const FloatingReviewsDialog = dynamic(
  () => import("@/components/reviews/FloatingReviewsDialog"),
  { ssr: false }
);

const ThemeSwitcher = dynamic(
  () => import("@/components/theme/ThemeSwitcher"),
  { ssr: false }
);

interface DiaryWithPoems extends Diary {
  poems: Poetry[];
}

export default function LandingPage() {
  const [diaries, setDiaries] = useState<DiaryWithPoems[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [reviewsOpen, setReviewsOpen] = useState(false);

  useEffect(() => {
    fetch("/api/diaries")
      .then((r) => r.json())
      .then(async (data) => {
        const diaryList: Diary[] = data.diaries || [];
        const withPoems: DiaryWithPoems[] = await Promise.all(
          diaryList.map(async (diary) => {
            try {
              const res = await fetch(`/api/diaries/${diary.slug}`);
              const full = await res.json();
              const poems: Poetry[] =
                full.versions?.[full.diary?.activeVersion] || [];
              return { ...diary, poems };
            } catch {
              return { ...diary, poems: [] };
            }
          })
        );
        setDiaries(withPoems);
      })
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);

  const handleCurtainOpen = useCallback(() => {
    setTimeout(() => setRevealed(true), 300);
  }, []);

  const singleDiary = diaries.length === 1;
  const firstDiary = diaries[0];
  const poemOptions = useMemo(
    () =>
      firstDiary
        ? [...firstDiary.poems]
            .sort((a, b) => a.order - b.order)
            .map((p) => ({ id: p.id, title: p.title }))
        : [],
    [firstDiary]
  );

  return (
    <div className="min-h-screen relative overflow-hidden">
      <CurtainLoader ready={loaded} onOpen={handleCurtainOpen} />

      <BackgroundRenderer />

      {/* Top-right: Anon message + Admin gear */}
      <div className="fixed top-3 sm:top-4 right-3 sm:right-4 z-30 flex items-center gap-2">
        <AnonMessageButton />
        <Link
          href="/admin/login"
          className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/5 backdrop-blur-md flex items-center justify-center text-white/10 hover:text-white/40 transition-all border border-white/5"
          title="Admin"
        >
          <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="3" />
            <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
          </svg>
        </Link>
      </div>

      <div className="relative z-10 min-h-screen flex flex-col items-center justify-center px-5 py-12 sm:py-4">
        {/* Title */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={revealed ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 1, ease: "easeOut" }}
          className="text-center mb-6 sm:mb-10"
          style={{ opacity: 0 }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={revealed ? { opacity: 1, scale: 1 } : {}}
            transition={{ delay: 0.2, duration: 0.6 }}
            style={{ opacity: 0 }}
          >
            <svg width="30" height="30" viewBox="0 0 40 40" className="mx-auto mb-4 sm:mb-6 opacity-50 sm:w-[40px] sm:h-[40px]">
              <path d="M20 4L24 16L36 20L24 24L20 36L16 24L4 20L16 16L20 4Z" fill="#F0C27A" />
            </svg>
          </motion.div>

          <h1
            className="font-heading text-3xl sm:text-5xl md:text-7xl tracking-wide"
            style={{
              color: "#F0C27A",
              textShadow: "0 2px 30px rgba(240, 194, 122, 0.25), 0 0 80px rgba(240, 194, 122, 0.08)",
            }}
          >
            Gagan&apos;s Diary
          </h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={revealed ? { opacity: 1 } : {}}
            transition={{ delay: 0.5 }}
            className="font-body text-white/30 text-sm sm:text-base mt-2 sm:mt-3 italic tracking-wide"
            style={{ opacity: 0 }}
          >
            voice to those unheard stories lying between dreams and reality
          </motion.p>
        </motion.div>

        {/* Diary cards */}
        {loaded && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={revealed ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: 0.6, duration: 0.8 }}
            className={`w-full ${singleDiary ? "max-w-md" : "max-w-4xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"}`}
            style={{ opacity: 0 }}
          >
            {diaries.map((diary, i) => (
              <motion.div
                key={diary.id}
                initial={{ opacity: 0, y: 20 }}
                animate={revealed ? { opacity: 1, y: 0 } : {}}
                transition={{ delay: 0.8 + i * 0.15 }}
                className={singleDiary ? "mx-auto" : ""}
                style={{ opacity: 0 }}
              >
                <Link href={`/gagan-diary/${diary.slug}`}>
                  <div
                    className={`group relative rounded-lg overflow-hidden cursor-pointer transition-all duration-500 hover:scale-[1.03] ${singleDiary ? "aspect-[3/4] max-w-[240px] sm:max-w-[320px] mx-auto" : ""}`}
                    style={{
                      background: "linear-gradient(145deg, #1a0a00 0%, #3a1808 25%, #5C2E12 50%, #3a1808 75%, #1a0a00 100%)",
                      boxShadow: "0 20px 60px rgba(0,0,0,0.5), 0 0 40px rgba(240,194,122,0.05)",
                    }}
                  >
                    <div className="absolute pointer-events-none" style={{ inset: 10, border: "1.5px solid rgba(240,194,122,0.3)", borderRadius: 4 }} />
                    <div className="absolute pointer-events-none" style={{ inset: 15, border: "1px solid rgba(240,194,122,0.15)", borderRadius: 2 }} />
                    <div className="relative z-10 h-full flex flex-col items-center justify-center p-6 sm:p-10 text-center">
                      <svg width="16" height="16" viewBox="0 0 20 20" className="mb-3 sm:mb-5 opacity-40 sm:w-[20px] sm:h-[20px]">
                        <path d="M10 2L12 8L18 10L12 12L10 18L8 12L2 10L8 8L10 2Z" fill="#F0C27A" />
                      </svg>
                      <h2 className="font-heading text-xl sm:text-2xl md:text-3xl tracking-wider transition-all duration-500 whitespace-nowrap" style={{ color: "#F0C27A", textShadow: "0 2px 10px rgba(0,0,0,0.6)" }}>
                        {diary.title}
                      </h2>
                      <p className="font-body text-[10px] sm:text-[11px] mt-2 sm:mt-4 italic tracking-wide" style={{ color: "rgba(240,194,122,0.35)" }}>
                        {diary.description}
                      </p>
                      <div className="flex items-center gap-2 mt-4 sm:mt-6">
                        <div className="w-6 sm:w-8 h-px" style={{ background: "rgba(240,194,122,0.25)" }} />
                        <div className="w-1.5 h-1.5 rotate-45" style={{ background: "rgba(240,194,122,0.35)" }} />
                        <div className="w-6 sm:w-8 h-px" style={{ background: "rgba(240,194,122,0.25)" }} />
                      </div>
                      <div className="mt-3 sm:mt-5 text-[10px] font-body tracking-widest uppercase opacity-0 group-hover:opacity-60 transition-opacity duration-500" style={{ color: "#F0C27A" }}>
                        Open
                      </div>
                    </div>
                    <div className="absolute top-0 right-0 w-4 h-full pointer-events-none" style={{ background: "linear-gradient(to left, rgba(0,0,0,0.3), transparent)" }} />
                  </div>
                </Link>
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>

      <div className="relative z-10">
        <CopyrightFooter variant="dark" />
      </div>

      {/* Bottom-right: Review icon + Theme switcher */}
      {revealed && (
        <div className="fixed bottom-6 right-4 sm:right-6 z-50 flex items-center gap-2.5">
          {firstDiary && (
            <button
              onClick={() => setReviewsOpen(!reviewsOpen)}
              className="w-11 h-11 rounded-full shadow-lg flex items-center justify-center backdrop-blur-md transition-all hover:scale-110 active:scale-95"
              style={{
                background: "rgba(255,255,255,0.08)",
                border: "1.5px solid rgba(255,255,255,0.15)",
                boxShadow: "0 4px 20px rgba(0,0,0,0.2)",
              }}
              title="Reviews"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </svg>
            </button>
          )}
          <ThemeSwitcher inline />
        </div>
      )}

      {loaded && firstDiary && reviewsOpen && (
        <FloatingReviewsDialog diarySlug={firstDiary.slug} poems={poemOptions} />
      )}
    </div>
  );
}
