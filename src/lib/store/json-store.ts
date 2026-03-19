import fs from "fs";
import path from "path";
import { v4 as uuidv4 } from "uuid";
import {
  AnonMessage,
  Diary,
  DiaryData,
  DiariesFile,
  MessagesFile,
  Poetry,
  Review,
  ReviewsFile,
  SiteSettings,
  VersionKey,
} from "./types";
import { DataStore } from "./store";
import { slugify, uniqueTag } from "../slugify";

const DATA_DIR = path.join(process.cwd(), "data");
const DIARIES_FILE = path.join(DATA_DIR, "diaries.json");
const REVIEWS_FILE = path.join(DATA_DIR, "reviews.json");
const SETTINGS_FILE = path.join(DATA_DIR, "settings.json");
const MESSAGES_FILE = path.join(DATA_DIR, "messages.json");

function readDiaries(): DiariesFile {
  const raw = fs.readFileSync(DIARIES_FILE, "utf-8");
  const data: DiariesFile = JSON.parse(raw);
  let changed = false;
  for (const d of data.diaries) {
    for (const poems of Object.values(d.versions)) {
      const existingTags = poems.filter((p) => p.tag).map((p) => p.tag);
      for (const poem of poems) {
        if (!poem.tag) {
          poem.tag = uniqueTag(slugify(poem.title), existingTags);
          existingTags.push(poem.tag);
          changed = true;
        }
      }
    }
  }
  if (changed) {
    fs.writeFileSync(DIARIES_FILE, JSON.stringify(data, null, 2), "utf-8");
  }
  return data;
}

function writeDiaries(data: DiariesFile): void {
  fs.writeFileSync(DIARIES_FILE, JSON.stringify(data, null, 2), "utf-8");
}

function readReviews(): ReviewsFile {
  const raw = fs.readFileSync(REVIEWS_FILE, "utf-8");
  return JSON.parse(raw);
}

function writeReviews(data: ReviewsFile): void {
  fs.writeFileSync(REVIEWS_FILE, JSON.stringify(data, null, 2), "utf-8");
}

function findDiaryData(file: DiariesFile, slug: string): DiaryData | undefined {
  return file.diaries.find((d) => d.diary.slug === slug);
}

function readMessages(): MessagesFile {
  try {
    const raw = fs.readFileSync(MESSAGES_FILE, "utf-8");
    return JSON.parse(raw);
  } catch {
    return { messages: [] };
  }
}

function writeMessages(data: MessagesFile): void {
  fs.writeFileSync(MESSAGES_FILE, JSON.stringify(data, null, 2), "utf-8");
}

export class JsonStore implements DataStore {
  async getAllDiaries(): Promise<Diary[]> {
    const file = readDiaries();
    return file.diaries.map((d) => d.diary);
  }

  async getDiary(slug: string): Promise<DiaryData | null> {
    const file = readDiaries();
    return findDiaryData(file, slug) ?? null;
  }

  async getPoetry(diarySlug: string, version?: VersionKey): Promise<Poetry[]> {
    const file = readDiaries();
    const diaryData = findDiaryData(file, diarySlug);
    if (!diaryData) return [];
    const v = version ?? diaryData.diary.activeVersion;
    return diaryData.versions[v] ?? [];
  }

  async getPoem(id: string): Promise<Poetry | null> {
    const file = readDiaries();
    for (const diaryData of file.diaries) {
      for (const version of Object.values(diaryData.versions)) {
        const poem = version.find((p) => p.id === id);
        if (poem) return poem;
      }
    }
    return null;
  }

  async createPoem(
    diarySlug: string,
    poem: Omit<Poetry, "id" | "tag" | "createdAt" | "updatedAt">
  ): Promise<Poetry> {
    const file = readDiaries();
    const diaryData = findDiaryData(file, diarySlug);
    if (!diaryData) throw new Error(`Diary ${diarySlug} not found`);

    const version = diaryData.diary.activeVersion;
    const existingTags = diaryData.versions[version]
      .filter((p) => p.tag)
      .map((p) => p.tag);
    const tag = uniqueTag(slugify(poem.title), existingTags);

    const now = new Date().toISOString();
    const newPoem: Poetry = {
      ...poem,
      tag,
      id: uuidv4(),
      createdAt: now,
      updatedAt: now,
    };

    diaryData.versions[version].push(newPoem);
    writeDiaries(file);
    return newPoem;
  }

  async updatePoem(id: string, updates: Partial<Poetry>): Promise<Poetry | null> {
    const file = readDiaries();
    for (const diaryData of file.diaries) {
      for (const versionKey of Object.keys(diaryData.versions) as VersionKey[]) {
        const poems = diaryData.versions[versionKey];
        const idx = poems.findIndex((p) => p.id === id);
        if (idx !== -1) {
          poems[idx] = {
            ...poems[idx],
            ...updates,
            id: poems[idx].id,
            updatedAt: new Date().toISOString(),
          };
          writeDiaries(file);
          return poems[idx];
        }
      }
    }
    return null;
  }

