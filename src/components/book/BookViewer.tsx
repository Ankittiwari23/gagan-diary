"use client";

import React, { useRef, useState, useEffect, useCallback, useMemo } from "react";
import HTMLFlipBook from "react-pageflip";
import Cover from "./Cover";
import BlankPage from "./BlankPage";
import IndexPage from "./IndexPage";
import PoetryPage from "./PoetryPage";
import { Poetry, SiteSettings } from "@/lib/store/types";

const LINES_PER_PAGE = 16;

interface BookPage {
  type: "cover" | "blank" | "index" | "poetry";
  poemId?: string;
  poemTitle?: string;
  poemTag?: string;
  poemLanguage?: "hindi" | "english";
  poemTextAlign?: "left" | "center" | "right";
  lines?: string[];
  isFirstPageOfPoem?: boolean;
}

const COVER_STYLES: Record<string, { bg: string; text: string; accent: string }> = {
  "dark-leather": {
    bg: "linear-gradient(145deg, #0e0500 0%, #1a0a02 20%, #2c1608 40%, #3a1c0a 55%, #2c1608 70%, #1a0a02 85%, #0e0500 100%)",
    text: "#D4A56A",
    accent: "#A07840",
  },
  navy: {
    bg: "linear-gradient(145deg, #020818 0%, #0a1838 20%, #142858 40%, #1a3068 55%, #142858 70%, #0a1838 85%, #020818 100%)",
    text: "#8EB4D8",
    accent: "#5588AA",
  },
  maroon: {
    bg: "linear-gradient(145deg, #0a0002 0%, #200810 20%, #381018 40%, #4a1820 55%, #381018 70%, #200810 85%, #0a0002 100%)",
    text: "#D4A0A8",
    accent: "#A06870",
  },
  forest: {
    bg: "linear-gradient(145deg, #020804 0%, #081a0c 20%, #102a18 40%, #183420 55%, #102a18 70%, #081a0c 85%, #020804 100%)",
    text: "#A0C8A8",
    accent: "#608868",
  },
  black: {
    bg: "linear-gradient(145deg, #000000 0%, #0a0a0a 20%, #151515 40%, #1a1a1a 55%, #151515 70%, #0a0a0a 85%, #000000 100%)",
    text: "#C8C8C8",
    accent: "#888888",
  },
};

interface BookViewerProps {
  title: string;
  poems: Poetry[];
  settings: SiteSettings;
  diarySlug?: string;
  initialPoemId?: string;
}

function splitPoemIntoPages(poem: Poetry): BookPage[] {
  const allLines = poem.content.split("\n");
  const pages: BookPage[] = [];

  for (let i = 0; i < allLines.length; i += LINES_PER_PAGE) {
    const chunk = allLines.slice(i, i + LINES_PER_PAGE);
    pages.push({
      type: "poetry",
      poemId: poem.id,
      poemTitle: poem.title,
      poemTag: poem.tag,
      poemLanguage: poem.language,
      poemTextAlign: poem.textAlign || "center",
      lines: chunk,
      isFirstPageOfPoem: i === 0,
    });
  }

  if (pages.length === 0) {
    pages.push({
      type: "poetry",
      poemId: poem.id,
      poemTitle: poem.title,
      poemTag: poem.tag,
      poemLanguage: poem.language,
      poemTextAlign: poem.textAlign || "center",
      lines: [""],
      isFirstPageOfPoem: true,
    });
  }

  return pages;
}

