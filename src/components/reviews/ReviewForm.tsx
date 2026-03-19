"use client";

import React, { useState } from "react";
import { Review } from "@/lib/store/types";

interface PoemOption {
  id: string;
  title: string;
}

interface ReviewFormProps {
  diarySlug: string;
  poems?: PoemOption[];
  onReviewAdded: (review: Review) => void;
}

export default function ReviewForm({
  diarySlug,
  poems,
  onReviewAdded,
}: ReviewFormProps) {
  const [author, setAuthor] = useState("");
  const [text, setText] = useState("");
  const [poetryId, setPoetryId] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!author.trim() || !text.trim()) return;

    setSubmitting(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          poetryId: poetryId || "",
          diarySlug,
          author: author.trim(),
          text: text.trim(),
        }),
      });
      if (res.ok) {
        const review = await res.json();
        onReviewAdded(review);
        setAuthor("");
        setText("");
        setPoetryId("");
        setSubmitted(true);
        setTimeout(() => setSubmitted(false), 3000);
      }
    } catch {
      // silently fail
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <p className="font-body text-xs text-white/40 italic">
        Share your thoughts (visible after approval)
      </p>
      <input
        type="text"
        placeholder="Your name"
        value={author}
        onChange={(e) => setAuthor(e.target.value)}
        className="w-full px-3 py-2 rounded-lg text-sm font-body text-white placeholder:text-white/25 focus:outline-none"
        style={{
          background: "rgba(255,255,255,0.07)",
          border: "1px solid rgba(255,255,255,0.1)",
        }}
        maxLength={50}
      />
      {poems && poems.length > 0 && (
        <select
          value={poetryId}
          onChange={(e) => setPoetryId(e.target.value)}
          className="w-full px-3 py-2 rounded-lg text-sm font-body text-white/70 focus:outline-none"
          style={{
            background: "rgba(255,255,255,0.07)",
            border: "1px solid rgba(255,255,255,0.1)",
          }}
        >
          <option value="" className="bg-gray-900 text-white/70">
            General Review
          </option>
          {poems.map((p) => (
            <option key={p.id} value={p.id} className="bg-gray-900 text-white/70">
              {p.title}
            </option>
          ))}
        </select>
      )}
      <textarea
        placeholder="Write your review..."
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={3}
        className="w-full px-3 py-2 rounded-lg text-sm font-body text-white placeholder:text-white/25 focus:outline-none resize-none"
        style={{
          background: "rgba(255,255,255,0.07)",
          border: "1px solid rgba(255,255,255,0.1)",
        }}
        maxLength={500}
      />
      <button
        type="submit"
        disabled={submitting || !author.trim() || !text.trim()}
        className="w-full py-2 rounded-lg text-sm font-body transition-all disabled:opacity-30 disabled:cursor-not-allowed"
        style={{
          background: "rgba(255,255,255,0.12)",
          color: "rgba(255,255,255,0.8)",
          border: "1px solid rgba(255,255,255,0.15)",
        }}
      >
        {submitting
          ? "Sending..."
          : submitted
          ? "Sent for review!"
          : "Submit Review"}
      </button>
    </form>
  );
}
