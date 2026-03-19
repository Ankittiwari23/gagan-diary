import React from "react";
import PageWrapper from "./PageWrapper";
import CopyProtected from "@/components/ui/CopyProtected";

interface PoetryPageProps {
  title: string;
  lines: string[];
  language: "hindi" | "english";
  textAlign?: "left" | "center" | "right";
  pageNumber: number;
  diaryTitle: string;
  ruled?: boolean;
  isFirstPage?: boolean;
  poetryId?: string;
  pageColor?: string;
  fontColor?: string;
  titleColor?: string;
  ruleLineColor?: string;
}

function renderBoldText(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={i} className="font-bold" style={{ fontStyle: "inherit" }}>
          {part.slice(2, -2)}
        </strong>
      );
    }
    return part;
  });
}

const PoetryPage = React.forwardRef<HTMLDivElement, PoetryPageProps>(
  (
    {
      title,
      lines,
      language,
      textAlign = "center",
      pageNumber,
      diaryTitle,
      ruled = true,
      isFirstPage,
      poetryId,
      pageColor,
      fontColor = "#2a1808",
      titleColor = "#3a2010",
      ruleLineColor,
    },
    ref
  ) => {
    const isHindi = language === "hindi";
    const alignClass =
      textAlign === "left"
        ? "text-left"
        : textAlign === "right"
        ? "text-right"
        : "text-center";

    return (
      <PageWrapper
        ref={ref}
        pageNumber={pageNumber}
        diaryTitle={diaryTitle}
        ruled={ruled}
        pageColor={pageColor}
        ruleLineColor={ruleLineColor}
        titleColor={titleColor}
      >
        <CopyProtected className="h-full flex flex-col relative">
          {isFirstPage && (
            <h3
              className={`text-center mb-3 mt-1 ${
                isHindi
                  ? "font-hindi text-base sm:text-lg"
                  : "font-heading text-base sm:text-lg italic"
              }`}
              style={{ color: titleColor, wordWrap: "break-word" }}
            >
              {title}
            </h3>
          )}

          <div className="flex-1 flex flex-col justify-start">
            {lines.map((line, i) => (
              <p
                key={i}
                className={`${alignClass} ${
                  isHindi
                    ? "font-hindi text-[12px]"
                    : "font-body text-[12px] italic"
                }`}
                style={{
                  color: line.trim() ? fontColor : "transparent",
                  lineHeight: "22px",
                  wordWrap: "break-word",
                  overflowWrap: "break-word",
                }}
              >
                {line.trim() ? renderBoldText(line) : "\u00A0"}
              </p>
            ))}
          </div>

        </CopyProtected>
      </PageWrapper>
    );
  }
);

PoetryPage.displayName = "PoetryPage";
export default PoetryPage;
