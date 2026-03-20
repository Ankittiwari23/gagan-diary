
const mongoose = require("mongoose");
const fs = require("fs");
const path = require("path");

// PUT YOUR MONGODB CONNECTION STRING HERE
const { MongoClient, ServerApiVersion } = require('mongodb');
const MONGODB_URI = "mongodb://gagan4you:GaganAMD1234@ac-fl9gyfe-shard-00-00.wi0pfvi.mongodb.net:27017,ac-fl9gyfe-shard-00-01.wi0pfvi.mongodb.net:27017,ac-fl9gyfe-shard-00-02.wi0pfvi.mongodb.net:27017/?ssl=true&replicaSet=atlas-hzuecw-shard-0&authSource=admin&appName=gagan-diary";

// Schemas (inline to avoid TypeScript)
const PoemSchema = new mongoose.Schema({
  poemId: { type: String, required: true, unique: true },
  diarySlug: { type: String, required: true },
  diaryId: { type: String, required: true },
  versionKey: { type: String, required: true, default: "live" },
  title: { type: String, required: true },
  titleHindi: String,
  tag: { type: String, required: true },
  content: { type: String, default: "" },
  language: { type: String, default: "hindi" },
  textAlign: String,
  defaultTheme: { type: String, default: "night-stars" },
  order: { type: Number, default: 0 },
}, { timestamps: true });

const DiarySchema = new mongoose.Schema({
  diaryId: { type: String, required: true, unique: true },
  slug: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  description: { type: String, default: "" },
  defaultTheme: { type: String, default: "night-stars" },
  activeVersion: { type: String, default: "live" },
}, { timestamps: true });

const ReviewSchema = new mongoose.Schema({
  reviewId: { type: String, required: true, unique: true },
  poetryId: { type: String, default: "" },
  diarySlug: { type: String, required: true },
  author: { type: String, required: true },
  text: { type: String, required: true },
  approved: { type: Boolean, default: false },
}, { timestamps: true });

const MessageSchema = new mongoose.Schema({
  messageId: { type: String, required: true, unique: true },
  message: { type: String, required: true },
  read: { type: Boolean, default: false },
}, { timestamps: true });

const SettingsSchema = new mongoose.Schema({
  key: { type: String, default: "site", unique: true },
  ruledPages: { type: Boolean, default: true },
  defaultTheme: { type: String, default: "night-stars" },
  allowUserThemeChange: { type: Boolean, default: true },
  fontFamily: { type: String, default: "default" },
  fontColor: { type: String, default: "#2a1808" },
  fontSize: { type: String, default: "medium" },
  pageColor: { type: String, default: "#fefcf7" },
  pageTitleColor: { type: String, default: "#3a2010" },
  coverStyle: { type: String, default: "dark-leather" },
  ruleLineColor: { type: String, default: "#64503c" },
}, { timestamps: true });

const Poem = mongoose.model("Poem", PoemSchema);
const Diary = mongoose.model("Diary", DiarySchema);
const Review = mongoose.model("Review", ReviewSchema);
const Message = mongoose.model("Message", MessageSchema);
const Settings = mongoose.model("Settings", SettingsSchema);

async function seed() {
  await mongoose.connect(MONGODB_URI);
  console.log("Connected to MongoDB");

  // Clear existing data
  await Poem.deleteMany({});
  await Diary.deleteMany({});
  await Review.deleteMany({});
  await Message.deleteMany({});
  await Settings.deleteMany({});
  console.log("Cleared existing data");

  // 1. Seed diaries and poems
  const diariesData = JSON.parse(fs.readFileSync(path.join(__dirname, "data", "diaries.json"), "utf-8"));

  for (const entry of diariesData.diaries) {
    const d = entry.diary;
    await Diary.create({
      diaryId: d.id,
      slug: d.slug,
      title: d.title,
      description: d.description,
      defaultTheme: d.defaultTheme,
      activeVersion: d.activeVersion,
      createdAt: new Date(d.createdAt),
      updatedAt: new Date(d.updatedAt),
    });
    console.log(`  Diary: ${d.title}`);

    for (const [versionKey, poems] of Object.entries(entry.versions)) {
      for (const poem of poems) {
        await Poem.create({
          poemId: poem.id,
          diarySlug: d.slug,
          diaryId: poem.diaryId,
          versionKey: versionKey,
          title: poem.title,
          titleHindi: poem.titleHindi || undefined,
          tag: poem.tag || poem.title.toLowerCase().replace(/\s+/g, "-"),
          content: poem.content,
          language: poem.language,
          textAlign: poem.textAlign || undefined,
          defaultTheme: poem.defaultTheme,
          order: poem.order,
          createdAt: new Date(poem.createdAt),
          updatedAt: new Date(poem.updatedAt),
        });
        console.log(`    Poem: ${poem.title} (${versionKey})`);
      }
    }
  }

  // 2. Seed reviews
  const reviewsData = JSON.parse(fs.readFileSync(path.join(__dirname, "data", "reviews.json"), "utf-8"));
  for (const review of reviewsData.reviews || []) {
    await Review.create({
      reviewId: review.id,
      poetryId: review.poetryId || "",
      diarySlug: review.diarySlug,
      author: review.author,
      text: review.text,
      approved: review.approved,
      createdAt: new Date(review.createdAt),
    });
    console.log(`  Review by: ${review.author}`);
  }

  // 3. Seed messages
  const messagesData = JSON.parse(fs.readFileSync(path.join(__dirname, "data", "messages.json"), "utf-8"));
  for (const msg of messagesData.messages || []) {
    await Message.create({
      messageId: msg.id,
      message: msg.message,
      read: msg.read,
      createdAt: new Date(msg.createdAt),
    });
    console.log(`  Message: ${msg.id}`);
  }

  // 4. Seed settings
  const settingsData = JSON.parse(fs.readFileSync(path.join(__dirname, "data", "settings.json"), "utf-8"));
  await Settings.create({
    key: "site",
    ...settingsData,
  });
  console.log("  Settings: done");

  console.log("\nSeeding complete!");
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});