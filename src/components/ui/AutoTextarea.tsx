"use client";

import React, { useEffect, useRef } from "react";

interface AutoTextareaProps {
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  className?: string;
}

const AutoTextarea: React.FC<AutoTextareaProps> = ({ 
  value, 
  onChange, 
  placeholder, 
  className = "" 
}) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = textareaRef.current.scrollHeight + "px";
    }
  }, [value]);

  return (
    <textarea
      ref={textareaRef}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className={`w-full p-4 rounded-xl border border-[var(--border)] bg-[var(--background)] focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-none transition-all resize-none overflow-hidden text-sm md:text-base leading-relaxed ${className}`}
    />
  );
};

export default AutoTextarea;
