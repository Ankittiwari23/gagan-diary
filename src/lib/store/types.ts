export type ThemeId =
  | "night-stars"
  | "moonlit"
  | "sunset"
  | "rain"
  | "spring"
  | "vintage";

export type VersionKey = "live" | "backup" | "previous";

export interface Poetry {
  id: string;
  diaryId: string;
  title: string;
  titleHindi?: string;
  tag: string;
  content: string;
  language: "hindi" | "english";
  textAlign?: "left" | "center" | "right";
  defaultTheme: ThemeId;
  order: number;
  createdAt: string;
  updatedAt: string;
}

export interface Diary {
  id: string;
  slug: string;
  title: string;
  description: string;
  defaultTheme: ThemeId;
  activeVersion: VersionKey;
  createdAt: string;
  updatedAt: string;
}

export interface DiaryData {
  diary: Diary;
  versions: Record<VersionKey, Poetry[]>;
}

export interface Review {
  id: string;
  poetryId: string;
  diarySlug: string;
  author: string;
  text: string;
  approved: boolean;
  createdAt: string;
}

export interface DiariesFile {
  diaries: DiaryData[];
}

export interface ReviewsFile {
  reviews: Review[];
}

export interface AnonMessage {
  id: string;
  message: string;
  createdAt: string;
  read: boolean;
}

export interface MessagesFile {
  messages: AnonMessage[];
}

export interface SiteSettings {
  ruledPages: boolean;
  defaultTheme: ThemeId;
  allowUserThemeChange: boolean;
  fontFamily: string;
  fontColor: string;
  fontSize: "small" | "medium" | "large";
  pageColor: string;
  pageTitleColor: string;
  coverStyle: "dark-leather" | "navy" | "maroon" | "forest" | "black";
  ruleLineColor: string;
}
