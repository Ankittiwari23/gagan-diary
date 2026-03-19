"use client";

import React, { useEffect, useState } from "react";
/* eslint-disable react-hooks/exhaustive-deps */
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import InlineEditor from "@/components/admin/InlineEditor";
import { DiaryData, Poetry, SiteSettings, ThemeId } from "@/lib/store/types";
import { themeList } from "@/lib/themes";
import { slugify } from "@/lib/slugify";

export default function AdminEditPage() {
  const params = useParams();
  const router = useRouter();
  const slug = params.slug as string;

  const [diaryData, setDiaryData] = useState<DiaryData | null>(null);
  const [selectedPoem, setSelectedPoem] = useState<Poetry | null>(null);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [showNewForm, setShowNewForm] = useState(false);

  const fetchDiary = async () => {
    try {
      const res = await fetch(`/api/diaries/${slug}`);
      const data = await res.json();
      setDiaryData(data);
    } catch {
      // handle error
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDiary();
    fetch("/api/settings")
      .then((r) => r.json())
      .then(setSettings)
      .catch(() => {});
  }, [slug]); // eslint-disable-line react-hooks/exhaustive-deps

  const poems = diaryData
    ? diaryData.versions[diaryData.diary.activeVersion] || []
    : [];

  const sortedPoems = [...poems].sort((a, b) => a.order - b.order);

  const handleSave = async (poemId: string, updates: Partial<Poetry>) => {
    const res = await fetch(`/api/poetry/${poemId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updates),
    });
    if (res.ok) {
      await fetchDiary();
      const updated = await res.json();
      setSelectedPoem(updated);
    }
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/poetry/${id}`, { method: "DELETE" });
    if (res.ok) {
      setSelectedPoem(null);
      await fetchDiary();
    }
  };

  const handleCreate = async (formData: {
    title: string;
    tag?: string;
    content: string;
    language: "hindi" | "english";
    defaultTheme: ThemeId;
  }) => {
    const maxOrder = sortedPoems.length > 0
      ? Math.max(...sortedPoems.map((p) => p.order))
      : 0;

    const res = await fetch("/api/poetry", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        diarySlug: slug,
        diaryId: diaryData?.diary.id,
        ...formData,
        order: maxOrder + 1,
      }),
    });

    if (res.ok) {
      setShowNewForm(false);
      await fetchDiary();
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="font-body text-diary-ink/40">Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-100 px-6 py-4">
        <div className="max-w-[1400px] mx-auto flex items-center justify-between">
          <div>
            <h1 className="font-heading text-xl text-diary-ink">
              Editing: {diaryData?.diary.title}
            </h1>
            <p className="font-body text-xs text-diary-ink/50">
              {sortedPoems.length} poems · Version: {diaryData?.diary.activeVersion}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowNewForm(true)}
              className="px-4 py-1.5 rounded-lg bg-green-600 text-white text-sm font-body hover:bg-green-700 transition-colors"
            >
              + New Poem
            </button>
            <button
              onClick={() => router.push("/admin/dashboard")}
              className="px-3 py-1.5 rounded-lg text-sm font-body text-diary-ink/60 hover:bg-gray-100 transition-colors"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-[1400px] mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Poem list sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="p-4 border-b border-gray-100">
                <h3 className="font-heading text-sm text-diary-ink">Poems</h3>
              </div>
              <div className="divide-y divide-gray-50">
                {sortedPoems.map((poem) => (
                  <button
                    key={poem.id}
                    onClick={() => setSelectedPoem(poem)}
                    className={`w-full text-left px-4 py-3 transition-colors ${
                      selectedPoem?.id === poem.id
                        ? "bg-diary-leather/10"
                        : "hover:bg-gray-50"
                    }`}
                  >
                    <p
                      className={`text-sm text-diary-ink ${
                        poem.language === "hindi" ? "font-hindi" : "font-body italic"
                      }`}
                    >
                      {poem.title}
                    </p>
                    <p className="text-xs text-diary-ink/40 font-body mt-0.5">
                      {poem.language} · Order: {poem.order}
                    </p>
                    {poem.tag && (
                      <p className="text-[10px] text-diary-ink/25 font-mono mt-0.5 truncate">
                        /{poem.tag}
                      </p>
                    )}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Editor area */}
          <div className="lg:col-span-2">
            {selectedPoem ? (
              <motion.div
                key={selectedPoem.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
              >
                <InlineEditor
                  poem={selectedPoem}
                  settings={settings || {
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
                  }}
                  diaryTitle={diaryData?.diary.title || "Gagan's Diary"}
                  onSave={(updates) => handleSave(selectedPoem.id, updates)}
                  onDelete={handleDelete}
                />
              </motion.div>
            ) : (
              <div className="bg-white rounded-xl p-12 shadow-sm border border-gray-100 text-center">
                <p className="font-body text-diary-ink/40 italic">
                  Select a poem from the list to edit, or create a new one.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* New Poem Modal */}
        {showNewForm && (
          <NewPoemModal
            onClose={() => setShowNewForm(false)}
            onCreate={handleCreate}
          />
        )}
      </main>
    </div>
  );
}

function NewPoemModal({
  onClose,
  onCreate,
}: {
  onClose: () => void;
  onCreate: (data: {
    title: string;
    tag?: string;
    content: string;
    language: "hindi" | "english";
    defaultTheme: ThemeId;
  }) => Promise<void>;
}) {
  const [title, setTitle] = useState("");
  const [tag, setTag] = useState("");
  const [tagManual, setTagManual] = useState(false);
  const [content, setContent] = useState("");
  const [language, setLanguage] = useState<"hindi" | "english">("hindi");
  const [defaultTheme, setDefaultTheme] = useState<ThemeId>("night-stars");
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    if (!tagManual) {
      setTag(slugify(title));
    }
  }, [title, tagManual]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    await onCreate({ title, tag: tag || undefined, content, language, defaultTheme });
    setCreating(false);
  };

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-xl p-6 max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-xl"
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-heading text-lg text-diary-ink">New Poem</h3>
          <button
            onClick={onClose}
            className="text-diary-ink/40 hover:text-diary-ink transition-colors"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="font-body text-xs text-diary-ink/60 block mb-1">Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-gray-50 border border-gray-200 text-sm font-body text-diary-ink focus:outline-none focus:border-diary-leather/40"
              required
            />
          </div>

          <div>
            <label className="font-body text-xs text-diary-ink/60 block mb-1">Tag (URL slug)</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={tag}
                onChange={(e) => {
                  setTagManual(true);
                  setTag(e.target.value.replace(/\s+/g, "-").toLowerCase());
                }}
                placeholder="auto-generated-from-title"
                className="flex-1 px-3 py-2 rounded-lg bg-gray-50 border border-gray-200 text-sm font-mono text-diary-ink/70 focus:outline-none focus:border-diary-leather/40"
              />
              {tagManual && (
                <button
                  type="button"
                  onClick={() => {
                    setTagManual(false);
                    setTag(slugify(title));
                  }}
                  className="px-2 py-1.5 rounded-lg bg-gray-100 text-[10px] font-body text-diary-ink/50 hover:bg-gray-200 transition-colors whitespace-nowrap"
                >
                  Auto
                </button>
              )}
            </div>
            <p className="text-[10px] text-diary-ink/35 mt-1 font-body">
              Used in the poem URL. Auto-generated from title if left empty.
            </p>
          </div>

          <div>
            <label className="font-body text-xs text-diary-ink/60 block mb-1">Content</label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={10}
              className="w-full px-3 py-2 rounded-lg bg-gray-50 border border-gray-200 text-sm font-body text-diary-ink focus:outline-none focus:border-diary-leather/40 resize-y font-mono"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="font-body text-xs text-diary-ink/60 block mb-1">Language</label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as "hindi" | "english")}
                className="w-full px-3 py-2 rounded-lg bg-gray-50 border border-gray-200 text-sm font-body text-diary-ink focus:outline-none"
              >
                <option value="hindi">Hindi</option>
                <option value="english">English</option>
              </select>
            </div>
            <div>
              <label className="font-body text-xs text-diary-ink/60 block mb-1">Default Theme</label>
              <select
                value={defaultTheme}
                onChange={(e) => setDefaultTheme(e.target.value as ThemeId)}
                className="w-full px-3 py-2 rounded-lg bg-gray-50 border border-gray-200 text-sm font-body text-diary-ink focus:outline-none"
              >
                {themeList.map((t) => (
                  <option key={t.id} value={t.id}>{t.label}</option>
                ))}
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={creating}
            className="w-full py-2 rounded-lg bg-diary-leather text-white text-sm font-body hover:bg-diary-leather/90 disabled:opacity-50 transition-colors"
          >
            {creating ? "Creating..." : "Create Poem"}
          </button>
        </form>
      </motion.div>
    </div>
  );
}
