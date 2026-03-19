"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { SiteSettings } from "@/lib/store/types";
import { themeList } from "@/lib/themes";

const fontOptions = [
  { value: "default", label: "Default (Lora / Noto Sans)" },
  { value: "serif", label: "Classic Serif (Georgia)" },
  { value: "sans", label: "Clean Sans (Inter)" },
  { value: "mono", label: "Typewriter (Courier)" },
];

const coverStyles: { value: string; label: string; bg: string; text: string; accent: string }[] = [
  {
    value: "dark-leather", label: "Dark Leather",
    bg: "linear-gradient(145deg, #0e0500, #2c1608, #3a1c0a, #2c1608, #0e0500)",
    text: "#D4A56A", accent: "#A07840",
  },
  {
    value: "navy", label: "Royal Navy",
    bg: "linear-gradient(145deg, #020818, #142858, #1a3068, #142858, #020818)",
    text: "#8EB4D8", accent: "#5588AA",
  },
  {
    value: "maroon", label: "Deep Maroon",
    bg: "linear-gradient(145deg, #0a0002, #381018, #4a1820, #381018, #0a0002)",
    text: "#D4A0A8", accent: "#A06870",
  },
  {
    value: "forest", label: "Forest Green",
    bg: "linear-gradient(145deg, #020804, #102a18, #183420, #102a18, #020804)",
    text: "#A0C8A8", accent: "#608868",
  },
  {
    value: "black", label: "Midnight Black",
    bg: "linear-gradient(145deg, #000, #151515, #1a1a1a, #151515, #000)",
    text: "#C8C8C8", accent: "#888888",
  },
];

const presetPageColors = [
  { value: "#fefcf7", label: "Cream" },
  { value: "#ffffff", label: "White" },
  { value: "#f5eedd", label: "Parchment" },
  { value: "#f0f0f0", label: "Light Grey" },
  { value: "#fef9f0", label: "Warm White" },
];

const presetFontColors = [
  { value: "#2a1808", label: "Dark Ink" },
  { value: "#1a1a1a", label: "Black" },
  { value: "#3a2a18", label: "Sepia" },
  { value: "#1a2a3a", label: "Navy" },
  { value: "#2a2a2a", label: "Charcoal" },
];

const presetRuleColors = [
  { value: "#64503c", label: "Brown" },
  { value: "#4a6a8a", label: "Blue" },
  { value: "#5a5a5a", label: "Grey" },
  { value: "#6a4a4a", label: "Red-Brown" },
  { value: "#4a6a4a", label: "Green" },
];

