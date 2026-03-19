import { v4 as uuidv4 } from "uuid";
import { connectDB } from "./mongo-connection";
import {
  PoemModel,
  DiaryModel,
  ReviewModel,
  MessageModel,
  SettingsModel,
} from "./mongo-models";
import { DataStore } from "./store";
import {
  AnonMessage,
  Diary,
  DiaryData,
  Poetry,
  Review,
  SiteSettings,
  VersionKey,
} from "./types";
import { slugify, uniqueTag } from "../slugify";

function toDiary(doc: Record<string, unknown>): Diary {
  return {
    id: doc.diaryId as string,
    slug: doc.slug as string,
    title: doc.title as string,
    description: (doc.description as string) || "",
    defaultTheme: doc.defaultTheme as Diary["defaultTheme"],
    activeVersion: doc.activeVersion as VersionKey,
    createdAt: (doc.createdAt as Date).toISOString(),
    updatedAt: (doc.updatedAt as Date).toISOString(),
  };
}

function toPoetry(doc: Record<string, unknown>): Poetry {
  return {
    id: doc.poemId as string,
    diaryId: doc.diaryId as string,
    title: doc.title as string,
    titleHindi: doc.titleHindi as string | undefined,
    tag: doc.tag as string,
    content: (doc.content as string) || "",
    language: doc.language as Poetry["language"],
    textAlign: doc.textAlign as Poetry["textAlign"],
    defaultTheme: doc.defaultTheme as Poetry["defaultTheme"],
    order: (doc.order as number) || 0,
    createdAt: (doc.createdAt as Date).toISOString(),
    updatedAt: (doc.updatedAt as Date).toISOString(),
  };
}

function toReview(doc: Record<string, unknown>): Review {
  return {
    id: doc.reviewId as string,
    poetryId: (doc.poetryId as string) || "",
    diarySlug: doc.diarySlug as string,
    author: doc.author as string,
    text: doc.text as string,
    approved: !!doc.approved,
    createdAt: (doc.createdAt as Date).toISOString(),
  };
}

function toMessage(doc: Record<string, unknown>): AnonMessage {
  return {
    id: doc.messageId as string,
    message: doc.message as string,
    createdAt: (doc.createdAt as Date).toISOString(),
    read: !!doc.read,
  };
}

