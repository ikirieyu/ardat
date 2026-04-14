"use client";

import { motion, AnimatePresence } from "framer-motion";
import { AlertCircle, CheckCircle2, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface ConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: "danger" | "success" | "warning";
  icon?: React.ReactNode;
}

export function ConfirmationModal({ 
  isOpen, 
  onClose, 
  onConfirm, 
  title, 
  message,
  confirmLabel = "PROSES",
  cancelLabel = "BATAL",
  variant = "success",
  icon
}: ConfirmationModalProps) {
  
  const colors = {
    danger: "border-[#923524] text-[#923524] bg-[#923524]",
    success: "border-[#00be9c] text-[#00be9c] bg-[#00be9c]",
    warning: "border-[#dfb277] text-[#dfb277] bg-[#dfb277]",
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[160] flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} 
            onClick={onClose}
            className="fixed inset-0 bg-black/90 backdrop-blur-md" 
          />
          <motion.div 
            initial={{ scale: 0.9, opacity: 0, y: 20 }} 
            animate={{ scale: 1, opacity: 1, y: 0 }} 
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            className="relative bg-[#2a2a2a] border-8 border-black shadow-[16px_16px_0px_#000] w-full max-w-xl overflow-hidden"
          >
            <div className="absolute inset-0 halftone opacity-5 pointer-events-none" />
            
            <div className="flex flex-col md:flex-row items-center gap-10 p-8 md:p-10">
              {/* Tactical Icon */}
              <div className={cn(
                 "shrink-0 flex h-20 w-20 items-center justify-center bg-black border-4 shadow-[6px_6px_0px_#000]",
                 variant === 'danger' ? "border-[#923524] rotate-12" : "border-[#00be9c] -rotate-6"
              )}>
                {icon ? icon : (
                  variant === 'danger' ? <AlertCircle size={32} className="text-[#923524]" /> : <CheckCircle2 size={32} className="text-[#00be9c]" />
                )}
              </div>
              
              {/* Content Slot */}
              <div className="flex-1 text-center md:text-left space-y-2 relative z-10">
                 <h3 className="text-3xl font-black italic uppercase tracking-tighter text-white leading-none">
                   {title}
                 </h3>
                 <p className="text-[10px] font-black italic text-gray-500 uppercase tracking-[0.1em] leading-tight">
                   {message}
                 </p>
              </div>
            </div>

            {/* Decision Array */}
            <div className="grid grid-cols-2 border-t-8 border-black relative z-10">
              <button 
                onClick={onClose}
                className="py-6 bg-black text-gray-500 font-black italic uppercase text-[10px] tracking-[0.2em] hover:text-white transition-all active:bg-[#1a1a1a]"
              >
                {cancelLabel}
              </button>
              <button 
                onClick={() => {
                  onConfirm();
                  onClose();
                }}
                className={cn(
                  "py-6 text-white font-black italic uppercase text-[10px] tracking-[0.2em] transition-all flex items-center justify-center gap-3 border-l-8 border-black",
                  variant === 'danger' ? "bg-[#923524] hover:bg-[#a7564c]" : "bg-[#00be9c] hover:bg-[#2b7b82]"
                )}
              >
                {confirmLabel}
              </button>
            </div>

            <button onClick={onClose} className="absolute top-4 right-4 text-gray-800 hover:text-[#923524] transition-colors relative z-10">
               <X size={20} />
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
