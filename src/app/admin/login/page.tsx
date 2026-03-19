"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import CopyrightFooter from "@/components/ui/CopyrightFooter";

export default function AdminLoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      if (res.ok) {
        router.push("/admin/dashboard");
      } else {
        setError("Invalid credentials");
      }
    } catch (err) {
      console.error("Login error:", err);
      setError("Ohh Got into some error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4"
      style={{
        background: "linear-gradient(to bottom, #0a0a2e, #1a1a4e, #0d0d3b)",
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-sm"
      >
        <div
          className="rounded-2xl p-8 shadow-2xl"
          style={{
            background: "rgba(250, 246, 239, 0.95)",
            backdropFilter: "blur(20px)",
          }}
        >
          <h1 className="font-heading text-2xl text-diary-ink text-center mb-1">
            Gagan&apos;s Diary
          </h1>
          <p className="font-body text-sm text-diary-ink/50 text-center mb-8 italic">
            Admin Access
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="font-body text-xs text-diary-ink/60 block mb-1">
                Username
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-4 py-2.5 rounded-lg bg-white border border-diary-ink/10 text-sm font-body text-diary-ink focus:outline-none focus:border-diary-leather/40 transition-colors"
                required
              />
            </div>

            <div>
              <label className="font-body text-xs text-diary-ink/60 block mb-1">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-2.5 rounded-lg bg-white border border-diary-ink/10 text-sm font-body text-diary-ink focus:outline-none focus:border-diary-leather/40 transition-colors"
                required
              />
            </div>

            {error && (
              <p className="text-red-600 text-sm font-body text-center">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-lg bg-diary-leather text-white text-sm font-body transition-all hover:bg-diary-leather/90 disabled:opacity-50"
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <button
            type="button"
            onClick={() => router.back()}
            className="w-full mt-4 py-2.5 rounded-lg border border-diary-ink/20 text-sm font-body text-diary-ink/70 hover:bg-diary-ink/5 hover:text-diary-ink transition-colors"
          >
            &larr; Go Back
          </button>
        </div>
      </motion.div>
      <div className="absolute bottom-0 left-0 right-0">
        <CopyrightFooter variant="dark" />
      </div>
    </div>
  );
}
