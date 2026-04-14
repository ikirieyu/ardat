"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";
import { ReactNode, useEffect } from "react";
import { useSettings } from "@/lib/settings-store";

export function ThemeProvider({ children }: { children: ReactNode }) {
  const { settings } = useSettings();

  useEffect(() => {
    if (typeof document !== "undefined") {
      const slogan = settings.header.slogan;
      const title = settings.header.title;
      if (document.title.includes("ARDAT") || document.title === "ARDAT - Karang Taruna Daracana & Tugujaya") {
        document.title = slogan ? `${title} – ${slogan}` : title;
      }
    }
  }, [settings.header.title, settings.header.slogan]);

  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="dark"
      enableSystem={false}
      forcedTheme="dark"
      storageKey="ardat-theme"
    >
      {children}
    </NextThemesProvider>
  );
}
