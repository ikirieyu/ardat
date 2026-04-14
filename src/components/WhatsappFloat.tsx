"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSettings } from "@/lib/settings-store";
import { motion } from "framer-motion";

function waDigits(phone: string) {
  let d = phone.replace(/\D/g, "");
  if (d.startsWith("0")) d = `62${d.slice(1)}`;
  if (d.startsWith("8")) d = `62${d}`;
  return d;
}

export default function WhatsappFloat() {
  const pathname = usePathname();
  const { settings, mounted } = useSettings();

  if (!mounted || pathname?.startsWith("/admin")) return null;

  const phone =
    settings.footerContent?.phone?.trim() ||
    settings.contact?.phone?.trim() ||
    "";
  if (!phone) return null;

  const digits = waDigits(phone);
  if (digits.length < 10) return null;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.5, x: -50 }}
      animate={{ opacity: 1, scale: 1, x: 0 }}
      className="fixed z-40 bottom-10 left-6 sm:left-8 lg:left-10"
    >
      <Link
        href={`https://wa.me/${digits}`}
        target="_blank"
        rel="noopener noreferrer"
        className="group relative flex h-16 w-16 items-center justify-center bg-[#00be9c] text-white border-4 border-black shadow-[8px_8px_0px_#000] -rotate-3 hover:rotate-0 hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all"
        aria-label="Hubungi kami lewat WhatsApp"
      >
        {/* Halftone Glow Effect */}
        <div className="absolute inset-0 halftone opacity-20 pointer-events-none" />
        <div className="absolute -top-6 -right-6 bg-black text-white px-2 py-0.5 text-[8px] font-black italic uppercase tracking-widest border-2 border-black -rotate-12 group-hover:rotate-0 transition-transform">
          HUBUNGI
        </div>

        <svg className="h-8 w-8 relative z-10 drop-shadow-[2px_2px_0px_rgba(0,0,0,0.5)]" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.435 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
        </svg>
      </Link>
    </motion.div>
  );
}
