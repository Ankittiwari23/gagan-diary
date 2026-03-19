"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import ReviewForm from "./ReviewForm";
import { Review } from "@/lib/store/types";

interface PoemOption {
  id: string;
  title: string;
}

interface MobileReviewSectionProps {
  diarySlug: string;
  poems: PoemOption[];
}

export default function MobileReviewSection({
  diarySlug,
  poems,
}: MobileReviewSectionProps) {
  const [expanded, setExpanded] = useState(false);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    if (expanded && !loaded) {
      setLoading(true);
      fetch(`/api/reviews?diarySlug=${diarySlug}`)
        .then((r) => r.json())
        .then((data) => {
          setReviews(data.reviews || []);
          setLoaded(true);
        })
        .catch(() => setReviews([]))
        .finally(() => setLoading(false));
    }
  }, [expanded, loaded, diarySlug]);

  const handleReviewAdded = (review: Review) => {
    setReviews((prev) => [review, ...prev]);
    setShowForm(false);
  };

  const poemTitleMap = Object.fromEntries(poems.map((p) => [p.id, p.title]));

  const approvedReviews = reviews
    .filter((r) => r.approved)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return (
    <div className="w-full max-w-md mx-auto px-4 pb-8 sm:hidden">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full py-3 px-4 rounded-xl flex items-center justify-between transition-all"
        style={{
          background: "rgba(255,255,255,0.06)",
          backdropFilter: "blur(12px)",
          border: "1px solid rgba(255,255,255,0.08)",
        }}
      >
        <span className="text-white/50 text-sm font-body flex items-center gap-2">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          </svg>
          Reviews
        </span>
        <motion.svg
          animate={{ rotate: expanded ? 180 : 0 }}
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="rgba(255,255,255,0.3)"
          strokeWidth="2"
        >
          <polyline points="6 9 12 15 18 9" />
        </motion.svg>
      </button>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div
              className="mt-2 rounded-xl p-4"
              style={{
                background: "rgba(10, 12, 35, 0.8)",
                backdropFilter: "blur(20px)",
                border: "1px solid rgba(255,255,255,0.06)",
              }}
            >
              {/* Reviews list first */}
              {loading && (
                <div className="flex flex-col items-center py-6 gap-3">
                  <div
                    className="w-5 h-5 rounded-full animate-spin"
                    style={{
                      border: "2px solid rgba(255,255,255,0.1)",
                      borderTopColor: "rgba(255,255,255,0.5)",
                    }}
                  />
                  <p className="text-white/30 font-body text-xs">
                    Loading reviews...
                  </p>
                </div>
              )}

              {!loading && approvedReviews.length === 0 && (
                <p className="text-center text-white/25 font-body text-xs py-4 italic">
                  No reviews yet. Be the first!
                </p>
              )}

              {!loading && approvedReviews.length > 0 && (
                <div className="space-y-2.5">
                  {approvedReviews.map((review) => (
                    <div
                      key={review.id}
                      className="rounded-lg p-3"
                      style={{
                        background: "rgba(255,255,255,0.04)",
                        border: "1px solid rgba(255,255,255,0.06)",
                      }}
                    >
                      <p className="font-body text-sm text-white/65 leading-relaxed">
                        &ldquo;{review.text}&rdquo;
                      </p>
                      <div className="flex items-center justify-between mt-2">
                        <p className="font-body text-xs text-white/30">
                          — {review.author}
                        </p>
                        {review.poetryId && poemTitleMap[review.poetryId] && (
                          <p className="font-body text-[10px] text-white/20 italic">
                            on &ldquo;{poemTitleMap[review.poetryId]}&rdquo;
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Divider */}
              <div
                style={{
                  height: 1,
                  background: "rgba(255,255,255,0.06)",
                  margin: "14px 0",
                }}
              />

              {/* Add Review at bottom */}
              {showForm ? (
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <p className="font-body text-xs text-white/50">Add your review</p>
                    <button
                      onClick={() => setShowForm(false)}
                      className="text-[10px] font-body text-white/30 hover:text-white/50 transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                  <ReviewForm
                    diarySlug={diarySlug}
                    poems={poems}
                    onReviewAdded={handleReviewAdded}
                  />
                </div>
              ) : (
                <button
                  onClick={() => setShowForm(true)}
                  className="w-full py-2.5 rounded-lg flex items-center justify-center gap-2 text-sm font-body transition-colors"
                  style={{
                    background: "rgba(255,255,255,0.05)",
                    color: "rgba(240,194,122,0.7)",
                    border: "1px solid rgba(255,255,255,0.06)",
                  }}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="12" y1="5" x2="12" y2="19" />
                    <line x1="5" y1="12" x2="19" y2="12" />
                  </svg>
                  Add Review
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
