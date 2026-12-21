import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Star, Calendar, Clock, Trash2, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useCompare } from '../../context/CompareContext';
import { useUI } from '../../context/UIContext';
import { formatINR } from '../../utils/currency';

export default function CompareModal() {
  const { compareItems, isModalOpen, setIsModalOpen, removeFromCompare, clearCompare } = useCompare();
  const { registerOverlay } = useUI();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isModalOpen) return;
    const release = registerOverlay();
    const prevActive = document.activeElement;
    document.body.style.overflow = 'hidden';

    function onKeyDown(e) {
      if (e.key === 'Escape') setIsModalOpen(false);
    }
    window.addEventListener('keydown', onKeyDown);

    return () => {
      release();
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
      if (prevActive && typeof prevActive.focus === 'function') prevActive.focus();
    };
  }, [isModalOpen, setIsModalOpen, registerOverlay]);

  // Close automatically if fewer than 1 item left
  useEffect(() => {
    if (isModalOpen && compareItems.length === 0) {
      setIsModalOpen(false);
    }
  }, [compareItems.length, isModalOpen, setIsModalOpen]);

  return (
    <AnimatePresence>
      {isModalOpen && compareItems.length > 0 && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Compare selected trips"
          className="no-print fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsModalOpen(false)}
            className="absolute inset-0 bg-pine/60 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.22 }}
            className="relative w-full max-w-5xl max-h-[88vh] bg-sand border border-hairline rounded-[24px] shadow-elevated flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="bg-white border-b border-hairline px-5 sm:px-7 py-4 flex items-center justify-between gap-3 shrink-0">
              <div>
                <h2 className="font-serif text-xl sm:text-2xl font-semibold text-ink">
                  Compare Trips Side by Side
                </h2>
                <p className="text-xs text-stone-muted">
                  Comparing {compareItems.length} of up to 3 selected packages
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={clearCompare}
                  className="hidden sm:inline-flex min-h-[38px] items-center px-3.5 rounded-full border border-hairline text-xs font-semibold text-stone-muted hover:text-pine hover:bg-sage transition"
                >
                  Clear All
                </button>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  aria-label="Close comparison dialog"
                  className="min-w-[40px] min-h-[40px] rounded-full bg-sand hover:bg-sage text-pine flex items-center justify-center transition"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Scrollable Side-by-Side Columns */}
            <div className="overflow-auto p-5 sm:p-7 flex-1">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5 min-w-0">
                {compareItems.map((pkg) => {
                  const highlights = Array.isArray(pkg.included_services)
                    ? pkg.included_services
                    : typeof pkg.included_services === 'string'
                    ? (() => { try { return JSON.parse(pkg.included_services); } catch { return []; } })()
                    : [];

                  return (
                    <div
                      key={pkg.id}
                      className="bg-white border border-hairline rounded-[20px] overflow-hidden flex flex-col justify-between"
                    >
                      <div>
                        <div className="relative h-44 bg-sage">
                          <img
                            src={pkg.cover_image}
                            alt={pkg.title}
                            className="w-full h-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() => removeFromCompare(pkg.id)}
                            aria-label={`Remove ${pkg.title} from comparison`}
                            className="absolute top-3 right-3 min-w-[36px] min-h-[36px] rounded-full bg-white/95 hover:bg-rose-600 text-ink hover:text-white flex items-center justify-center shadow-soft transition"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="p-5 space-y-4">
                          <div className="space-y-1">
                            <span className="inline-block text-[11px] font-semibold bg-sage text-pine px-2.5 py-0.5 rounded-full">
                              {pkg.difficulty || 'Moderate'} • {pkg.destination_name}
                            </span>
                            <h3 className="font-serif text-lg font-semibold text-ink leading-snug">
                              {pkg.title}
                            </h3>
                          </div>

                          <div className="divide-y divide-hairline text-xs">
                            <div className="py-2.5 flex items-center justify-between gap-2">
                              <span className="text-stone-muted">Price per person</span>
                              <span className="text-base font-bold text-pine">{formatINR(pkg.price)}</span>
                            </div>
                            <div className="py-2.5 flex items-center justify-between gap-2">
                              <span className="text-stone-muted inline-flex items-center gap-1">
                                <Clock className="w-3.5 h-3.5 text-pine" /> Duration
                              </span>
                              <span className="font-semibold text-ink">{pkg.duration_days} Days</span>
                            </div>
                            <div className="py-2.5 flex items-center justify-between gap-2">
                              <span className="text-stone-muted inline-flex items-center gap-1">
                                <Calendar className="w-3.5 h-3.5 text-pine" /> Best Season
                              </span>
                              <span className="font-semibold text-ink text-right">{pkg.best_season || 'Year-round'}</span>
                            </div>
                            <div className="py-2.5 flex items-center justify-between gap-2">
                              <span className="text-stone-muted inline-flex items-center gap-1">
                                <Star className="w-3.5 h-3.5 text-terracotta fill-terracotta" /> Rating
                              </span>
                              <span className="font-semibold text-ink">{Number(pkg.rating || 4.8).toFixed(1)} / 5</span>
                            </div>
                          </div>

                          {highlights.length > 0 && (
                            <div className="space-y-1.5 pt-1">
                              <span className="text-[11px] font-bold uppercase tracking-wider text-stone-muted block">
                                Highlights
                              </span>
                              <ul className="space-y-1 text-xs text-ink/85">
                                {highlights.slice(0, 3).map((item, i) => (
                                  <li key={i} className="flex items-start gap-1.5">
                                    <CheckCircle2 className="w-3.5 h-3.5 text-pine shrink-0 mt-0.5" />
                                    <span className="leading-snug">{item}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="p-5 pt-0 space-y-2">
                        <button
                          type="button"
                          onClick={() => {
                            setIsModalOpen(false);
                            navigate(`/packages/${pkg.id}`);
                          }}
                          className="w-full min-h-[44px] rounded-full bg-terracotta hover:bg-terracotta-hover text-white text-xs font-semibold transition inline-flex items-center justify-center gap-1.5"
                        >
                          Book This Trip
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeFromCompare(pkg.id)}
                          className="w-full min-h-[38px] rounded-full border border-hairline text-xs font-semibold text-stone-muted hover:text-rose-700 hover:border-rose-200 transition"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