export default function AdminSettingsPage() {
  const router = useRouter();
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [previewTab, setPreviewTab] = useState<"cover" | "page">("cover");

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => r.json())
      .then(setSettings)
      .catch(() => {});
  }, []);

  const handleSave = async () => {
    if (!settings) return;
    setSaving(true);
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      if (res.ok) {
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
      }
    } finally {
      setSaving(false);
    }
  };

  const update = (key: keyof SiteSettings, value: any) => {
    setSettings((prev) => (prev ? { ...prev, [key]: value } : prev));
  };

  if (!settings) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="font-body text-gray-400">Loading...</p>
      </div>
    );
  }

  const activeCover = coverStyles.find((c) => c.value === settings.coverStyle) || coverStyles[0];

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-100 px-6 py-4 sticky top-0 z-10">
        <div className="max-w-[1400px] mx-auto flex items-center justify-between">
          <div>
            <h1 className="font-heading text-xl text-gray-900">Site Settings</h1>
            <p className="font-body text-xs text-gray-400">Customize diary appearance</p>
          </div>
          <div className="flex items-center gap-3">
            {saved && <span className="text-green-600 text-xs font-body">Saved!</span>}
            <button
              onClick={handleSave}
              disabled={saving}
              className="px-5 py-2 rounded-lg bg-amber-800 text-white text-sm font-body hover:bg-amber-900 disabled:opacity-50 transition-colors"
            >
              {saving ? "Saving..." : "Save All"}
            </button>
            <button
              onClick={() => router.push("/admin/dashboard")}
              className="px-3 py-2 rounded-lg text-sm font-body text-gray-500 hover:bg-gray-100 transition-colors"
            >
              Back
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-[1400px] mx-auto px-6 py-8 flex gap-8">
        {/* LEFT: Controls */}
        <div className="flex-1 min-w-0 space-y-6">
          {/* Cover Style */}
          <Section title="Cover Style" delay={0}>
            <p className="font-body text-xs text-gray-400 mb-3">Choose the diary cover appearance</p>
            <div className="grid grid-cols-5 gap-3">
              {coverStyles.map((cs) => (
                <button
                  key={cs.value}
                  onClick={() => update("coverStyle", cs.value as any)}
                  className={`rounded-lg overflow-hidden transition-all ${
                    settings.coverStyle === cs.value ? "ring-2 ring-amber-700 ring-offset-2 scale-105" : "hover:scale-105"
                  }`}
                >
                  <div className="aspect-[3/4]" style={{ background: cs.bg }} />
                  <p className="text-[10px] text-gray-600 font-body text-center py-1">{cs.label}</p>
                </button>
              ))}
            </div>
          </Section>

          {/* Page Appearance */}
          <Section title="Page Appearance" delay={0.05}>
            <div className="space-y-5">
              <Toggle
                label="Ruled Pages"
                description="Show notebook-style horizontal lines"
                value={settings.ruledPages}
                onChange={(v) => update("ruledPages", v)}
              />
              <div>
                <p className="font-body text-sm text-gray-700 mb-2">Page Background Color</p>
                <ColorPicker
                  presets={presetPageColors}
                  value={settings.pageColor}
                  onChange={(v) => update("pageColor", v)}
                />
              </div>
              {settings.ruledPages && (
                <div>
                  <p className="font-body text-sm text-gray-700 mb-2">Rule Line Color</p>
                  <ColorPicker
                    presets={presetRuleColors}
                    value={settings.ruleLineColor}
                    onChange={(v) => update("ruleLineColor", v)}
                  />
                </div>
              )}
            </div>
          </Section>

          {/* Theme */}
          <Section title="Background Theme" delay={0.1}>
            <div className="space-y-4">
              <div>
                <p className="font-body text-sm text-gray-700 mb-2">Default Theme</p>
                <div className="grid grid-cols-3 gap-2">
                  {themeList.map((t) => (
                    <button
                      key={t.id}
                      onClick={() => update("defaultTheme", t.id)}
                      className={`p-3 rounded-lg text-xs font-body text-center transition-all ${
                        settings.defaultTheme === t.id ? "ring-2 ring-amber-700 ring-offset-2" : "hover:opacity-90"
                      }`}
                      style={{ background: t.bgGradient, color: t.accentColor }}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>
              <Toggle
                label="Allow User Theme Change"
                description="Show theme switcher for readers"
                value={settings.allowUserThemeChange}
                onChange={(v) => update("allowUserThemeChange", v)}
              />
            </div>
          </Section>

          {/* Typography */}
          <Section title="Typography" delay={0.15}>
            <div className="space-y-5">
              <div>
                <label className="font-body text-sm text-gray-700 block mb-1.5">Font Family</label>
                <select
                  value={settings.fontFamily}
                  onChange={(e) => update("fontFamily", e.target.value)}
                  className="w-full px-3 py-2.5 rounded-lg bg-gray-50 border border-gray-200 text-sm font-body text-gray-700 focus:outline-none focus:border-amber-700/40"
                >
                  {fontOptions.map((f) => (
                    <option key={f.value} value={f.value}>{f.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <p className="font-body text-sm text-gray-700 mb-2">Text Color</p>
                <ColorPicker
                  presets={presetFontColors}
                  value={settings.fontColor}
                  onChange={(v) => update("fontColor", v)}
                />
              </div>
              <div>
                <p className="font-body text-sm text-gray-700 mb-2">Title Color</p>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={settings.pageTitleColor}
                    onChange={(e) => update("pageTitleColor", e.target.value)}
                    className="w-8 h-8 rounded cursor-pointer border border-gray-200"
                  />
                  <span className="text-xs font-body text-gray-400">{settings.pageTitleColor}</span>
                </div>
              </div>
              <div>
                <label className="font-body text-sm text-gray-700 block mb-2">Font Size</label>
                <div className="flex gap-2">
                  {(["small", "medium", "large"] as const).map((size) => (
                    <button
                      key={size}
                      onClick={() => update("fontSize", size)}
                      className={`flex-1 py-2.5 rounded-lg text-xs font-body transition-all capitalize ${
                        settings.fontSize === size
                          ? "bg-amber-800 text-white"
                          : "bg-gray-50 text-gray-600 hover:bg-gray-100 border border-gray-200"
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </Section>
        </div>

        {/* RIGHT: Live Preview */}
        <div className="w-[380px] flex-shrink-0 sticky top-[80px] self-start">
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden"
          >
            <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
              <h3 className="font-heading text-sm text-gray-900">Live Preview</h3>
              <div className="flex bg-gray-100 rounded-lg p-0.5">
                <button
                  onClick={() => setPreviewTab("cover")}
                  className={`px-3 py-1 rounded-md text-[11px] font-body transition-all ${
                    previewTab === "cover" ? "bg-white text-gray-800 shadow-sm" : "text-gray-500"
                  }`}
                >
                  Cover
                </button>
                <button
                  onClick={() => setPreviewTab("page")}
                  className={`px-3 py-1 rounded-md text-[11px] font-body transition-all ${
                    previewTab === "page" ? "bg-white text-gray-800 shadow-sm" : "text-gray-500"
                  }`}
                >
                  Page
                </button>
              </div>
            </div>

            {/* Preview area with theme background */}
            <div
              className="p-6 flex items-center justify-center"
              style={{
                background: themeList.find((t) => t.id === settings.defaultTheme)?.bgGradient || "#0B0E26",
                minHeight: 480,
              }}
            >
              {previewTab === "cover" ? (
                <CoverPreview
                  title="Gazal-E-Gagan"
                  bg={activeCover.bg}
                  text={activeCover.text}
                  accent={activeCover.accent}
                />
              ) : (
                <PagePreview
                  pageColor={settings.pageColor}
                  fontColor={settings.fontColor}
                  titleColor={settings.pageTitleColor}
                  ruleLineColor={settings.ruleLineColor}
                  ruled={settings.ruledPages}
                  fontSize={settings.fontSize}
                />
              )}
            </div>

            {/* Mini: both cover + page side by side */}
            <div className="px-4 py-3 border-t border-gray-100 bg-gray-50">
              <p className="text-[10px] font-body text-gray-400 mb-2 text-center">Full book preview</p>
              <div
                className="flex gap-2 justify-center"
                style={{ minHeight: 120 }}
              >
                <div
                  className="rounded shadow-md overflow-hidden cursor-pointer transition-transform hover:scale-105"
                  style={{ width: 80, height: 110 }}
                  onClick={() => setPreviewTab("cover")}
                >
                  <div className="w-full h-full flex items-center justify-center" style={{ background: activeCover.bg }}>
                    <span className="text-[6px] font-heading tracking-wide" style={{ color: activeCover.text }}>
                      Gazal-E-Gagan
                    </span>
                  </div>
                </div>
                <div
                  className="rounded shadow-md overflow-hidden cursor-pointer transition-transform hover:scale-105"
                  style={{ width: 80, height: 110, backgroundColor: settings.pageColor }}
                  onClick={() => setPreviewTab("page")}
                >
                  <div className="w-full h-full relative p-1.5">
                    <div className="text-[5px] font-heading text-center mb-0.5" style={{ color: settings.pageTitleColor }}>Index</div>
                    {settings.ruledPages && (
                      <div className="absolute left-0 right-0" style={{ top: 18 }}>
                        {Array.from({ length: 8 }).map((_, i) => (
                          <div key={i} style={{ width: "100%", marginTop: 10, borderBottom: `1px solid ${settings.ruleLineColor}22` }} />
                        ))}
                      </div>
                    )}
                    <div className="space-y-0.5 mt-1">
                      {["Poem One", "Poem Two", "Poem Three"].map((p, i) => (
                        <div key={i} className="flex items-end gap-0.5">
                          <span className="text-[4px]" style={{ color: settings.fontColor }}>{p}</span>
                          <span className="flex-1 border-b border-dotted" style={{ borderColor: `${settings.fontColor}22` }} />
                          <span className="text-[4px]" style={{ color: `${settings.fontColor}55` }}>{i + 3}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                <div
                  className="rounded shadow-md overflow-hidden cursor-pointer transition-transform hover:scale-105"
                  style={{ width: 80, height: 110, backgroundColor: settings.pageColor }}
                  onClick={() => setPreviewTab("page")}
                >
                  <div className="w-full h-full relative p-1.5">
                    <div className="text-[5px] font-heading italic text-center mb-0.5" style={{ color: settings.pageTitleColor }}>
                      A Sample Poem
                    </div>
                    {settings.ruledPages && (
                      <div className="absolute left-0 right-0" style={{ top: 18 }}>
                        {Array.from({ length: 8 }).map((_, i) => (
                          <div key={i} style={{ width: "100%", marginTop: 10, borderBottom: `1px solid ${settings.ruleLineColor}22` }} />
                        ))}
                      </div>
                    )}
                    <div className="space-y-1 mt-1">
                      <p className="text-[4px] text-center italic" style={{ color: settings.fontColor }}>Stars remember what</p>
                      <p className="text-[4px] text-center italic" style={{ color: settings.fontColor }}>we chose to forget...</p>
                      <p className="text-[4px] text-center mt-2" style={{ color: settings.fontColor }}>A love that lingers</p>
                      <p className="text-[4px] text-center" style={{ color: settings.fontColor }}>with no regret.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </main>
    </div>
  );
}

/* ── Sub-components ── */

function Section({ title, delay, children }: { title: string; delay: number; children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="bg-white rounded-xl p-6 shadow-sm border border-gray-100"
    >
      <h3 className="font-heading text-lg text-gray-900 mb-4">{title}</h3>
      {children}
    </motion.div>
  );
}

function Toggle({ label, description, value, onChange }: { label: string; description: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center justify-between">
      <div>
        <p className="font-body text-sm text-gray-700">{label}</p>
        <p className="font-body text-xs text-gray-400">{description}</p>
      </div>
      <button
        onClick={() => onChange(!value)}
        className={`w-12 h-6 rounded-full transition-colors relative ${value ? "bg-amber-800" : "bg-gray-200"}`}
      >
        <div className={`w-5 h-5 rounded-full bg-white shadow absolute top-0.5 transition-transform ${value ? "translate-x-6" : "translate-x-0.5"}`} />
      </button>
    </div>
  );
}

function ColorPicker({ presets, value, onChange }: { presets: { value: string; label: string }[]; value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex items-center gap-2">
      <div className="flex gap-2">
        {presets.map((c) => (
          <button
            key={c.value}
            onClick={() => onChange(c.value)}
            className={`w-8 h-8 rounded-lg border-2 transition-all ${
              value === c.value ? "border-amber-700 scale-110" : "border-gray-200 hover:border-gray-400"
            }`}
            style={{ backgroundColor: c.value }}
            title={c.label}
          />
        ))}
      </div>
      <input
        type="color"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-8 h-8 rounded cursor-pointer border border-gray-200"
        title="Custom color"
      />
    </div>
  );
}

function CoverPreview({ title, bg, text, accent }: { title: string; bg: string; text: string; accent: string }) {
  return (
    <div
      className="rounded-lg shadow-2xl overflow-hidden"
      style={{ width: 220, height: 310, background: bg, position: "relative" }}
    >
      {/* Outer frame */}
      <div className="absolute pointer-events-none" style={{ inset: 10, border: `1.5px solid ${accent}55`, borderRadius: 2 }} />
      {/* Inner frame */}
      <div className="absolute pointer-events-none" style={{ inset: 16, border: `1px solid ${accent}33`, borderRadius: 1 }} />

      {/* Corner ornaments */}
      {[
        { top: 12, left: 12 }, { top: 12, right: 12 },
        { bottom: 12, left: 12 }, { bottom: 12, right: 12 },
      ].map((pos, i) => (
        <div
          key={i}
          className="absolute w-6 h-6 pointer-events-none"
          style={{
            ...pos,
            borderTop: pos.top !== undefined ? `1.5px solid ${accent}44` : "none",
            borderBottom: pos.bottom !== undefined ? `1.5px solid ${accent}44` : "none",
            borderLeft: pos.left !== undefined ? `1.5px solid ${accent}44` : "none",
            borderRight: pos.right !== undefined ? `1.5px solid ${accent}44` : "none",
          }}
        />
      ))}

      {/* Center content */}
      <div className="h-full flex flex-col items-center justify-center relative z-10 px-4">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-6 h-px" style={{ background: `${accent}55` }} />
          <div className="w-1.5 h-1.5 rotate-45" style={{ background: `${accent}55` }} />
          <div className="w-6 h-px" style={{ background: `${accent}55` }} />
        </div>
        <h2
          className="font-heading text-xl tracking-widest text-center"
          style={{ color: text, textShadow: `0 2px 12px rgba(0,0,0,0.6)` }}
        >
          {title}
        </h2>
        <div className="flex items-center gap-2 mt-4">
          <div className="w-8 h-px" style={{ background: `${accent}44` }} />
          <div className="w-1 h-1 rotate-45" style={{ background: `${accent}44` }} />
          <div className="w-8 h-px" style={{ background: `${accent}44` }} />
        </div>
      </div>

      {/* Vignette */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ background: "radial-gradient(ellipse at center, transparent 50%, rgba(0,0,0,0.35) 100%)" }}
      />
      {/* Spine */}
      <div
        className="absolute top-0 right-0 h-full pointer-events-none"
        style={{ width: 6, background: "linear-gradient(to left, rgba(0,0,0,0.4), transparent)" }}
      />
    </div>
  );
}

function PagePreview({
  pageColor, fontColor, titleColor, ruleLineColor, ruled, fontSize,
}: {
  pageColor: string; fontColor: string; titleColor: string; ruleLineColor: string; ruled: boolean; fontSize: string;
}) {
  const textSize = fontSize === "small" ? 10 : fontSize === "large" ? 14 : 12;

  return (
    <div
      className="rounded-lg shadow-2xl overflow-hidden relative"
      style={{ width: 220, height: 310, backgroundColor: pageColor }}
    >
      {/* Ruled lines */}
      {ruled && (
        <div className="absolute pointer-events-none" style={{ top: 36, left: 0, right: 0, bottom: 0 }}>
          {Array.from({ length: 14 }).map((_, i) => (
            <div
              key={i}
              style={{ width: "100%", height: 0, marginTop: i === 0 ? 0 : 18, borderBottom: `1px solid ${ruleLineColor}20` }}
            />
          ))}
        </div>
      )}
      {/* Left margin */}
      {ruled && (
        <div
          className="absolute pointer-events-none"
          style={{ top: 0, bottom: 0, left: 30, width: 1.5, backgroundColor: "rgba(210,70,70,0.18)" }}
        />
      )}

      {/* Header */}
      <div className="text-center pt-2 pb-1" style={{ borderBottom: `1px solid ${ruleLineColor}18` }}>
        <span className="font-heading tracking-[0.2em] uppercase" style={{ color: `${titleColor}66`, fontSize: 7 }}>
          Gagan&apos;s Diary
        </span>
      </div>

      {/* Content */}
      <div className="relative z-10 px-4 pt-3" style={{ paddingLeft: ruled ? 38 : 16 }}>
        <h4 className="font-heading italic text-center mb-2" style={{ color: titleColor, fontSize: textSize + 2 }}>
          Whispers of the Stars
        </h4>
        <div className="space-y-[2px]">
          {[
            "The stars remember",
            "what we chose to forget,",
            "A love that lingers",
            "with no regret.",
            "",
            "चाँदनी रात में",
            "तन्हा खड़ा हूँ,",
            "तेरी यादों का दरिया",
            "बहा हूँ।",
          ].map((line, i) => (
            <p
              key={i}
              className={`text-center ${i >= 5 ? "font-hindi" : "font-body italic"}`}
              style={{ color: line ? fontColor : "transparent", fontSize: textSize, lineHeight: "18px" }}
            >
              {line || "\u00A0"}
            </p>
          ))}
        </div>
      </div>

      {/* Page number */}
      <div className="absolute bottom-2 w-full text-center">
        <span className="font-body italic" style={{ color: `${titleColor}55`, fontSize: 8 }}>3</span>
      </div>

      {/* Binding shadow */}
      <div
        className="absolute top-0 left-0 h-full pointer-events-none"
        style={{ width: 4, background: "linear-gradient(to right, rgba(0,0,0,0.06), transparent)" }}
      />
    </div>
  );
}
