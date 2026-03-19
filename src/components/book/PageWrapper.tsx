import React from "react";

interface PageWrapperProps {
  children: React.ReactNode;
  pageNumber?: number;
  diaryTitle?: string;
  ruled?: boolean;
  className?: string;
  style?: React.CSSProperties;
  pageColor?: string;
  ruleLineColor?: string;
  titleColor?: string;
}

const PageWrapper = React.forwardRef<HTMLDivElement, PageWrapperProps>(
  (
    {
      children,
      pageNumber,
      diaryTitle,
      ruled = true,
      className = "",
      style,
      pageColor = "#fefcf7",
      ruleLineColor = "#64503c",
      titleColor = "#3a2010",
    },
    ref
  ) => {
    return (
      <div
        ref={ref}
        className={`page-inner ${className}`}
        style={{
          ...style,
          backgroundColor: pageColor,
          position: "relative",
          boxSizing: "border-box",
          height: "100%",
          overflow: "hidden",
        }}
      >
        {/* Ruled lines */}
        {ruled && (
          <div
            className="absolute pointer-events-none"
            style={{ top: 36, left: 0, right: 0, bottom: 0 }}
          >
            {Array.from({ length: 30 }).map((_, i) => (
              <div
                key={i}
                style={{
                  width: "100%",
                  height: 0,
                  marginTop: i === 0 ? 0 : 22,
                  borderBottom: `1px solid ${ruleLineColor}15`,
                }}
              />
            ))}
          </div>
        )}

        {/* Left margin line */}
        {ruled && (
          <div
            className="absolute pointer-events-none"
            style={{
              top: 0,
              bottom: 0,
              left: 22,
              width: 1,
              backgroundColor: "rgba(200, 80, 80, 0.12)",
            }}
          />
        )}

        {/* Binding shadow */}
        <div
          className="absolute top-0 left-0 h-full pointer-events-none"
          style={{
            width: 6,
            background: "linear-gradient(to right, rgba(0,0,0,0.05), transparent)",
          }}
        />

        <div className="relative z-10 h-full flex flex-col">
          {/* Diary title header */}
          {diaryTitle && (
            <div
              className="text-center pt-2 pb-1"
              style={{ borderBottom: `1px solid ${ruleLineColor}10` }}
            >
              <span
                className="font-heading text-[7px] tracking-[0.15em] uppercase"
                style={{ color: `${titleColor}33` }}
              >
                {diaryTitle}
              </span>
            </div>
          )}

          {/* Content area - minimal padding to prevent clipping */}
          <div
            className="flex-1 py-2"
            style={{
              paddingLeft: ruled ? 30 : 14,
              paddingRight: 14,
            }}
          >
            {children}
          </div>

          {/* Page number */}
          {pageNumber !== undefined && (
            <div className="text-center pb-2">
              <span
                className="text-[8px] font-body italic"
                style={{ color: `${titleColor}30` }}
              >
                {pageNumber}
              </span>
            </div>
          )}
        </div>
      </div>
    );
  }
);

PageWrapper.displayName = "PageWrapper";
export default PageWrapper;
