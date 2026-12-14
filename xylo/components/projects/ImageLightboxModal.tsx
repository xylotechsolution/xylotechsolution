"use client";

import React, { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { ProjectItem } from "@/features/projects/project.types";

interface ImageLightboxModalProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export default function ImageLightboxModal({
  project,
  onClose,
}: ImageLightboxModalProps) {
  useEffect(() => {
    if (!project) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [project, onClose]);

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[120] bg-black/90 backdrop-blur-md overflow-y-auto p-4 sm:p-8 flex flex-col items-center"
        >
          {/* Top Bar: Title & Close Button */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="sticky top-0 z-20 w-full max-w-6xl flex items-center justify-between gap-4 bg-zinc-950/90 border border-white/10 backdrop-blur-md px-5 py-3.5 rounded-2xl mb-4"
          >
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-bold text-white truncate">
                {project.title}
              </h3>
              <p className="text-[11px] text-zinc-400 truncate">
                {project.category}
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close image preview"
              className="w-9 h-9 rounded-full bg-white/5 border border-white/15 text-zinc-300 hover:text-black hover:bg-[#E1B816] hover:border-[#E1B816] flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Full-Size Image Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-6xl rounded-2xl overflow-hidden border border-white/10 bg-zinc-950 shadow-[0_25px_90px_rgba(0,0,0,0.9)] mb-8"
          >
            {project.image ? (
              <img
                src={project.image}
                alt={project.title}
                className="w-full h-auto block"
              />
            ) : (
              <div className="w-full h-72 flex items-center justify-center text-zinc-500 text-xs font-mono">
                No preview image available
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
