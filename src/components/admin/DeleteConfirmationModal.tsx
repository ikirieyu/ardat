"use client";

import { motion, AnimatePresence } from "framer-motion";
import { AlertCircle, Trash2, X } from "lucide-react";

interface DeleteConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
}

export function DeleteConfirmationModal({ 
  isOpen, 
  onClose, 
  onConfirm, 
  title, 
  message 
}: DeleteConfirmationModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[155] flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} 
            onClick={onClose}
            className="fixed inset-0 bg-black/90 backdrop-blur-md" 
          />
          <motion.div 
            initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
            className="relative bg-[#2a2a2a] border-8 border-black shadow-[20px_20px_0px_#000] w-full max-w-sm p-12 text-center space-y-10"
          >
            <div className="mx-auto flex h-24 w-24 items-center justify-center bg-black border-4 border-[#923524] rotate-12 shadow-[8px_8px_0px_#000]">
              <Trash2 className="h-12 w-12 text-[#923524]" />
            </div>
            
            <div className="space-y-4">
               <h3 className="text-3xl font-black italic uppercase tracking-tighter text-white">
                 {title.replace(/_/g, " ")}
               </h3>
               <p className="text-[10px] font-black italic text-gray-500 uppercase tracking-widest leading-relaxed">
                 {message}
               </p>
            </div>

            <div className="grid grid-cols-2 gap-6 pt-4">
              <button 
                onClick={onClose}
                className="py-5 bg-[#1a1a1a] border-4 border-black text-white font-black italic uppercase text-[10px] tracking-widest hover:bg-black transition-all"
              >
                ABORT
              </button>
              <button 
                onClick={() => {
                  onConfirm();
                  onClose();
                }}
                className="py-5 bg-[#923524] border-4 border-black text-white font-black italic uppercase text-[10px] tracking-widest shadow-[8px_8px_0px_#000] hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all flex items-center justify-center gap-3"
              >
                PURGE
              </button>
            </div>

            <button onClick={onClose} className="absolute top-6 right-6 text-gray-700 hover:text-white transition-colors">
               <X size={24} />
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
