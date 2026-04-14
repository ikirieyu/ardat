"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUp } from "lucide-react";
import { cn } from "@/lib/utils";

interface BackToTopProps {
  /** Jarak scroll (px) sebelum tombol muncul. Default: 300 */
  threshold?: number;
  /** Mode: 'public' = posisi kanan bawah standar, 'admin' = geser sedikit agar tidak nabrak sidebar */
  mode?: "public" | "admin";
}

export default function BackToTop({ threshold = 300, mode = "public" }: BackToTopProps) {
  const [visible, setVisible] = useState(false);
  const [scrollPercent, setScrollPercent] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const percent = docHeight > 0 ? Math.min((scrollTop / docHeight) * 100, 100) : 0;

      setVisible(scrollTop > threshold);
      setScrollPercent(percent);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [threshold]);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Ukuran lingkaran progress (Sekarang Kotak Progress)
  const size = 64;
  const strokeWidth = 4;
  const side = size - strokeWidth;
  const circumference = side * 4;
  const strokeDashoffset = circumference - (scrollPercent / 100) * circumference;

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          id="back-to-top-btn"
          aria-label="Kembali ke atas"
          initial={{ opacity: 0, scale: 0.5, x: 50 }}
          animate={{ opacity: 1, scale: 1, x: 0 }}
          exit={{ opacity: 0, scale: 0.5, x: 50 }}
          transition={{ type: "spring", stiffness: 300, damping: 25 }}
          onClick={scrollToTop}
          className={cn(
            "fixed z-50 bottom-10 flex items-center justify-center cursor-pointer group",
            mode === "admin"
              ? "right-6 sm:right-8"
              : "right-6 sm:right-8 lg:right-10"
          )}
          style={{ width: size, height: size }}
        >
          {/* Tactical Background Overlay */}
          <div className="absolute inset-2 bg-black/40 -rotate-6 group-hover:rotate-0 transition-transform" />

          {/* SVG Progress Core (Square Mode) */}
          <svg
            width={size}
            height={size}
            viewBox={`0 0 ${size} ${size}`}
            className="absolute top-0 left-0 -rotate-90"
          >
            {/* Track */}
            <rect
              x={strokeWidth / 2}
              y={strokeWidth / 2}
              width={side}
              height={side}
              fill="none"
              stroke="black"
              strokeWidth={strokeWidth}
              className="opacity-20"
            />
            {/* Progress */}
            <rect
              x={strokeWidth / 2}
              y={strokeWidth / 2}
              width={side}
              height={side}
              fill="none"
              stroke="#00be9c"
              strokeWidth={strokeWidth}
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              className="transition-all duration-200"
            />
          </svg>

          {/* Button Core: Tactical Box */}
          <div className="relative w-11 h-11 bg-[#00be9c] border-4 border-black shadow-[6px_6px_0px_#000] rotate-3 group-hover:rotate-0 transition-all flex items-center justify-center overflow-hidden">
            <div className="absolute inset-0 halftone opacity-20" />
            <ArrowUp className="w-6 h-6 text-white group-hover:-translate-y-1 transition-transform drop-shadow-[2px_2px_0px_black]" />

            {/* Micro-labels */}
            <div className="absolute bottom-0 left-0 w-full h-[3px] bg-black/40" />
          </div>

          <div className="absolute -top-4 -left-4 bg-black text-white px-2 py-0.5 text-[7px] font-black italic uppercase tracking-tighter border border-black rotate-[-15deg] group-hover:rotate-0 transition-transform whitespace-nowrap">
            ARDAT
          </div>
        </motion.button>
      )}
    </AnimatePresence>
  );
}