  async deletePoem(id: string): Promise<boolean> {
    const file = readDiaries();
    for (const diaryData of file.diaries) {
      for (const versionKey of Object.keys(diaryData.versions) as VersionKey[]) {
        const poems = diaryData.versions[versionKey];
        const idx = poems.findIndex((p) => p.id === id);
        if (idx !== -1) {
          poems.splice(idx, 1);
          writeDiaries(file);
          return true;
        }
      }
    }
    return false;
  }

  async publishVersion(
    diarySlug: string,
    from: VersionKey,
    to: VersionKey
  ): Promise<boolean> {
    const file = readDiaries();
    const diaryData = findDiaryData(file, diarySlug);
    if (!diaryData) return false;

    diaryData.versions[to] = JSON.parse(JSON.stringify(diaryData.versions[from]));
    diaryData.diary.updatedAt = new Date().toISOString();
    writeDiaries(file);
    return true;
  }

  async swapVersions(
    diarySlug: string,
    a: VersionKey,
    b: VersionKey
  ): Promise<boolean> {
    const file = readDiaries();
    const diaryData = findDiaryData(file, diarySlug);
    if (!diaryData) return false;

    const temp = diaryData.versions[a];
    diaryData.versions[a] = diaryData.versions[b];
    diaryData.versions[b] = temp;
    diaryData.diary.updatedAt = new Date().toISOString();
    writeDiaries(file);
    return true;
  }

  async getReviews(poetryId: string, approvedOnly = true): Promise<Review[]> {
    const file = readReviews();
    return file.reviews.filter(
      (r) => r.poetryId === poetryId && (!approvedOnly || r.approved)
    );
  }

  async getReviewsByDiary(diarySlug: string, approvedOnly = true): Promise<Review[]> {
    const file = readReviews();
    return file.reviews.filter(
      (r) => r.diarySlug === diarySlug && (!approvedOnly || r.approved)
    );
  }

  async getPendingReviews(diarySlug?: string): Promise<Review[]> {
    const file = readReviews();
    return file.reviews.filter(
      (r) => !r.approved && (!diarySlug || r.diarySlug === diarySlug)
    );
  }

  async addReview(
    review: Omit<Review, "id" | "approved" | "createdAt">
  ): Promise<Review> {
    const file = readReviews();
    const newReview: Review = {
      ...review,
      id: uuidv4(),
      approved: false,
      createdAt: new Date().toISOString(),
    };
    file.reviews.push(newReview);
    writeReviews(file);
    return newReview;
  }

  async approveReview(reviewId: string): Promise<boolean> {
    const file = readReviews();
    const review = file.reviews.find((r) => r.id === reviewId);
    if (!review) return false;
    review.approved = true;
    writeReviews(file);
    return true;
  }

  async deleteReview(reviewId: string): Promise<boolean> {
    const file = readReviews();
    const idx = file.reviews.findIndex((r) => r.id === reviewId);
    if (idx === -1) return false;
    file.reviews.splice(idx, 1);
    writeReviews(file);
    return true;
  }

  async getMessages(): Promise<AnonMessage[]> {
    const file = readMessages();
    return file.messages.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async addMessage(message: string): Promise<AnonMessage> {
    const file = readMessages();
    const newMsg: AnonMessage = {
      id: uuidv4(),
      message,
      createdAt: new Date().toISOString(),
      read: false,
    };
    file.messages.push(newMsg);
    writeMessages(file);
    return newMsg;
  }

  async markMessageRead(id: string): Promise<boolean> {
    const file = readMessages();
    const msg = file.messages.find((m) => m.id === id);
    if (!msg) return false;
    msg.read = true;
    writeMessages(file);
    return true;
  }

  async deleteMessage(id: string): Promise<boolean> {
    const file = readMessages();
    const idx = file.messages.findIndex((m) => m.id === id);
    if (idx === -1) return false;
    file.messages.splice(idx, 1);
    writeMessages(file);
    return true;
  }

  async getAllReviews(): Promise<Review[]> {
    const file = readReviews();
    return file.reviews;
  }

  async getSettings(): Promise<SiteSettings> {
    try {
      const raw = fs.readFileSync(SETTINGS_FILE, "utf-8");
      return JSON.parse(raw);
    } catch {
      const defaults: SiteSettings = {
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
      fs.writeFileSync(SETTINGS_FILE, JSON.stringify(defaults, null, 2), "utf-8");
      return defaults;
    }
  }

  async updateSettings(updates: Partial<SiteSettings>): Promise<SiteSettings> {
    const current = await this.getSettings();
    const merged = { ...current, ...updates };
    fs.writeFileSync(SETTINGS_FILE, JSON.stringify(merged, null, 2), "utf-8");
    return merged;
  }
}
