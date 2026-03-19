import React from "react";
import PageWrapper from "./PageWrapper";
import { Poetry } from "@/lib/store/types";

const LINES_PER_PAGE = 16;

interface IndexPageProps {
  poems: Poetry[];
  diaryTitle: string;
  ruled?: boolean;
  onNavigate: (pageNumber: number) => void;
  pageColor?: string;
  fontColor?: string;
  titleColor?: string;
  ruleLineColor?: string;
}

const IndexPage = React.forwardRef<HTMLDivElement, IndexPageProps>(
  ({ poems, diaryTitle, ruled = true, onNavigate, pageColor, fontColor = "#2a1808", titleColor = "#3a2010", ruleLineColor }, ref) => {
    const sorted = [...poems].sort((a, b) => a.order - b.order);

    // Page 0=cover, 1=blank, 2=index, poems from 3+
    const poemPageMap: { poem: Poetry; startPage: number }[] = [];
    let currentBookPage = 3;
    for (const poem of sorted) {
      poemPageMap.push({ poem, startPage: currentBookPage });
      const lineCount = poem.content.split("\n").length;
      const pagesNeeded = Math.max(1, Math.ceil(lineCount / LINES_PER_PAGE));
      currentBookPage += pagesNeeded;
    }

    return (
      <PageWrapper
        ref={ref}
        pageNumber={1}
        diaryTitle={diaryTitle}
        ruled={ruled}
        pageColor={pageColor}
        ruleLineColor={ruleLineColor}
        titleColor={titleColor}
      >
        <div className="h-full flex flex-col">
          <h2
            className="font-heading text-lg text-center mb-1 mt-1"
            style={{ color: titleColor }}
          >
            Index
          </h2>
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="w-6 h-px" style={{ background: `${titleColor}25` }} />
            <div className="w-1 h-1 rotate-45" style={{ background: `${titleColor}30` }} />
            <div className="w-6 h-px" style={{ background: `${titleColor}25` }} />
          </div>

          <div className="space-y-1">
            {poemPageMap.map(({ poem, startPage }) => {
              const isHindi = poem.language === "hindi";
              return (
                <button
                  key={poem.id}
                  onClick={() => onNavigate(startPage)}
                  className="w-full flex items-end gap-1 group text-left py-0.5"
                  style={{ color: fontColor }}
                >
                  <span
                    className={`text-[11px] group-hover:opacity-60 transition-opacity truncate max-w-[70%] ${
                      isHindi ? "font-hindi" : "font-body italic"
                    }`}
                  >
                    {poem.title}
                  </span>
                  <span
                    className="flex-1 border-b border-dotted mb-0.5 min-w-[10px]"
                    style={{ borderColor: `${fontColor}18` }}
                  />
                  <span className="font-body text-[10px] flex-shrink-0" style={{ opacity: 0.3 }}>
                    {startPage}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </PageWrapper>
    );
  }
);

IndexPage.displayName = "IndexPage";
export default IndexPage;