export default function BookViewer({
  title,
  poems,
  settings,
  diarySlug,
  initialPoemId,
}: BookViewerProps) {
  const bookRef = useRef<any>(null);
  const [dimensions, setDimensions] = useState({ width: 400, height: 560 });
  const [isMobile, setIsMobile] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);
  const [bookReady, setBookReady] = useState(false);

  const sorted = useMemo(
    () => [...poems].sort((a, b) => a.order - b.order),
    [poems]
  );

  const coverColors = useMemo(
    () => COVER_STYLES[settings.coverStyle || "dark-leather"] || COVER_STYLES["dark-leather"],
    [settings.coverStyle]
  );

  /*
   * showCover={true} layout:
   *   Page 0 = front cover (shown ALONE on right — closed book)
   *   Pages 1..n-2 = inner page spreads (pairs)
   *   Page n-1 = back cover (shown ALONE on left — closing book)
   *
   * Inner page count (total - 2) must be even for clean spreads.
   * So total must be even.
   */
  const bookPages = useMemo<BookPage[]>(() => {
    const pages: BookPage[] = [
      { type: "cover" },   // page 0: front cover (alone, right)
      { type: "blank" },   // page 1: inside front cover
      { type: "index" },   // page 2: table of contents
    ];
    for (const poem of sorted) {
      pages.push(...splitPoemIntoPages(poem));
    }
    // Back cover will be the last page (alone, left)
    // Before that, pad with blanks so inner count is even
    // Inner pages = total - 2 (excluding first and last)
    // We need (current length - 1 + back_cover) to be even → current length must be odd before adding back cover
    if (pages.length % 2 === 0) {
      pages.push({ type: "blank" });
    }
    pages.push({ type: "cover" }); // back cover
    return pages;
  }, [sorted]);

  const totalPages = bookPages.length;

  const poemStartPages = useMemo(() => {
    const map: Record<string, number> = {};
    bookPages.forEach((page, idx) => {
      if (page.type === "poetry" && page.isFirstPageOfPoem && page.poemId) {
        map[page.poemId] = idx;
      }
    });
    return map;
  }, [bookPages]);

  const currentPoemTitle = useMemo(() => {
    const page = bookPages[currentPage];
    if (page?.type === "poetry") return page.poemTitle || "";
    if (page?.type === "index") return "Index";
    return "";
  }, [currentPage, bookPages]);

  // Last poem title for >> tooltip
  const lastPoemTitle = useMemo(() => {
    const last = sorted[sorted.length - 1];
    return last?.title || "";
  }, [sorted]);

  // Last poem start page for >> navigation
  const lastPoemPage = useMemo(() => {
    const last = sorted[sorted.length - 1];
    return last ? poemStartPages[last.id] : undefined;
  }, [sorted, poemStartPages]);

  const updateDimensions = useCallback(() => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const mobile = w < 768;
    setIsMobile(mobile);

    if (mobile) {
      const pageW = Math.min(w - 40, 340);
      const maxH = h - 140;
      const pageH = Math.min(maxH, Math.floor(pageW * 1.4));
      setDimensions({ width: pageW, height: pageH });
    } else {
      const availH = h - 100;
      const pageH = Math.min(availH, 580);
      const pageW = Math.min(Math.floor(pageH / 1.45), 400);
      setDimensions({ width: pageW, height: pageH });
    }
  }, []);

  useEffect(() => {
    updateDimensions();
    window.addEventListener("resize", updateDimensions);
    return () => window.removeEventListener("resize", updateDimensions);
  }, [updateDimensions]);

  useEffect(() => {
    if (initialPoemId && poemStartPages[initialPoemId] !== undefined) {
      setTimeout(() => {
        bookRef.current?.pageFlip()?.flip(poemStartPages[initialPoemId]);
      }, 600);
    }
  }, [initialPoemId, poemStartPages]);

  const flipTo = useCallback((page: number) => {
    bookRef.current?.pageFlip()?.flip(page);
  }, []);

  const onFlip = useCallback((e: any) => {
    const pageIdx = e.data;
    setCurrentPage(pageIdx);
    if (diarySlug) {
      const page = bookPages[pageIdx];
      const tag = page?.type === "poetry" ? page.poemTag : undefined;
      const url = tag
        ? `/gagan-diary/${encodeURIComponent(diarySlug)}/${encodeURIComponent(tag)}`
        : `/gagan-diary/${encodeURIComponent(diarySlug)}`;
      window.history.replaceState(null, "", url);
    }
  }, [diarySlug, bookPages]);

  const onInit = useCallback(() => {
    setTimeout(() => setBookReady(true), 100);
  }, []);

  return (
    <div
      className="flex flex-col items-center justify-center min-h-screen relative z-10"
      style={{ "--page-bg": settings.pageColor || "#fefcf7" } as React.CSSProperties}
    >
      {/* Fixed container — overflow hidden stops shaking, fully transparent bg */}
      <div
        style={{
          width: isMobile ? dimensions.width : dimensions.width * 2,
          height: dimensions.height,
          position: "relative",
          overflow: "hidden",
          backgroundColor: "transparent",
          opacity: bookReady ? 1 : 0,
          transition: "opacity 0.4s ease-in",
        }}
      >
        {/* @ts-expect-error react-pageflip types */}
        <HTMLFlipBook
          ref={bookRef}
          width={dimensions.width}
          height={dimensions.height}
          size="fixed"
          minWidth={240}
          maxWidth={400}
          minHeight={350}
          maxHeight={580}
          showCover={true}
          mobileScrollSupport={true}
          usePortrait={isMobile}
          startPage={0}
          drawShadow={false}
          flippingTime={600}
          useMouseEvents={true}
          swipeDistance={20}
          showPageCorners={true}
          maxShadowOpacity={0}
          onFlip={onFlip}
          onInit={onInit}
        >
          {bookPages.map((page, idx) => {
            if (page.type === "cover") {
              const isBack = idx === bookPages.length - 1;
              return (
                <Cover
                  key={isBack ? "back-cover" : "front-cover"}
                  title={isBack ? "" : title}
                  subtitle={isBack ? title : undefined}
                  themeColors={coverColors}
                />
              );
            }
            if (page.type === "blank") {
              return (
                <BlankPage
                  key={`blank-${idx}`}
                  diaryTitle={title}
                  ruled={settings.ruledPages}
                  pageColor={settings.pageColor}
                  ruleLineColor={settings.ruleLineColor}
                  titleColor={settings.pageTitleColor}
                />
              );
            }
            if (page.type === "index") {
              return (
                <IndexPage
                  key="index"
                  poems={sorted}
                  diaryTitle={title}
                  ruled={settings.ruledPages}
                  onNavigate={flipTo}
                  pageColor={settings.pageColor}
                  fontColor={settings.fontColor}
                  titleColor={settings.pageTitleColor}
                  ruleLineColor={settings.ruleLineColor}
                />
              );
            }
            return (
              <PoetryPage
                key={`${page.poemId}-${idx}`}
                title={page.poemTitle || ""}
                lines={page.lines || []}
                language={page.poemLanguage || "english"}
                textAlign={page.poemTextAlign || "center"}
                pageNumber={idx}
                diaryTitle={title}
                ruled={settings.ruledPages}
                isFirstPage={page.isFirstPageOfPoem}
                poetryId={page.poemId}
                pageColor={settings.pageColor}
                fontColor={settings.fontColor}
                titleColor={settings.pageTitleColor}
                ruleLineColor={settings.ruleLineColor}
              />
            );
          })}
        </HTMLFlipBook>
      </div>

      {/* Navigation:  <<  <  page  >  >>  */}
      <div className="flex items-center gap-2 sm:gap-3 mt-3 sm:mt-4 z-20" style={{ opacity: bookReady ? 1 : 0, transition: "opacity 0.4s ease-in" }}>
        {/* << Jump to Index */}
        <button
          onClick={() => flipTo(2)}
          disabled={currentPage <= 2}
          className="group relative w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center transition-all disabled:opacity-10 bg-white/10 hover:bg-white/20 text-white/60 backdrop-blur-sm border border-white/10"
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="11 18 5 12 11 6" />
            <polyline points="19 18 13 12 19 6" />
          </svg>
          <span className="absolute -top-8 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded bg-black/70 text-white text-[9px] font-body whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
            Index
          </span>
        </button>

        {/* < Previous page */}
        <button
          onClick={() => bookRef.current?.pageFlip()?.flipPrev()}
          disabled={currentPage === 0}
          className="w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center transition-all disabled:opacity-10 bg-white/10 hover:bg-white/20 text-white/60 backdrop-blur-sm border border-white/10"
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>

        {/* Page info — fixed width so buttons don't shift */}
        <div className="flex flex-col items-center" style={{ width: 70 }}>
          <span className="text-white/60 text-[10px] sm:text-[11px] font-body tracking-wider">
            {currentPage + 1} / {totalPages}
          </span>
          <span
            className="text-white/40 text-[8px] sm:text-[9px] font-body italic truncate max-w-full text-center"
            style={{ minHeight: 12 }}
          >
            {currentPoemTitle || "\u00A0"}
          </span>
        </div>

        {/* > Next page */}
        <button
          onClick={() => bookRef.current?.pageFlip()?.flipNext()}
          disabled={currentPage >= totalPages - 1}
          className="w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center transition-all disabled:opacity-10 bg-white/10 hover:bg-white/20 text-white/60 backdrop-blur-sm border border-white/10"
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>

        {/* >> Jump to last poem */}
        <button
          onClick={() => lastPoemPage !== undefined && flipTo(lastPoemPage)}
          disabled={lastPoemPage === undefined || currentPage >= (lastPoemPage ?? 0)}
          className="group relative w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center transition-all disabled:opacity-10 bg-white/10 hover:bg-white/20 text-white/60 backdrop-blur-sm border border-white/10"
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="13 18 19 12 13 6" />
            <polyline points="5 18 11 12 5 6" />
          </svg>
          <span className="absolute -top-8 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded bg-black/70 text-white text-[9px] font-body whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
            {lastPoemTitle}
          </span>
        </button>
      </div>
    </div>
  );
}
