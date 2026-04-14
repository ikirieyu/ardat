"use client";

import { useState } from "react";
import { ImageOff, ImageIcon } from "lucide-react";

export function SafeImage({ src, alt, className, icon: Icon = ImageIcon, iconClassName = "w-8 h-8 opacity-50" }: { src?: string; alt: string; className?: string; icon?: React.ElementType; iconClassName?: string }) {
  const [error, setError] = useState(false);

  if (!src || error) {
    return (
      <div className={`bg-slate-200 dark:bg-slate-800 flex items-center justify-center ${className}`}>
        <Icon className={iconClassName} />
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      className={className}
      onError={() => setError(true)}
    />
  );
}
