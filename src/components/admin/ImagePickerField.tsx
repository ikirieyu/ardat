"use client";

import { useState } from "react";
import { ImageIcon, Edit3, Trash2, Plus, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { ImagePicker } from "./ImagePicker";
import { SafeImage } from "@/components/SafeImage";
import { uploadImageToStorage } from "@/lib/api";
import { toast } from "react-hot-toast";

interface ImagePickerFieldProps {
  value?: string;
  onChange: (url: string) => void;
  label?: string;
  aspect?: "square" | "video" | "4/3" | "21/9" | "auto";
  className?: string;
}

export function ImagePickerField({ 
  value, 
  onChange, 
  label, 
  aspect = "video",
  className 
}: ImagePickerFieldProps) {
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const aspectClasses = {
    square: "aspect-square",
    video: "aspect-video",
    "4/3": "aspect-[4/3]",
    "21/9": "aspect-[21/9]",
    auto: "aspect-auto"
  };

  const handleSelect = async (input: File | string) => {
    setIsPickerOpen(false);
    
    if (typeof input === "string") {
      onChange(input);
      return;
    }

    // Handle File upload
    const toastId = toast.loading("Mengunggah gambar...");
    setIsUploading(true);
    try {
      const fileName = `${Date.now()}-${input.name.replace(/[^a-zA-Z0-9.]/g, "_")}`;
      const url = await uploadImageToStorage(input, fileName);
      onChange(url);
      toast.success("Gambar berhasil diunggah", { id: toastId });
    } catch (err) {
      console.error("Upload error in ImagePickerField:", err);
      toast.error("Gagal mengunggah gambar", { id: toastId });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className={cn("space-y-2", className)}>
      {label && (
        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">
          {label}
        </label>
      )}
      
      <div 
        className={cn(
          "relative rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 overflow-hidden group transition-all hover:border-teal-500/50",
          aspectClasses[aspect] || aspectClasses.video,
          (!value || isUploading) && "flex flex-col items-center justify-center gap-3"
        )}
      >
        {isUploading ? (
          <div className="flex flex-col items-center gap-2">
            <Loader2 className="w-8 h-8 text-teal-500 animate-spin" />
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Uploading...</span>
          </div>
        ) : value ? (
          <>
            <SafeImage 
              src={value} 
              alt="Preview" 
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" 
            />
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center gap-2">
              <button 
                type="button"
                onClick={() => setIsPickerOpen(true)}
                className="w-10 h-10 bg-white text-slate-900 rounded-xl flex items-center justify-center shadow-xl hover:scale-110 active:scale-95 transition-all"
              >
                <Edit3 className="w-5 h-5" />
              </button>
              <button 
                type="button"
                onClick={() => onChange("")}
                className="w-10 h-10 bg-rose-500 text-white rounded-xl flex items-center justify-center shadow-xl hover:scale-110 active:scale-95 transition-all"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </div>
          </>
        ) : (
          <button 
            type="button"
            onClick={() => setIsPickerOpen(true)}
            className="flex flex-col items-center gap-2 text-slate-400 hover:text-teal-500 transition-all w-full h-full justify-center"
          >
            <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm border border-slate-100 group-hover:scale-110 transition-all">
              <Plus className="w-6 h-6" />
            </div>
            <span className="text-[10px] font-black uppercase tracking-widest">Pilih Gambar</span>
          </button>
        )}
      </div>

      <AnimatePresence>
        {isPickerOpen && (
          <ImagePicker 
            onClose={() => setIsPickerOpen(false)}
            onSelect={handleSelect}
            title={`Pilih ${label || "Gambar"}`}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
