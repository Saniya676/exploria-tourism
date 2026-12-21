import React, { useState, useEffect } from 'react';
import { Check, RotateCcw, Backpack } from 'lucide-react';

function getStorageKey(destination) {
  const slug = String(destination || 'general').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-');
  return `exploria_packing_${slug}`;
}

function readChecked(key) {
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function PackingChecklist({ destination = 'general', items = [], title = 'Packing Checklist' }) {
  const storageKey = getStorageKey(destination);
  const [checkedItems, setCheckedItems] = useState(() => readChecked(storageKey));

  // Sync checked state whenever destination changes
  useEffect(() => {
    setCheckedItems(readChecked(storageKey));
  }, [storageKey]);

  const normalizedItems = items.filter((item) => typeof item === 'string' && item.trim().length > 0);
  const packedCount = normalizedItems.filter((item) => checkedItems.includes(item)).length;
  const totalCount = normalizedItems.length;
  const progressPct = totalCount > 0 ? Math.round((packedCount / totalCount) * 100) : 0;

  function toggleItem(item) {
    setCheckedItems((prev) => {
      const next = prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item];
      try {
        localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }

  function handleReset() {
    setCheckedItems([]);
    try {
      localStorage.removeItem(storageKey);
    } catch {
      // ignore storage errors
    }
  }

  if (totalCount === 0) return null;

  return (
    <div className="bg-sage/65 border border-sage-deep rounded-[24px] p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Backpack className="w-4 h-4 text-pine shrink-0" aria-hidden="true" />
          <h3 className="font-serif text-lg font-semibold text-pine truncate">{title}</h3>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <span className="text-xs font-semibold text-pine">
            {packedCount} of {totalCount} packed
          </span>
          {packedCount > 0 && (
            <button
              type="button"
              onClick={handleReset}
              className="no-print min-h-[28px] px-2.5 py-1 rounded-full bg-white/85 hover:bg-white border border-hairline text-[11px] font-semibold text-stone-muted hover:text-pine inline-flex items-center gap-1 transition"
            >
              <RotateCcw className="w-3 h-3" aria-hidden="true" />
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Subtle Progress Bar */}
      <div className="w-full h-1.5 rounded-full bg-white/80 overflow-hidden" aria-hidden="true">
        <div
          className="h-full bg-pine rounded-full transition-all duration-300"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Clickable Checklist */}
      <ul className="space-y-2">
        {normalizedItems.map((item) => {
          const checked = checkedItems.includes(item);
          return (
            <li key={item}>
              <button
                type="button"
                role="checkbox"
                aria-checked={checked}
                onClick={() => toggleItem(item)}
                className={`w-full text-left min-h-[44px] flex items-start gap-3 rounded-xl p-3 border transition ${
                  checked
                    ? 'bg-white/60 border-sage-deep text-stone-muted'
                    : 'bg-white border-hairline text-ink hover:border-pine/40'
                }`}
              >
                <span
                  className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition ${
                    checked ? 'bg-pine border-pine text-sand' : 'bg-sand border-hairline'
                  }`}
                >
                  {checked && <Check className="w-3.5 h-3.5" strokeWidth={2.5} aria-hidden="true" />}
                </span>
                <span className={`text-xs sm:text-sm leading-relaxed ${checked ? 'line-through' : ''}`}>
                  {item}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
