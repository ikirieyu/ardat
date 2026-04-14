"use client";

import { motion, AnimatePresence } from "framer-motion";
import { AlertTriangle, X, ShieldAlert } from "lucide-react";
import { cn } from "@/lib/utils";

interface TacticalConfirmProps {
  isOpen: boolean;
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
  confirmText?: string;
  cancelText?: string;
  variant?: "danger" | "warning" | "info";
}

export function TacticalConfirm({
  isOpen,
  title,
  message,
  onConfirm,
  onCancel,
  confirmText = "EXECUTE_COMMAND",
  cancelText = "ABORT_MISSION",
  variant = "danger"
}: TacticalConfirmProps) {
  const colors = {
    danger: {
      accent: "#923524",
      bg: "bg-[#923524]",
      border: "border-[#923524]",
      text: "text-[#923524]"
    },
    warning: {
      accent: "#dfb277",
      bg: "bg-[#dfb277]",
      border: "border-[#dfb277]",
      text: "text-[#dfb277]"
    },
    info: {
      accent: "#00be9c",
      bg: "bg-[#00be9c]",
      border: "border-[#00be9c]",
      text: "text-[#00be9c]"
    }
  };

  const style = colors[variant];

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[999] flex items-center justify-center p-6 pb-24 md:pb-6">
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }} 
            onClick={onCancel}
            className="absolute inset-0 bg-black/90 backdrop-blur-xl" 
          />
          
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 40, rotateX: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0, rotateX: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20, rotateX: -10 }}
            className="relative w-full max-w-lg bg-[#1a1a1a] border-[10px] border-black shadow-[32px_32px_0px_#000] overflow-hidden"
          >
            {/* Tactical Header */}
            <div className="bg-black p-6 flex items-center justify-between border-b-4 border-black">
               <div className="flex items-center gap-4">
                  <div className={cn("p-2 border-2 border-dashed rotate-45", style.border)}>
                     <ShieldAlert className={cn("w-6 h-6 -rotate-45", style.text)} />
                  </div>
                  <div className="space-y-0.5">
                     <h4 className="text-[10px] font-black italic text-gray-500 uppercase tracking-[0.4em]">SYSTEM_CLEARANCE</h4>
                     <p className={cn("text-lg font-black italic uppercase tracking-widest", style.text)}>{title}</p>
                  </div>
               </div>
               <button onClick={onCancel} className="text-gray-700 hover:text-white transition-colors">
                  <X size={24} />
               </button>
            </div>

            <div className="p-10 space-y-10 relative">
               <div className="absolute inset-0 halftone opacity-5 pointer-events-none" />
               
               <div className="relative z-10 space-y-4">
                  <div className="flex items-start gap-6">
                    <div className="w-1 h-24 bg-gradient-to-b from-transparent via-gray-800 to-transparent shrink-0" />
                    <p className="text-gray-400 font-black italic uppercase text-sm tracking-widest leading-relaxed">
                       {message}
                    </p>
                  </div>
                  
                  <div className="bg-black/40 border-2 border-black p-4 flex items-center gap-4">
                     <AlertTriangle className={style.text} size={20} />
                     <p className="text-[9px] font-black italic text-gray-600 uppercase tracking-widest">WARNING: THIS_ACTION_CANNOT_BE_REVERSED_ONCE_COMMITTED</p>
                  </div>
               </div>

               <div className="flex flex-col sm:flex-row gap-6 relative z-10 pt-6 border-t-4 border-black">
                  <button 
                    onClick={onCancel}
                    className="flex-1 py-5 bg-black text-white border-4 border-black font-black italic uppercase text-[10px] tracking-widest hover:bg-gray-900 transition-all flex items-center justify-center gap-3 active:translate-y-1"
                  >
                     <X size={16} /> <span>{cancelText}</span>
                  </button>
                  <button 
                    onClick={onConfirm}
                    className={cn(
                      "flex-1 py-5 text-white border-4 border-black font-black italic uppercase text-[10px] tracking-widest shadow-[8px_8px_0px_#000] hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all flex items-center justify-center gap-3 active:translate-y-1.5",
                      style.bg
                    )}
                  >
                     <AlertTriangle size={16} /> <span>{confirmText}</span>
                  </button>
               </div>
            </div>
            
            {/* Foot Decorations */}
            <div className="absolute bottom-0 right-0 w-32 h-32 opacity-10 pointer-events-none border-r-[20px] border-b-[20px] border-white" />
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