const DEFAULT_SETTINGS: SiteSettings = {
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

export class MongoStore implements DataStore {
  private async db() {
    await connectDB();
  }

  async getAllDiaries(): Promise<Diary[]> {
    await this.db();
    const docs = await DiaryModel.find().sort({ createdAt: 1 }).lean();
    return docs.map((d) => toDiary(d as Record<string, unknown>));
  }

  async getDiary(slug: string): Promise<DiaryData | null> {
    await this.db();
    const doc = await DiaryModel.findOne({ slug }).lean();
    if (!doc) return null;

    const diary = toDiary(doc as Record<string, unknown>);
    const versions: Record<VersionKey, Poetry[]> = {
      live: [],
      backup: [],
      previous: [],
    };

    for (const vk of ["live", "backup", "previous"] as VersionKey[]) {
      const poems = await PoemModel.find({ diarySlug: slug, versionKey: vk })
        .sort({ order: 1 })
        .lean();
      versions[vk] = poems.map((p) => toPoetry(p as Record<string, unknown>));
    }

    return { diary, versions };
  }

  async getPoetry(diarySlug: string, version?: VersionKey): Promise<Poetry[]> {
    await this.db();
    const diaryDoc = await DiaryModel.findOne({ slug: diarySlug }).lean();
    if (!diaryDoc) return [];
    const vk = version ?? (diaryDoc as Record<string, unknown>).activeVersion as VersionKey;
    const poems = await PoemModel.find({ diarySlug, versionKey: vk })
      .sort({ order: 1 })
      .lean();
    return poems.map((p) => toPoetry(p as Record<string, unknown>));
  }

  async getPoem(id: string): Promise<Poetry | null> {
    await this.db();
    const doc = await PoemModel.findOne({ poemId: id }).lean();
    if (!doc) return null;
    return toPoetry(doc as Record<string, unknown>);
  }

  async createPoem(
    diarySlug: string,
    poem: Omit<Poetry, "id" | "tag" | "createdAt" | "updatedAt">
  ): Promise<Poetry> {
    await this.db();
    const diaryDoc = await DiaryModel.findOne({ slug: diarySlug }).lean();
    if (!diaryDoc) throw new Error(`Diary ${diarySlug} not found`);

    const vk = (diaryDoc as Record<string, unknown>).activeVersion as VersionKey;
    const existing = await PoemModel.find({ diarySlug, versionKey: vk }).lean();
    const existingTags = existing.map((p) => (p as Record<string, unknown>).tag as string).filter(Boolean);
    const tag = uniqueTag(slugify(poem.title), existingTags);

    const poemId = uuidv4();
    const doc = await PoemModel.create({
      poemId,
      diarySlug,
      diaryId: poem.diaryId,
      versionKey: vk,
      title: poem.title,
      titleHindi: poem.titleHindi,
      tag,
      content: poem.content,
      language: poem.language,
      textAlign: poem.textAlign,
      defaultTheme: poem.defaultTheme,
      order: poem.order,
    });

    return toPoetry(doc.toObject() as Record<string, unknown>);
  }

  async updatePoem(id: string, updates: Partial<Poetry>): Promise<Poetry | null> {
    await this.db();
    const { id: _id, createdAt: _ca, ...safeUpdates } = updates;
    void _id;
    void _ca;
    const doc = await PoemModel.findOneAndUpdate(
      { poemId: id },
      { $set: safeUpdates },
      { new: true }
    ).lean();
    if (!doc) return null;
    return toPoetry(doc as Record<string, unknown>);
  }

  async deletePoem(id: string): Promise<boolean> {
    await this.db();
    const result = await PoemModel.deleteOne({ poemId: id });
    return result.deletedCount > 0;
  }

  async publishVersion(diarySlug: string, from: VersionKey, to: VersionKey): Promise<boolean> {
    await this.db();
    const diaryDoc = await DiaryModel.findOne({ slug: diarySlug });
    if (!diaryDoc) return false;

    await PoemModel.deleteMany({ diarySlug, versionKey: to });

    const sourcePoems = await PoemModel.find({ diarySlug, versionKey: from }).lean();
    const copies = sourcePoems.map((p) => {
      const obj = p as Record<string, unknown>;
      return {
        ...obj,
        _id: undefined,
        poemId: uuidv4(),
        versionKey: to,
      };
    });
    if (copies.length > 0) {
      await PoemModel.insertMany(copies);
    }

    diaryDoc.updatedAt = new Date();
    await diaryDoc.save();
    return true;
  }

  async swapVersions(diarySlug: string, a: VersionKey, b: VersionKey): Promise<boolean> {
    await this.db();
    const diaryDoc = await DiaryModel.findOne({ slug: diarySlug });
    if (!diaryDoc) return false;

    const tempKey = `_swap_${Date.now()}`;
    await PoemModel.updateMany({ diarySlug, versionKey: a }, { $set: { versionKey: tempKey } });
    await PoemModel.updateMany({ diarySlug, versionKey: b }, { $set: { versionKey: a } });
    await PoemModel.updateMany({ diarySlug, versionKey: tempKey }, { $set: { versionKey: b } });

    diaryDoc.updatedAt = new Date();
    await diaryDoc.save();
    return true;
  }

  async getReviews(poetryId: string, approvedOnly = true): Promise<Review[]> {
    await this.db();
    const filter: Record<string, unknown> = { poetryId };
    if (approvedOnly) filter.approved = true;
    const docs = await ReviewModel.find(filter).sort({ createdAt: -1 }).lean();
    return docs.map((d) => toReview(d as Record<string, unknown>));
  }

  async getReviewsByDiary(diarySlug: string, approvedOnly = true): Promise<Review[]> {
    await this.db();
    const filter: Record<string, unknown> = { diarySlug };
    if (approvedOnly) filter.approved = true;
    const docs = await ReviewModel.find(filter).sort({ createdAt: -1 }).lean();
    return docs.map((d) => toReview(d as Record<string, unknown>));
  }

  async getPendingReviews(diarySlug?: string): Promise<Review[]> {
    await this.db();
    const filter: Record<string, unknown> = { approved: false };
    if (diarySlug) filter.diarySlug = diarySlug;
    const docs = await ReviewModel.find(filter).sort({ createdAt: -1 }).lean();
    return docs.map((d) => toReview(d as Record<string, unknown>));
  }

  async getAllReviews(): Promise<Review[]> {
    await this.db();
    const docs = await ReviewModel.find().sort({ createdAt: -1 }).lean();
    return docs.map((d) => toReview(d as Record<string, unknown>));
  }

  async addReview(review: Omit<Review, "id" | "approved" | "createdAt">): Promise<Review> {
    await this.db();
    const doc = await ReviewModel.create({
      reviewId: uuidv4(),
      poetryId: review.poetryId || "",
      diarySlug: review.diarySlug,
      author: review.author,
      text: review.text,
      approved: false,
    });
    return toReview(doc.toObject() as Record<string, unknown>);
  }

  async approveReview(reviewId: string): Promise<boolean> {
    await this.db();
    const result = await ReviewModel.updateOne({ reviewId }, { $set: { approved: true } });
    return result.modifiedCount > 0;
  }

  async deleteReview(reviewId: string): Promise<boolean> {
    await this.db();
    const result = await ReviewModel.deleteOne({ reviewId });
    return result.deletedCount > 0;
  }

  async getMessages(): Promise<AnonMessage[]> {
    await this.db();
    const docs = await MessageModel.find().sort({ createdAt: -1 }).lean();
    return docs.map((d) => toMessage(d as Record<string, unknown>));
  }

  async addMessage(message: string): Promise<AnonMessage> {
    await this.db();
    const doc = await MessageModel.create({
      messageId: uuidv4(),
      message,
      read: false,
    });
    return toMessage(doc.toObject() as Record<string, unknown>);
  }

  async markMessageRead(id: string): Promise<boolean> {
    await this.db();
    const result = await MessageModel.updateOne({ messageId: id }, { $set: { read: true } });
    return result.modifiedCount > 0;
  }

  async deleteMessage(id: string): Promise<boolean> {
    await this.db();
    const result = await MessageModel.deleteOne({ messageId: id });
    return result.deletedCount > 0;
  }

  async getSettings(): Promise<SiteSettings> {
    await this.db();
    const doc = await SettingsModel.findOne({ key: "site" }).lean();
    if (!doc) {
      await SettingsModel.create({ key: "site", ...DEFAULT_SETTINGS });
      return { ...DEFAULT_SETTINGS };
    }
    const obj = doc as Record<string, unknown>;
    return {
      ruledPages: obj.ruledPages as boolean,
      defaultTheme: obj.defaultTheme as SiteSettings["defaultTheme"],
      allowUserThemeChange: obj.allowUserThemeChange as boolean,
      fontFamily: obj.fontFamily as string,
      fontColor: obj.fontColor as string,
      fontSize: obj.fontSize as SiteSettings["fontSize"],
      pageColor: obj.pageColor as string,
      pageTitleColor: obj.pageTitleColor as string,
      coverStyle: obj.coverStyle as SiteSettings["coverStyle"],
      ruleLineColor: obj.ruleLineColor as string,
    };
  }

  async updateSettings(updates: Partial<SiteSettings>): Promise<SiteSettings> {
    await this.db();
    await SettingsModel.updateOne(
      { key: "site" },
      { $set: updates },
      { upsert: true }
    );
    return this.getSettings();
  }
}
