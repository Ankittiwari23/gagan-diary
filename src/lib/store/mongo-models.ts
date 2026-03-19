import mongoose, { Schema, Document } from "mongoose";

/* ─── Poem ─── */

export interface PoemDoc extends Document {
  poemId: string;
  diarySlug: string;
  diaryId: string;
  versionKey: string;
  title: string;
  titleHindi?: string;
  tag: string;
  content: string;
  language: "hindi" | "english";
  textAlign?: "left" | "center" | "right";
  defaultTheme: string;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

const PoemSchema = new Schema<PoemDoc>(
  {
    poemId: { type: String, required: true, unique: true, index: true },
    diarySlug: { type: String, required: true, index: true },
    diaryId: { type: String, required: true },
    versionKey: { type: String, required: true, enum: ["live", "backup", "previous"], default: "live" },
    title: { type: String, required: true },
    titleHindi: { type: String },
    tag: { type: String, required: true },
    content: { type: String, default: "" },
    language: { type: String, enum: ["hindi", "english"], default: "hindi" },
    textAlign: { type: String, enum: ["left", "center", "right"] },
    defaultTheme: { type: String, default: "night-stars" },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

PoemSchema.index({ diarySlug: 1, versionKey: 1 });

/* ─── Diary ─── */

export interface DiaryDoc extends Document {
  diaryId: string;
  slug: string;
  title: string;
  description: string;
  defaultTheme: string;
  activeVersion: string;
  createdAt: Date;
  updatedAt: Date;
}

const DiarySchema = new Schema<DiaryDoc>(
  {
    diaryId: { type: String, required: true, unique: true },
    slug: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true },
    description: { type: String, default: "" },
    defaultTheme: { type: String, default: "night-stars" },
    activeVersion: { type: String, enum: ["live", "backup", "previous"], default: "live" },
  },
  { timestamps: true }
);

/* ─── Review ─── */

export interface ReviewDoc extends Document {
  reviewId: string;
  poetryId: string;
  diarySlug: string;
  author: string;
  text: string;
  approved: boolean;
  createdAt: Date;
}

const ReviewSchema = new Schema<ReviewDoc>(
  {
    reviewId: { type: String, required: true, unique: true, index: true },
    poetryId: { type: String, default: "" },
    diarySlug: { type: String, required: true, index: true },
    author: { type: String, required: true },
    text: { type: String, required: true },
    approved: { type: Boolean, default: false },
  },
  { timestamps: true }
);

ReviewSchema.index({ diarySlug: 1, approved: 1 });

/* ─── Anonymous Message ─── */

export interface MessageDoc extends Document {
  messageId: string;
  message: string;
  read: boolean;
  createdAt: Date;
}

const MessageSchema = new Schema<MessageDoc>(
  {
    messageId: { type: String, required: true, unique: true, index: true },
    message: { type: String, required: true },
    read: { type: Boolean, default: false },
  },
  { timestamps: true }
);

/* ─── Site Settings (singleton) ─── */

export interface SettingsDoc extends Document {
  key: string;
  ruledPages: boolean;
  defaultTheme: string;
  allowUserThemeChange: boolean;
  fontFamily: string;
  fontColor: string;
  fontSize: string;
  pageColor: string;
  pageTitleColor: string;
  coverStyle: string;
  ruleLineColor: string;
}

const SettingsSchema = new Schema<SettingsDoc>(
  {
    key: { type: String, default: "site", unique: true },
    ruledPages: { type: Boolean, default: true },
    defaultTheme: { type: String, default: "night-stars" },
    allowUserThemeChange: { type: Boolean, default: true },
    fontFamily: { type: String, default: "default" },
    fontColor: { type: String, default: "#2a1808" },
    fontSize: { type: String, enum: ["small", "medium", "large"], default: "medium" },
    pageColor: { type: String, default: "#fefcf7" },
    pageTitleColor: { type: String, default: "#3a2010" },
    coverStyle: { type: String, default: "dark-leather" },
    ruleLineColor: { type: String, default: "#64503c" },
  },
  { timestamps: true }
);

/* ─── Model Exports (prevent re-compilation in dev) ─── */

export const PoemModel = mongoose.models.Poem || mongoose.model<PoemDoc>("Poem", PoemSchema);
export const DiaryModel = mongoose.models.Diary || mongoose.model<DiaryDoc>("Diary", DiarySchema);
export const ReviewModel = mongoose.models.Review || mongoose.model<ReviewDoc>("Review", ReviewSchema);
export const MessageModel = mongoose.models.Message || mongoose.model<MessageDoc>("Message", MessageSchema);
export const SettingsModel = mongoose.models.Settings || mongoose.model<SettingsDoc>("Settings", SettingsSchema);
