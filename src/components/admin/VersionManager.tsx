"use client";

import React, { useState } from "react";
import { VersionKey } from "@/lib/store/types";

interface VersionManagerProps {
  diarySlug: string;
  onVersionAction: () => void;
}

const versionLabels: Record<VersionKey, { name: string; icon: string; desc: string }> = {
  live: { name: "Live", icon: "📗", desc: "Currently visible to readers" },
  previous: { name: "Previous", icon: "📙", desc: "Last published version" },
  backup: { name: "Backup", icon: "📘", desc: "Safety backup copy" },
};

export default function VersionManager({ diarySlug, onVersionAction }: VersionManagerProps) {
  const [loading, setLoading] = useState(false);

  const handleAction = async (action: string, from: VersionKey, to: VersionKey) => {
    setLoading(true);
    try {
      const res = await fetch("/api/versions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ diarySlug, action, from, to }),
      });
      if (res.ok) onVersionAction();
    } catch {
      // handle error
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
      <h3 className="font-heading text-lg text-diary-ink mb-4">Version Management</h3>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {(Object.keys(versionLabels) as VersionKey[]).map((key) => {
          const v = versionLabels[key];
          return (
            <div key={key} className="border border-gray-100 rounded-lg p-4">
              <div className="text-2xl mb-2">{v.icon}</div>
              <h4 className="font-body font-semibold text-diary-ink">{v.name}</h4>
              <p className="font-body text-xs text-diary-ink/50 mt-1">{v.desc}</p>

              <div className="mt-3 space-y-2">
                {key === "live" && (
                  <button
                    onClick={() => handleAction("publish", "live", "backup")}
                    disabled={loading}
                    className="w-full text-xs py-1.5 rounded bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors disabled:opacity-50"
                  >
                    Save to Backup
                  </button>
                )}
                {key === "previous" && (
                  <button
                    onClick={() => handleAction("publish", "previous", "live")}
                    disabled={loading}
                    className="w-full text-xs py-1.5 rounded bg-amber-50 text-amber-700 hover:bg-amber-100 transition-colors disabled:opacity-50"
                  >
                    Restore to Live
                  </button>
                )}
                {key === "backup" && (
                  <button
                    onClick={() => handleAction("publish", "backup", "live")}
                    disabled={loading}
                    className="w-full text-xs py-1.5 rounded bg-green-50 text-green-700 hover:bg-green-100 transition-colors disabled:opacity-50"
                  >
                    Restore to Live
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-4 p-3 bg-amber-50 rounded-lg">
        <p className="text-xs text-amber-700 font-body">
          <strong>Publish flow:</strong> When you publish, current Live moves to Previous, and your edits become the new Live.
        </p>
      </div>

      <button
        onClick={async () => {
          await handleAction("publish", "live", "previous");
        }}
        disabled={loading}
        className="mt-3 w-full py-2 rounded-lg bg-diary-leather text-white text-sm font-body hover:bg-diary-leather/90 disabled:opacity-50 transition-colors"
      >
        {loading ? "Publishing..." : "Publish Current Live → Previous"}
      </button>
    </div>
  );
}
