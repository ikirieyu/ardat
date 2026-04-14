"use client";

import { useState, useEffect } from "react";
import { mockSettings as defaultSettings } from "./mock-data";
import { fetchSettings, updateSettings } from "./api";

export type AppSettings = typeof defaultSettings;

export function useSettings() {
  const [settings, setSettings] = useState<AppSettings>(defaultSettings);
  const [mounted, setMounted] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setMounted(true);
    
    async function loadSettings() {
      try {
        // 1. Try DB first
        const dbSettings = await fetchSettings();
        if (dbSettings) {
          const merged = {
            ...defaultSettings,
            ...dbSettings,
            header: { ...defaultSettings.header, ...(dbSettings.header || {}) },
            footer: { ...defaultSettings.footer, ...(dbSettings.footer || {}) },
            security: { ...defaultSettings.security, ...(dbSettings.security || {}) },
            finance: { ...defaultSettings.finance, ...(dbSettings.finance || {}) },
            orgLevels: dbSettings.orgLevels || defaultSettings.orgLevels,
            galleryCategories: dbSettings.galleryCategories || defaultSettings.galleryCategories,
            eventCategories: dbSettings.eventCategories || defaultSettings.eventCategories,
            memberSortOrder: dbSettings.memberSortOrder || defaultSettings.memberSortOrder,
            memberGroups: dbSettings.memberGroups || defaultSettings.memberGroups,
            memberRTs: dbSettings.memberRTs || defaultSettings.memberRTs,
            orgPositions: dbSettings.orgPositions || defaultSettings.orgPositions,
            siteStats: dbSettings.siteStats || defaultSettings.siteStats,
            aboutContent: {
              ...(defaultSettings.aboutContent || {}),
              ...(dbSettings.aboutContent || {}),
              missions: dbSettings.aboutContent?.missions || defaultSettings.aboutContent?.missions,
              timeline: dbSettings.aboutContent?.timeline || defaultSettings.aboutContent?.timeline,
            },
            homeContent: {
              ...(defaultSettings.homeContent || {}),
              ...(dbSettings.homeContent || {}),
              features: dbSettings.homeContent?.features || defaultSettings.homeContent?.features,
            },
            footerContent: {
              ...(defaultSettings.footerContent || {}),
              ...(dbSettings.footerContent || {}),
              socials: dbSettings.footerContent?.socials || defaultSettings.footerContent?.socials,
            },
          };
          setSettings(merged);
          localStorage.setItem("ardat_settings", JSON.stringify(merged));
          setLoading(false);
          return;
        }

        // 2. Fallback to LocalStorage
        const stored = localStorage.getItem("ardat_settings");
        if (stored) {
          const parsed = JSON.parse(stored);
          setSettings({
            ...defaultSettings,
            ...parsed,
            header: { ...defaultSettings.header, ...(parsed.header || {}) },
            footer: { ...defaultSettings.footer, ...(parsed.footer || {}) },
            security: { ...defaultSettings.security, ...(parsed.security || {}) },
            finance: { ...defaultSettings.finance, ...(parsed.finance || {}) },
            orgLevels: parsed.orgLevels || defaultSettings.orgLevels,
            galleryCategories: parsed.galleryCategories || defaultSettings.galleryCategories,
            eventCategories: parsed.eventCategories || defaultSettings.eventCategories,
            memberSortOrder: parsed.memberSortOrder || defaultSettings.memberSortOrder,
            memberGroups: parsed.memberGroups || defaultSettings.memberGroups,
            memberRTs: parsed.memberRTs || defaultSettings.memberRTs,
            orgPositions: parsed.orgPositions || defaultSettings.orgPositions,
            siteStats: parsed.siteStats || defaultSettings.siteStats,
            aboutContent: {
              ...(defaultSettings.aboutContent || {}),
              ...(parsed.aboutContent || {}),
              missions: parsed.aboutContent?.missions || defaultSettings.aboutContent?.missions,
              timeline: parsed.aboutContent?.timeline || defaultSettings.aboutContent?.timeline,
            },
            homeContent: {
              ...(defaultSettings.homeContent || {}),
              ...(parsed.homeContent || {}),
              features: parsed.homeContent?.features || defaultSettings.homeContent?.features,
            },
            footerContent: {
              ...(defaultSettings.footerContent || {}),
              ...(parsed.footerContent || {}),
              socials: parsed.footerContent?.socials || defaultSettings.footerContent?.socials,
            },
          });
        }
      } catch (e) {
        console.error("Failed to load settings", e);
      } finally {
        setLoading(false);
      }
    }

    loadSettings();

    const handleStorage = () => {
      const updated = localStorage.getItem("ardat_settings");
      if (updated) {
        try {
          const parsed = JSON.parse(updated);
          setSettings({
            ...defaultSettings,
            ...parsed,
            header: { ...defaultSettings.header, ...(parsed.header || {}) },
            footer: { ...defaultSettings.footer, ...(parsed.footer || {}) },
            security: { ...defaultSettings.security, ...(parsed.security || {}) },
            finance: { ...defaultSettings.finance, ...(parsed.finance || {}) },
            orgLevels: parsed.orgLevels || defaultSettings.orgLevels,
            galleryCategories: parsed.galleryCategories || defaultSettings.galleryCategories,
            eventCategories: parsed.eventCategories || defaultSettings.eventCategories,
            memberSortOrder: parsed.memberSortOrder || defaultSettings.memberSortOrder,
            memberGroups: parsed.memberGroups || defaultSettings.memberGroups,
            memberRTs: parsed.memberRTs || defaultSettings.memberRTs,
            orgPositions: parsed.orgPositions || defaultSettings.orgPositions,
            siteStats: parsed.siteStats || defaultSettings.siteStats,
            aboutContent: {
              ...(defaultSettings.aboutContent || {}),
              ...(parsed.aboutContent || {}),
              missions: parsed.aboutContent?.missions || defaultSettings.aboutContent?.missions,
              timeline: parsed.aboutContent?.timeline || defaultSettings.aboutContent?.timeline,
            },
            homeContent: {
              ...(defaultSettings.homeContent || {}),
              ...(parsed.homeContent || {}),
              features: parsed.homeContent?.features || defaultSettings.homeContent?.features,
            },
            footerContent: {
              ...(defaultSettings.footerContent || {}),
              ...(parsed.footerContent || {}),
              socials: parsed.footerContent?.socials || defaultSettings.footerContent?.socials,
            },
          });
        } catch (e) {}
      }
    };

    window.addEventListener("ardat_settings_changed", handleStorage);
    return () => window.removeEventListener("ardat_settings_changed", handleStorage);
  }, []);

  const saveSettings = async (newSettings: AppSettings) => {
    try {
      setSettings(newSettings);
      await updateSettings(newSettings);
      localStorage.setItem("ardat_settings", JSON.stringify(newSettings));
      window.dispatchEvent(newEvent("ardat_settings_changed"));
    } catch (e) {
      console.error("Failed to save settings to DB", e);
      localStorage.setItem("ardat_settings", JSON.stringify(newSettings));
      window.dispatchEvent(newEvent("ardat_settings_changed"));
    }
  };

  const newEvent = (name: string) => {
    if (typeof Event === "function") return new Event(name);
    const event = document.createEvent("Event");
    event.initEvent(name, true, true);
    return event;
  };

  return { settings, saveSettings, mounted, loading };
}
