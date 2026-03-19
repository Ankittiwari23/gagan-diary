import { AnonMessage, Diary, DiaryData, Poetry, Review, SiteSettings, VersionKey } from "./types";

export interface DataStore {
  getAllDiaries(): Promise<Diary[]>;
  getDiary(slug: string): Promise<DiaryData | null>;

  getPoetry(diarySlug: string, version?: VersionKey): Promise<Poetry[]>;
  getPoem(id: string): Promise<Poetry | null>;
  createPoem(diarySlug: string, poem: Omit<Poetry, "id" | "tag" | "createdAt" | "updatedAt">): Promise<Poetry>;
  updatePoem(id: string, updates: Partial<Poetry>): Promise<Poetry | null>;
  deletePoem(id: string): Promise<boolean>;

  publishVersion(diarySlug: string, from: VersionKey, to: VersionKey): Promise<boolean>;
  swapVersions(diarySlug: string, a: VersionKey, b: VersionKey): Promise<boolean>;

  getReviews(poetryId: string, approvedOnly?: boolean): Promise<Review[]>;
  getReviewsByDiary(diarySlug: string, approvedOnly?: boolean): Promise<Review[]>;
  getPendingReviews(diarySlug?: string): Promise<Review[]>;
  addReview(review: Omit<Review, "id" | "approved" | "createdAt">): Promise<Review>;
  approveReview(reviewId: string): Promise<boolean>;
  deleteReview(reviewId: string): Promise<boolean>;

  getMessages(): Promise<AnonMessage[]>;
  addMessage(message: string): Promise<AnonMessage>;
  markMessageRead(id: string): Promise<boolean>;
  deleteMessage(id: string): Promise<boolean>;

  getAllReviews(): Promise<Review[]>;

  getSettings(): Promise<SiteSettings>;
  updateSettings(settings: Partial<SiteSettings>): Promise<SiteSettings>;
}
