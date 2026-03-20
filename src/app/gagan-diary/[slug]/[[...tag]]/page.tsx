"use client";

import React, { useEffect, useState, useMemo, useCallback } from "react";
import { useParams } from "next/navigation";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useThemeContext } from "@/components/theme/ThemeProvider";
import { DiaryData, Poetry, SiteSettings } from "@/lib/store/types";
import CopyrightFooter from "@/components/ui/CopyrightFooter";
import CurtainLoader from "@/components/ui/CurtainLoader";

const BackgroundRenderer = dynamic(
  () => import("@/components/backgrounds/BackgroundRenderer"),
  { ssr: false }
);

const ThemeSwitcher = dynamic(
  () => import("@/components/theme/ThemeSwitcher"),
  { ssr: false }
);

const BookViewer = dynamic(
  () => import("@/components/book/BookViewer"),
  { ssr: false }
);

const ReviewPanel = dynamic(
  () => import("@/components/reviews/ReviewPanel"),
  { ssr: false }
);

const MobileReviewSection = dynamic(
  () => import("@/components/reviews/MobileReviewSection"),
  { ssr: false }
);

const AnonMessageButton = dynamic(
  () => import("@/components/ui/AnonMessageButton"),
  { ssr: false }
);

const defaultSettings: SiteSettings = {
  ruledPages: true,
  defaultTheme: "night-stars",
  allowUserThemeChange: true,
  fontFamily: "default",
  fontColor: "#2a1808",
  fontSize: "medium",
  pageColor: "#fefcf7",
  pageTitleColor: "#3a2010",
  coverStyle: "dark-leather",
  ruleLineColor: "#64503c",
};

export default function DiaryReaderPage() {
  const params = useParams();
  const slug = params.slug as string;
  const tagParam = params.tag as string[] | undefined;
  const poemTag = tagParam?.[0] ? decodeURIComponent(tagParam[0]) : undefined;
  const { setTheme } = useThemeContext();

  const [diaryData, setDiaryData] = useState<DiaryData | null>(null);
  const [settings, setSettings] = useState<SiteSettings>(defaultSettings);
  const [loading, setLoading] = useState(true);
  const [revealed, setRevealed] = useState(false);
  const [reviewsOpen, setReviewsOpen] = useState(false);

  useEffect(() => {
    Promise.all([
      fetch(`/api/diaries/${slug}`).then((r) => r.json()),
      fetch("/api/settings").then((r) => r.json()),
    ])
      .then(([diary, siteSettings]) => {
        setDiaryData(diary);
        setSettings(siteSettings);
        if (diary.diary?.defaultTheme) {
          setTheme(diary.diary.defaultTheme);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [slug, setTheme]);

  const handleCurtainOpen = useCallback(() => {
    setTimeout(() => setRevealed(true), 200);
  }, []);

  const poems: Poetry[] = diaryData
    ? diaryData.versions[diaryData.diary.activeVersion] || []
    : [];

  const initialPoemId = useMemo(() => {
    if (!poemTag) return undefined;
    const match = poems.find((p) => p.tag === poemTag);
    return match?.id;
  }, [poemTag, poems]);

  const poemOptions = useMemo(
    () =>
      [...poems]
        .sort((a, b) => a.order - b.order)
        .map((p) => ({ id: p.id, title: p.title })),
    [poems]
  );

  if (!loading && !diaryData) {
    return (
      <div
        className="min-h-screen flex flex-col items-center justify-center gap-4 px-6"
        style={{
          background: "linear-gradient(135deg, #0B0E26, #141852, #0B0E26)",
        }}
      >
        <div className="text-3xl mb-1" style={{ color: "#F0C27A" }}>
          ✦
        </div>
        <p className="text-white/60 font-body text-center">
          Ohh Got into some error
        </p>
        <p className="text-white/30 font-body text-sm italic text-center">
          The diary you&apos;re looking for couldn&apos;t be found
        </p>
        <Link
          href="/"
          className="text-amber-400/60 font-body text-sm hover:text-amber-400 transition-colors mt-2"
        >
          ← Back to home
        </Link>
        <a
          href="mailto:ankitvit2024@gmail.com"
          className="text-white/20 font-body text-[10px] hover:text-white/40 transition-colors"
        >
          Contact: ankitvit2024@gmail.com
        </a>
      </div>
    );
  }

  return (
    <div className="min-h-screen relative">
      <CurtainLoader ready={!loading && !!diaryData} onOpen={handleCurtainOpen} />

      <BackgroundRenderer />

      {/* Back link */}
      <div className="fixed top-3 sm:top-4 left-3 sm:left-4 z-30 flex items-center gap-2">
        <Link
          href="/"
          className="px-2 py-1 sm:px-3 sm:py-1.5 rounded-lg text-[10px] sm:text-xs font-body bg-black/20 text-white/50 hover:bg-black/30 hover:text-white/80 backdrop-blur-md transition-all border border-white/5"
        >
          ← Home
        </Link>
      </div>

      {/* Top-right buttons: Anon message + Admin gear */}
      <div className="fixed top-3 sm:top-4 right-3 sm:right-4 z-30 flex items-center gap-2">
        <AnonMessageButton />

        <Link
          href="/admin/login"
          className="w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-black/20 backdrop-blur-md flex items-center justify-center text-white/15 hover:text-white/50 transition-all border border-white/5"
          title="Admin"
        >
          <svg className="w-3 h-3 sm:w-3.5 sm:h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="3" />
            <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
          </svg>
        </Link>
      </div>

      {diaryData && (
        <BookViewer
          title={diaryData.diary.title}
          poems={poems}
          settings={settings}
          diarySlug={slug}
          initialPoemId={initialPoemId}
        />
      )}

      {/* Bottom-right: Review icon (desktop only) + Theme switcher */}
      <div className="fixed bottom-6 right-4 sm:right-6 z-50 flex items-center gap-2.5">
        <button
          onClick={() => setReviewsOpen(!reviewsOpen)}
          className="hidden sm:flex w-11 h-11 rounded-full shadow-lg items-center justify-center backdrop-blur-md transition-all hover:scale-110 active:scale-95"
          style={{
            background: reviewsOpen ? "rgba(255,255,255,0.15)" : "rgba(255,255,255,0.08)",
            border: `1.5px solid ${reviewsOpen ? "rgba(255,255,255,0.25)" : "rgba(255,255,255,0.15)"}`,
            boxShadow: "0 4px 20px rgba(0,0,0,0.2)",
          }}
          title={reviewsOpen ? "Hide Reviews" : "Show Reviews"}
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke={reviewsOpen ? "rgba(255,255,255,0.7)" : "rgba(255,255,255,0.5)"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          </svg>
        </button>
        {settings.allowUserThemeChange && <ThemeSwitcher inline />}
      </div>

      {/* Desktop: slide-in review panel (open by default) */}
      <ReviewPanel
        diarySlug={slug}
        poems={poemOptions}
        isOpen={reviewsOpen}
        onClose={() => setReviewsOpen(false)}
      />

      {/* Mobile: collapsible review section at bottom */}
      <MobileReviewSection diarySlug={slug} poems={poemOptions} />

      <div className="relative z-10">
        <CopyrightFooter variant="dark" />
      </div>
    </div>
  );
}
