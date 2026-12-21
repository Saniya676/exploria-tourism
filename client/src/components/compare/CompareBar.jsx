import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Scale, X } from 'lucide-react';
import { useCompare } from '../../context/CompareContext';
import { useUI } from '../../context/UIContext';

export default function CompareBar() {
  const { compareItems, setIsModalOpen, clearCompare, isModalOpen } = useCompare();
  const { hasOverlayOpen } = useUI();

  const shouldShow = compareItems.length >= 2 && !isModalOpen && !hasOverlayOpen;

  return (
    <AnimatePresence>
      {shouldShow && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          transition={{ duration: 0.2 }}
          className="no-print fixed bottom-[76px] lg:bottom-5 left-4 right-4 sm:right-auto sm:left-6 z-40"
        >
          <div className="bg-pine text-sand border border-sand/15 rounded-full shadow-elevated pl-4 pr-2 py-2 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <Scale className="w-4 h-4 text-terracotta shrink-0" aria-hidden="true" />
              <span className="text-xs sm:text-sm font-semibold truncate">
                {compareItems.length} trips selected
              </span>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setIsModalOpen(true)}
                className="min-h-[38px] px-4 py-1.5 rounded-full bg-terracotta hover:bg-terracotta-hover text-white text-xs font-semibold transition"
              >
                Compare {compareItems.length} trips
              </button>
              <button
                type="button"
                onClick={clearCompare}
                aria-label="Clear comparison selection"
                className="min-w-[36px] min-h-[36px] rounded-full hover:bg-sand/15 text-sand/80 hover:text-white flex items-center justify-center transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
