import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, X } from 'lucide-react';
import { useUI } from '../../context/UIContext';

export default function ConfirmDialog({
  open,
  title = 'Are you sure?',
  message = 'Please confirm you want to continue.',
  cancelLabel = 'Keep It',
  confirmLabel = 'Yes, Confirm',
  loading = false,
  onCancel,
  onConfirm,
}) {
  const { registerOverlay } = useUI();
  const cancelBtnRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const release = registerOverlay();
    const prevActive = document.activeElement;
    document.body.style.overflow = 'hidden';

    // Focus the safe "Keep It" button by default
    const focusTimer = setTimeout(() => cancelBtnRef.current?.focus(), 30);

    function onKeyDown(e) {
      if (e.key === 'Escape' && !loading) {
        onCancel?.();
      }
    }
    window.addEventListener('keydown', onKeyDown);

    return () => {
      clearTimeout(focusTimer);
      release();
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
      if (prevActive && typeof prevActive.focus === 'function') prevActive.focus();
    };
  }, [open, loading, onCancel, registerOverlay]);

  return (
    <AnimatePresence>
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-dialog-title"
          className="no-print fixed inset-0 z-[70] flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => !loading && onCancel?.()}
            className="absolute inset-0 bg-pine/55 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.18 }}
            className="relative w-full max-w-md bg-sand border border-hairline rounded-[24px] p-6 shadow-elevated space-y-5"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="w-11 h-11 rounded-2xl bg-terracotta-soft text-terracotta flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" aria-hidden="true" />
              </div>
              <button
                type="button"
                disabled={loading}
                onClick={onCancel}
                aria-label="Close confirmation dialog"
                className="min-w-[38px] min-h-[38px] rounded-full hover:bg-sage text-stone-muted hover:text-pine flex items-center justify-center transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-1.5">
              <h2 id="confirm-dialog-title" className="font-serif text-2xl font-semibold text-ink">
                {title}
              </h2>
              <p className="text-sm text-stone-muted leading-relaxed">{message}</p>
            </div>

            <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5 pt-2">
              <button
                ref={cancelBtnRef}
                type="button"
                disabled={loading}
                onClick={onCancel}
                className="min-h-[44px] px-5 rounded-full bg-white hover:bg-sage border border-hairline text-pine text-xs font-semibold transition"
              >
                {cancelLabel}
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={onConfirm}
                className="min-h-[44px] px-5 rounded-full bg-terracotta hover:bg-terracotta-hover disabled:opacity-60 text-white text-xs font-semibold transition"
              >
                {loading ? 'Working…' : confirmLabel}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
