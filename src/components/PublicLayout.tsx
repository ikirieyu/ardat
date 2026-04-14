"use client";

import { usePathname } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import BackToTop from "@/components/BackToTop";
import WhatsappFloat from "@/components/WhatsappFloat";
import { useSettings } from "@/lib/settings-store";
import { AlertTriangle, Hammer } from "lucide-react";
import { motion } from "framer-motion";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin");
  const { settings, mounted } = useSettings();

  // Show standard layout for Admin always
  if (isAdmin) {
    return <main className="flex-1">{children}</main>;
  }

  // If component is mounting, maybe return a blank screen to prevent flash
  if (!mounted) return null;

  // Maintenance Mode View
  if (settings.maintenanceMode) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4 text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-md w-full bg-card border border-border p-8 rounded-3xl shadow-2xl relative overflow-hidden"
        >
          <div className="absolute -top-12 -right-12 w-32 h-32 bg-amber-500/20 rounded-full blur-3xl" />
          <div className="absolute -bottom-12 -left-12 w-32 h-32 bg-red-500/20 rounded-full blur-3xl" />
          
          <div className="w-20 h-20 bg-amber-500/10 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <Hammer className="w-10 h-10 text-amber-500" />
          </div>
          
          <h1 className="text-2xl font-bold font-poppins mb-3 text-slate-900 dark:text-white">Situs Sedang Diperbaiki</h1>
          <p className="text-slate-600 dark:text-slate-400 text-sm mb-6 leading-relaxed">
            Mohon maaf, website komunitas ARDAT saat ini sedang dalam mode perbaikan (maintenance) untuk pembaruan sistem. Silakan kembali beberapa saat lagi.
          </p>

          <div className="inline-flex items-center gap-2 px-4 py-2 bg-amber-500/10 text-amber-600 rounded-full text-xs font-semibold">
            <AlertTriangle className="w-4 h-4" />
            Maintenance Mode Active
          </div>
        </motion.div>
      </div>
    );
  }

  // Normal Public View
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground transition-colors duration-300">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground focus:shadow-lg"
      >
        Langsung ke konten
      </a>
      <Navbar />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <Footer />
      <WhatsappFloat />
      <BackToTop mode="public" />
    </div>
  );
}
