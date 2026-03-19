"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import VersionManager from "@/components/admin/VersionManager";
import ReviewModeration from "@/components/admin/ReviewModeration";
import MessageModeration from "@/components/admin/MessageModeration";
import { Diary } from "@/lib/store/types";
import CopyrightFooter from "@/components/ui/CopyrightFooter";

export default function AdminDashboard() {
  const router = useRouter();
  const [diaries, setDiaries] = useState<Diary[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchDiaries = async () => {
    try {
      const res = await fetch("/api/diaries");
      const data = await res.json();
      setDiaries(data.diaries || []);
    } catch {
      setDiaries([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDiaries();
  }, []);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-100 px-6 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="font-heading text-xl text-diary-ink">
              Gagan&apos;s Diary
            </h1>
            <p className="font-body text-xs text-diary-ink/50">Admin Dashboard</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.push("/admin/settings")}
              className="px-3 py-1.5 rounded-lg text-sm font-body text-amber-800 hover:bg-amber-50 transition-colors"
            >
              Settings
            </button>
            <button
              onClick={() => router.push("/")}
              className="px-3 py-1.5 rounded-lg text-sm font-body text-gray-500 hover:bg-gray-100 transition-colors"
            >
              View Site
            </button>
            <button
              onClick={handleLogout}
              className="px-3 py-1.5 rounded-lg text-sm font-body text-red-600 hover:bg-red-50 transition-colors"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-8 space-y-8">
        {loading ? (
          <p className="font-body text-diary-ink/40 text-center py-12">
            Loading...
          </p>
        ) : (
          <>
            {/* Diaries section */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <h2 className="font-heading text-lg text-diary-ink mb-4">Diaries</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {diaries.map((diary) => (
                  <div
                    key={diary.id}
                    className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
                  >
                    <h3 className="font-heading text-lg text-diary-ink">
                      {diary.title}
                    </h3>
                    <p className="font-body text-xs text-diary-ink/50 mt-1">
                      {diary.description}
                    </p>
                    <div className="flex gap-2 mt-4">
                      <button
                        onClick={() => router.push(`/admin/edit/${diary.slug}`)}
                        className="px-3 py-1.5 rounded-lg bg-diary-leather text-white text-xs font-body hover:bg-diary-leather/90 transition-colors"
                      >
                        Edit Poems
                      </button>
                      <button
                        onClick={() => router.push(`/gagan-diary/${diary.slug}`)}
                        className="px-3 py-1.5 rounded-lg bg-gray-100 text-diary-ink text-xs font-body hover:bg-gray-200 transition-colors"
                      >
                        Preview
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Version Management for each diary */}
            {diaries.map((diary) => (
              <motion.div
                key={diary.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
              >
                <VersionManager
                  diarySlug={diary.slug}
                  onVersionAction={fetchDiaries}
                />
              </motion.div>
            ))}

            {/* Anonymous Messages */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <MessageModeration />
            </motion.div>

            {/* Review Moderation */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <ReviewModeration />
            </motion.div>
          </>
        )}
      </main>
      <CopyrightFooter variant="light" />
    </div>
  );
}
