"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import ReviewForm from "./ReviewForm";
import { Review } from "@/lib/store/types";

interface PoemOption {
  id: string;
  title: string;
}

interface ReviewPanelProps {
  diarySlug: string;
  poems: PoemOption[];
  isOpen: boolean;
  onClose: () => void;
}

export default function ReviewPanel({
  diarySlug,
  poems,
  isOpen,
  onClose,
}: ReviewPanelProps) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    if (isOpen && diarySlug) {
      setLoading(true);
      fetch(`/api/reviews?diarySlug=${diarySlug}`)
        .then((r) => r.json())
        .then((data) => setReviews(data.reviews || []))
        .catch(() => setReviews([]))
        .finally(() => setLoading(false));
    }
  }, [isOpen, diarySlug]);

  const handleReviewAdded = (review: Review) => {
    setReviews((prev) => [review, ...prev]);
    setShowForm(false);
  };

  const poemTitleMap = Object.fromEntries(poems.map((p) => [p.id, p.title]));

  const approvedReviews = reviews
    .filter((r) => r.approved)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/40 z-40"
            onClick={onClose}
          />
          <motion.div
            initial={{ x: "100%", opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: "100%", opacity: 0 }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 h-full w-full max-w-sm z-50 flex flex-col"
            style={{
              background: "rgba(10, 12, 35, 0.85)",
              backdropFilter: "blur(24px)",
              borderLeft: "1px solid rgba(255,255,255,0.06)",
            }}
          >
            {/* Header */}
            <div
              className="flex items-center justify-between p-4 shrink-0"
              style={{ borderBottom: "1px solid rgba(255,255,255,0.08)" }}
            >
              <h3 className="font-heading text-lg text-white/80 flex items-center gap-2">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-white/40">
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                </svg>
                Reviews
              </h3>
              <button
                onClick={onClose}
                className="w-7 h-7 flex items-center justify-center rounded-full text-white/30 hover:text-white/60 hover:bg-white/10 transition-colors"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            {/* Reviews list — scrollable, newest first */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 min-h-0">
              {loading && (
                <div className="flex flex-col items-center justify-center py-12 gap-3">
                  <div
                    className="w-5 h-5 rounded-full animate-spin"
                    style={{
                      border: "2px solid rgba(255,255,255,0.1)",
                      borderTopColor: "rgba(255,255,255,0.5)",
                    }}
                  />
                  <p className="text-white/30 font-body text-sm">
                    Loading reviews...
                  </p>
                </div>
              )}

              {!loading && approvedReviews.length === 0 && (
                <p className="text-center text-white/25 font-body text-sm py-8 italic">
                  No reviews yet. Be the first to share your thoughts.
                </p>
              )}

              {!loading &&
                approvedReviews.map((review) => (
                  <div
                    key={review.id}
                    className="rounded-lg p-3"
                    style={{
                      background: "rgba(255,255,255,0.05)",
                      border: "1px solid rgba(255,255,255,0.06)",
                    }}
                  >
                    <p className="font-body text-sm text-white/70 leading-relaxed">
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

            {/* Bottom: Add Review toggle + form */}
            <div className="shrink-0" style={{ borderTop: "1px solid rgba(255,255,255,0.08)" }}>
              {showForm ? (
                <div className="p-4">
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
                  className="w-full py-3.5 px-4 flex items-center justify-center gap-2 text-sm font-body transition-colors hover:bg-white/5"
                  style={{ color: "rgba(240,194,122,0.7)" }}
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
        </>
      )}
    </AnimatePresence>
  );
}
