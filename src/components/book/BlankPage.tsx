//blank
import React from "react";
import PageWrapper from "./PageWrapper";

interface BlankPageProps {
  diaryTitle?: string;
  ruled?: boolean;
  pageNumber?: number;
  pageColor?: string;
  ruleLineColor?: string;
  titleColor?: string;
}

const BlankPage = React.forwardRef<HTMLDivElement, BlankPageProps>(
  ({ diaryTitle, ruled = true, pageNumber, pageColor, ruleLineColor, titleColor }, ref) => {
    return (
      <PageWrapper
        ref={ref}
        diaryTitle={diaryTitle}
        ruled={ruled}
        pageNumber={pageNumber}
        pageColor={pageColor}
        ruleLineColor={ruleLineColor}
        titleColor={titleColor}
      >
        <div className="h-full" />
      </PageWrapper>
    );
  }
);

BlankPage.displayName = "BlankPage";
export default BlankPage;
