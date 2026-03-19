"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function AnonMessageButton() {
  const [open, setOpen] = useState(false);
  const [msgText, setMsgText] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSend = async () => {
    if (!msgText.trim() || sending) return;
    setSending(true);
    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: msgText.trim() }),
      });
      if (res.ok) {
        setSent(true);
        setMsgText("");
        setTimeout(() => {
          setSent(false);
          setOpen(false);
        }, 2500);
      }
    } catch {
      // silently fail
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="relative">
      {/* Message icon button */}
      <button
        onClick={() => setOpen(!open)}
        className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full backdrop-blur-md flex items-center justify-center transition-all border ${
          open
            ? "bg-white/20 text-white/70 border-white/20"
            : "bg-black/20 text-white/30 hover:text-white/60 border-white/5"
        }`}
        title="Send anonymous message to Gagan"
      >
        <svg
          className="w-3.5 h-3.5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
          <polyline points="22,6 12,13 2,6" />
        </svg>
      </button>

      {/* Dropdown popover */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.95 }}
            className="absolute right-0 top-full mt-2 w-[260px] rounded-xl p-4 shadow-2xl z-50"
            style={{
              background: "rgba(10, 10, 30, 0.92)",
              backdropFilter: "blur(20px)",
              border: "1px solid rgba(255,255,255,0.08)",
            }}
          >
            <p className="text-[10px] text-white/30 mb-1 font-body tracking-widest uppercase">
              Secret Message
            </p>
            <p className="text-[11px] text-white/50 mb-3 font-body italic">
              Send an anonymous message to Gagan. Your identity stays hidden.
            </p>

            {sent ? (
              <div className="text-center py-4">
                <p className="text-green-400 text-sm font-body">Sent secretly!</p>
                <p className="text-white/30 text-[10px] font-body mt-1">
                  Your message has been delivered
                </p>
              </div>
            ) : (
              <>
                <textarea
                  value={msgText}
                  onChange={(e) => setMsgText(e.target.value)}
                  placeholder="Write something..."
                  rows={3}
                  maxLength={500}
                  className="w-full px-3 py-2 rounded-lg text-sm font-body text-white placeholder:text-white/20 focus:outline-none resize-none"
                  style={{
                    background: "rgba(255,255,255,0.06)",
                    border: "1px solid rgba(255,255,255,0.1)",
                  }}
                />
                <div className="flex items-center justify-between mt-2">
                  <span className="text-[9px] text-white/20 font-body">
                    {msgText.length}/500
                  </span>
                  <button
                    onClick={handleSend}
                    disabled={!msgText.trim() || sending}
                    className="px-3 py-1.5 rounded-lg text-xs font-body transition-all disabled:opacity-30"
                    style={{
                      background: "rgba(240,194,122,0.25)",
                      color: "#F0C27A",
                    }}
                  >
                    {sending ? "Sending..." : "Send"}
                  </button>
                </div>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
