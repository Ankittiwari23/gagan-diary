"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import ReviewForm from "./ReviewForm";
import { Review } from "@/lib/store/types";

interface PoemOption {
  id: string;
  title: string;
}

interface FloatingReviewsDialogProps {
  diarySlug: string;
  poems: PoemOption[];
}

export default function FloatingReviewsDialog({
  diarySlug,
  poems,
}: FloatingReviewsDialogProps) {
  const [isOpen, setIsOpen] = useState(true);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    if (isOpen && !loaded && diarySlug) {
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
  }, [isOpen, loaded, diarySlug]);

  const handleReviewAdded = (review: Review) => {
    setReviews((prev) => [review, ...prev]);
    setShowForm(false);
  };

  const poemTitleMap = Object.fromEntries(poems.map((p) => [p.id, p.title]));
  const approvedReviews = reviews
    .filter((r) => r.approved)
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-20 right-4 sm:right-6 z-40 w-[280px] sm:w-[320px] flex flex-col rounded-2xl shadow-2xl overflow-hidden"
            style={{
              height: 380,
              background: "rgba(10, 12, 35, 0.88)",
              backdropFilter: "blur(24px)",
              border: "1px solid rgba(255,255,255,0.08)",
            }}
          >
            {/* Header */}
            <div
              className="flex items-center justify-between px-4 py-2.5 shrink-0"
              style={{ borderBottom: "1px solid rgba(255,255,255,0.08)" }}
            >
              <h3 className="font-heading text-sm text-white/70 flex items-center gap-2">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-white/40">
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                </svg>
                Reviews
              </h3>
              <button
                onClick={() => setIsOpen(false)}
                className="w-6 h-6 flex items-center justify-center rounded-full text-white/25 hover:text-white/50 hover:bg-white/10 transition-colors"
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            {/* Scrollable reviews list — newest first */}
            <div className="flex-1 overflow-y-auto p-3 space-y-2.5 min-h-0">
              {loading && (
                <div className="flex flex-col items-center justify-center h-full gap-3">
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
                <div className="flex items-center justify-center h-full">
                  <p className="text-center text-white/25 font-body text-xs italic">
                    No reviews yet. Be the first to share your thoughts!
                  </p>
                </div>
              )}

              {!loading &&
                approvedReviews.map((review) => (
                  <div
                    key={review.id}
                    className="rounded-lg p-3"
                    style={{
                      background: "rgba(255,255,255,0.04)",
                      border: "1px solid rgba(255,255,255,0.06)",
                    }}
                  >
                    <p className="font-body text-[13px] text-white/65 leading-relaxed">
                      &ldquo;{review.text}&rdquo;
                    </p>
                    <div className="flex items-center justify-between mt-1.5">
                      <p className="font-body text-[10px] text-white/30">
                        — {review.author}
                      </p>
                      {review.poetryId && poemTitleMap[review.poetryId] && (
                        <p className="font-body text-[9px] text-white/20 italic">
                          on &ldquo;{poemTitleMap[review.poetryId]}&rdquo;
                        </p>
                      )}
                    </div>
                  </div>
                ))}
            </div>

            {/* Bottom: Add Review */}
            <div className="shrink-0" style={{ borderTop: "1px solid rgba(255,255,255,0.08)" }}>
              <AnimatePresence>
                {showForm && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="p-3">
                      <div className="flex items-center justify-between mb-2">
                        <p className="font-body text-[10px] text-white/40">Add your review</p>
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
                  </motion.div>
                )}
              </AnimatePresence>

              {!showForm && (
                <button
                  onClick={() => setShowForm(true)}
                  className="w-full py-2.5 flex items-center justify-center gap-2 text-xs font-body transition-colors hover:bg-white/5"
                  style={{ color: "rgba(240,194,122,0.7)" }}
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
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

      <AnimatePresence>
        {!isOpen && (
          <motion.button
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            onClick={() => setIsOpen(true)}
            className="fixed bottom-20 right-4 sm:right-6 z-40 px-4 py-2.5 rounded-full shadow-lg flex items-center gap-2 backdrop-blur-md transition-all hover:scale-105"
            style={{
              background: "rgba(10, 12, 35, 0.8)",
              border: "1px solid rgba(255,255,255,0.1)",
            }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
            <span className="text-white/50 text-xs font-body">Reviews</span>
          </motion.button>
        )}
      </AnimatePresence>
    </>
  );
}
