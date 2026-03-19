"use client";

import React, { useState, useRef, useMemo, useCallback, useEffect } from "react";
import { Poetry, ThemeId, SiteSettings } from "@/lib/store/types";
import { themeList } from "@/lib/themes";
import { slugify } from "@/lib/slugify";

const LINES_PER_PREVIEW_PAGE = 16;

interface InlineEditorProps {
  poem: Poetry;
  settings: SiteSettings;
  diaryTitle: string;
  onSave: (updates: Partial<Poetry>) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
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

export default function InlineEditor({
  poem,
  settings,
  diaryTitle,
  onSave,
  onDelete,
}: InlineEditorProps) {
  const [title, setTitle] = useState(poem.title);
  const [tag, setTag] = useState(poem.tag || "");
  const [tagManual, setTagManual] = useState(false);
  const [content, setContent] = useState(poem.content);
  const [language, setLanguage] = useState(poem.language);
  const [textAlign, setTextAlign] = useState<"left" | "center" | "right">(
    poem.textAlign || "center"
  );
  const [defaultTheme, setDefaultTheme] = useState(poem.defaultTheme);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [previewPage, setPreviewPage] = useState(0);
  const [showPreview, setShowPreview] = useState(false);
  const contentRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!tagManual) {
      setTag(slugify(title));
    }
  }, [title, tagManual]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSave({ title, tag, content, language, textAlign, defaultTheme });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (window.confirm("Are you sure you want to delete this poem?")) {
      await onDelete(poem.id);
    }
  };

  const wrapSelection = useCallback(
    (prefix: string, suffix: string) => {
      const ta = contentRef.current;
      if (!ta) return;
      const start = ta.selectionStart;
      const end = ta.selectionEnd;
      const selected = content.substring(start, end);
      if (!selected) return;

      const alreadyWrapped =
        content.substring(start - prefix.length, start) === prefix &&
        content.substring(end, end + suffix.length) === suffix;

      if (alreadyWrapped) {
        const newContent =
          content.substring(0, start - prefix.length) +
          selected +
          content.substring(end + suffix.length);
        setContent(newContent);
        setTimeout(() => {
          ta.selectionStart = start - prefix.length;
          ta.selectionEnd = end - prefix.length;
          ta.focus();
        }, 0);
      } else {
        const newContent =
          content.substring(0, start) +
          prefix +
          selected +
          suffix +
          content.substring(end);
        setContent(newContent);
        setTimeout(() => {
          ta.selectionStart = start + prefix.length;
          ta.selectionEnd = end + prefix.length;
          ta.focus();
        }, 0);
      }
    },
    [content]
  );

  const previewPages = useMemo(() => {
    const allLines = content.split("\n");
    const pages: string[][] = [];
    for (let i = 0; i < allLines.length; i += LINES_PER_PREVIEW_PAGE) {
      pages.push(allLines.slice(i, i + LINES_PER_PREVIEW_PAGE));
    }
    if (pages.length === 0) pages.push([""]);
    return pages;
  }, [content]);

  const clampedPage = Math.min(previewPage, previewPages.length - 1);

  const textSize =
    settings.fontSize === "small" ? 11 : settings.fontSize === "large" ? 15 : 13;

  const alignClass =
    textAlign === "left"
      ? "text-left"
      : textAlign === "right"
      ? "text-right"
      : "text-center";

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 sm:px-6 py-3 sm:py-4 border-b border-gray-100">
        <h4 className="font-heading text-base sm:text-lg text-diary-ink">
          Edit Poem
        </h4>
        <div className="flex items-center gap-2">
          {saved && (
            <span className="text-green-600 text-xs font-body">Saved!</span>
          )}
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-3 sm:px-4 py-1.5 rounded-lg bg-diary-leather text-white text-xs sm:text-sm font-body hover:bg-diary-leather/90 disabled:opacity-50 transition-colors"
          >
            {saving ? "Saving..." : "Save"}
          </button>
          <button
            onClick={handleDelete}
            className="px-2 sm:px-3 py-1.5 rounded-lg bg-red-50 text-red-700 text-xs sm:text-sm font-body hover:bg-red-100 transition-colors"
          >
            Delete
          </button>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row">
        {/* LEFT: Editor */}
        <div className="flex-1 min-w-0 p-4 sm:p-6 space-y-4 lg:border-r border-gray-100">
          <div>
            <label className="font-body text-xs text-diary-ink/60 block mb-1">
              Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-gray-50 border border-gray-200 text-sm font-body text-diary-ink focus:outline-none focus:border-diary-leather/40"
            />
          </div>

          <div>
            <label className="font-body text-xs text-diary-ink/60 block mb-1">
              Tag (URL slug)
            </label>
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
                  title="Reset tag to auto-generate from title"
                >
                  Auto
                </button>
              )}
            </div>
            <p className="text-[10px] text-diary-ink/35 mt-1 font-body">
              Used in the poem URL: /gagan-diary/.../<span className="text-diary-ink/50">{tag || "tag"}</span>
            </p>
          </div>

          {/* Toolbar: alignment + bold */}
          <div className="flex items-center gap-1 flex-wrap">
            <div className="flex bg-gray-100 rounded-lg p-0.5 mr-2">
              {(["left", "center", "right"] as const).map((a) => (
                <button
                  key={a}
                  type="button"
                  onClick={() => setTextAlign(a)}
                  className={`px-2.5 py-1.5 rounded-md transition-all ${
                    textAlign === a
                      ? "bg-white text-diary-ink shadow-sm"
                      : "text-diary-ink/40 hover:text-diary-ink/60"
                  }`}
                  title={`Align ${a}`}
                >
                  {a === "left" && (
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                      <line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="12" x2="15" y2="12" /><line x1="3" y1="18" x2="18" y2="18" />
                    </svg>
                  )}
                  {a === "center" && (
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                      <line x1="3" y1="6" x2="21" y2="6" /><line x1="6" y1="12" x2="18" y2="12" /><line x1="4" y1="18" x2="20" y2="18" />
                    </svg>
                  )}
                  {a === "right" && (
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                      <line x1="3" y1="6" x2="21" y2="6" /><line x1="9" y1="12" x2="21" y2="12" /><line x1="6" y1="18" x2="21" y2="18" />
                    </svg>
                  )}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => wrapSelection("**", "**")}
              className="px-2.5 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-diary-ink/60 hover:text-diary-ink transition-colors font-bold text-sm"
              title="Bold (select text first)"
            >
              B
            </button>

            <span className="text-[10px] text-diary-ink/30 font-body ml-2">
              Select text, then click B to bold
            </span>
          </div>

          <div>
            <label className="font-body text-xs text-diary-ink/60 block mb-1">
              Content
            </label>
            <textarea
              ref={contentRef}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={16}
              className="w-full px-3 py-2 rounded-lg bg-gray-50 border border-gray-200 text-sm font-body text-diary-ink focus:outline-none focus:border-diary-leather/40 resize-y font-mono"
              style={{ whiteSpace: "pre-wrap" }}
            />
            <p className="text-xs text-diary-ink/40 mt-1 font-body">
              Use empty lines for spacing. Wrap text in **double asterisks** for
              bold.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="font-body text-xs text-diary-ink/60 block mb-1">
                Language
              </label>
              <select
                value={language}
                onChange={(e) =>
                  setLanguage(e.target.value as "hindi" | "english")
                }
                className="w-full px-3 py-2 rounded-lg bg-gray-50 border border-gray-200 text-sm font-body text-diary-ink focus:outline-none"
              >
                <option value="hindi">Hindi</option>
                <option value="english">English</option>
              </select>
            </div>

            <div>
              <label className="font-body text-xs text-diary-ink/60 block mb-1">
                Default Theme
              </label>
              <select
                value={defaultTheme}
                onChange={(e) => setDefaultTheme(e.target.value as ThemeId)}
                className="w-full px-3 py-2 rounded-lg bg-gray-50 border border-gray-200 text-sm font-body text-diary-ink focus:outline-none"
              >
                {themeList.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* RIGHT: Live Preview — hidden on mobile, toggle button shown */}
        <div className="lg:hidden border-t border-gray-100 p-3">
          <button
            onClick={() => setShowPreview(!showPreview)}
            className="w-full py-2 rounded-lg bg-gray-50 text-sm font-body text-diary-ink/60 hover:bg-gray-100 transition-colors"
          >
            {showPreview ? "Hide Preview" : "Show Live Preview"}
          </button>
        </div>

        <div
          className={`${
            showPreview ? "block" : "hidden"
          } lg:block w-full lg:w-[300px] flex-shrink-0 p-4 sm:p-6 bg-gray-50/50 border-t lg:border-t-0`}
        >
          <div className="flex flex-col items-center">
            <div className="flex items-center justify-between w-full mb-3">
              <p className="font-body text-xs text-diary-ink/50">
                Live Preview
              </p>
              <p className="font-body text-[10px] text-diary-ink/35">
                Page {clampedPage + 1} of {previewPages.length}
              </p>
            </div>

            {/* Diary page preview */}
            <div
              className="rounded-lg shadow-xl overflow-hidden relative mx-auto"
              style={{
                width: 240,
                height: 340,
                backgroundColor: settings.pageColor || "#fefcf7",
              }}
            >
              {/* Ruled lines */}
              {settings.ruledPages && (
                <div
                  className="absolute pointer-events-none"
                  style={{ top: 38, left: 0, right: 0, bottom: 0 }}
                >
                  {Array.from({ length: 16 }).map((_, i) => (
                    <div
                      key={i}
                      style={{
                        width: "100%",
                        height: 0,
                        marginTop: i === 0 ? 0 : 18,
                        borderBottom: `1px solid ${settings.ruleLineColor || "#64503c"}18`,
                      }}
                    />
                  ))}
                </div>
              )}

              {/* Left margin line */}
              {settings.ruledPages && (
                <div
                  className="absolute pointer-events-none"
                  style={{
                    top: 0,
                    bottom: 0,
                    left: 28,
                    width: 1,
                    backgroundColor: "rgba(200, 80, 80, 0.12)",
                  }}
                />
              )}

              {/* Binding shadow */}
              <div
                className="absolute top-0 left-0 h-full pointer-events-none"
                style={{
                  width: 5,
                  background:
                    "linear-gradient(to right, rgba(0,0,0,0.06), transparent)",
                }}
              />

              {/* Header */}
              <div
                className="text-center pt-2 pb-1"
                style={{
                  borderBottom: `1px solid ${settings.ruleLineColor || "#64503c"}10`,
                }}
              >
                <span
                  className="font-heading tracking-[0.15em] uppercase"
                  style={{
                    color: `${settings.pageTitleColor || "#3a2010"}33`,
                    fontSize: 7,
                  }}
                >
                  {diaryTitle}
                </span>
              </div>

              {/* Content */}
              <div
                className="relative z-10 pt-2"
                style={{
                  paddingLeft: settings.ruledPages ? 36 : 16,
                  paddingRight: 14,
                }}
              >
                {clampedPage === 0 && (
                  <h4
                    className={`text-center mb-2 ${
                      language === "hindi"
                        ? "font-hindi"
                        : "font-heading italic"
                    }`}
                    style={{
                      color: settings.pageTitleColor || "#3a2010",
                      fontSize: textSize + 1,
                    }}
                  >
                    {title || "Untitled"}
                  </h4>
                )}

                <PreviewContent
                  lines={previewPages[clampedPage] || []}
                  language={language}
                  textAlign={textAlign}
                  fontColor={settings.fontColor || "#2a1808"}
                  fontSize={textSize}
                />
              </div>

              {/* Page number */}
              <div className="absolute bottom-2 w-full text-center">
                <span
                  className="font-body italic"
                  style={{
                    color: `${settings.pageTitleColor || "#3a2010"}40`,
                    fontSize: 8,
                  }}
                >
                  {clampedPage + 3}
                </span>
              </div>
            </div>

            {/* Page navigation */}
            {previewPages.length > 1 && (
              <div className="flex items-center gap-2 mt-3">
                <button
                  onClick={() => setPreviewPage(Math.max(0, clampedPage - 1))}
                  disabled={clampedPage === 0}
                  className="w-7 h-7 rounded-full flex items-center justify-center text-diary-ink/40 hover:bg-gray-200 disabled:opacity-20 transition-colors text-xs"
                >
                  &lsaquo;
                </button>
                {previewPages.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setPreviewPage(i)}
                    className={`w-2 h-2 rounded-full transition-all ${
                      i === clampedPage
                        ? "bg-diary-leather scale-125"
                        : "bg-gray-300 hover:bg-gray-400"
                    }`}
                  />
                ))}
                <button
                  onClick={() =>
                    setPreviewPage(
                      Math.min(previewPages.length - 1, clampedPage + 1)
                    )
                  }
                  disabled={clampedPage >= previewPages.length - 1}
                  className="w-7 h-7 rounded-full flex items-center justify-center text-diary-ink/40 hover:bg-gray-200 disabled:opacity-20 transition-colors text-xs"
                >
                  &rsaquo;
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function PreviewContent({
  lines,
  language,
  textAlign,
  fontColor,
  fontSize,
}: {
  lines: string[];
  language: "hindi" | "english";
  textAlign: "left" | "center" | "right";
  fontColor: string;
  fontSize: number;
}) {
  const isHindi = language === "hindi";
  const alignClass =
    textAlign === "left"
      ? "text-left"
      : textAlign === "right"
      ? "text-right"
      : "text-center";

  return (
    <div>
      {lines.map((line, i) => (
        <p
          key={i}
          className={`${alignClass} ${
            isHindi ? "font-hindi" : "font-body italic"
          }`}
          style={{
            color: line.trim() ? fontColor : "transparent",
            fontSize,
            lineHeight: "19px",
            wordWrap: "break-word",
            overflowWrap: "break-word",
          }}
        >
          {line.trim() ? renderBoldText(line) : "\u00A0"}
        </p>
      ))}
    </div>
  );
}
