"use client";

import React, { Component, ReactNode } from "react";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export default class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error("ErrorBoundary caught:", error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          className="min-h-screen flex flex-col items-center justify-center gap-4 px-6"
          style={{
            background: "linear-gradient(135deg, #0B0E26, #141852, #0B0E26)",
          }}
        >
          <div className="text-3xl mb-2" style={{ color: "#F0C27A" }}>
            ✦
          </div>
          <p className="text-white/60 font-body text-center text-lg">
            Ohh Got into some error
          </p>
          <p className="text-white/30 font-body text-center text-sm italic">
            Please try refreshing the page
          </p>
          <a
            href="mailto:ankitvit2024@gmail.com"
            className="text-amber-400/50 font-body text-xs hover:text-amber-400 transition-colors mt-2"
          >
            Contact: ankitvit2024@gmail.com
          </a>
        </div>
      );
    }

    return this.props.children;
  }
}
