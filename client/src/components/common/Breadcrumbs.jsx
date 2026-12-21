import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, ArrowLeft } from 'lucide-react';

export default function Breadcrumbs({ items = [], backTo, backLabel = 'Back', dark = false }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <nav aria-label="Breadcrumb" className="min-w-0">
        <ol
          className={`flex flex-wrap items-center gap-1.5 text-xs ${
            dark ? 'text-sand/75' : 'text-stone-muted'
          }`}
        >
          {items.map((item, idx) => {
            const isLast = idx === items.length - 1;
            return (
              <li key={`${item.label}-${idx}`} className="inline-flex items-center gap-1.5 min-w-0">
                {idx > 0 && (
                  <ChevronRight
                    className={`w-3.5 h-3.5 shrink-0 ${dark ? 'text-sand/45' : 'text-stone-muted/60'}`}
                    aria-hidden="true"
                  />
                )}
                {item.to && !isLast ? (
                  <Link
                    to={item.to}
                    className={`min-h-[24px] inline-flex items-center hover:underline transition truncate ${
                      dark ? 'hover:text-white' : 'hover:text-pine'
                    }`}
                  >
                    {item.label}
                  </Link>
                ) : (
                  <span
                    aria-current={isLast ? 'page' : undefined}
                    className={`font-semibold truncate max-w-[200px] sm:max-w-[320px] ${
                      dark ? 'text-sand' : 'text-ink'
                    }`}
                  >
                    {item.label}
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      </nav>

      {backTo && (
        <Link
          to={backTo}
          className={`min-h-[36px] px-3.5 py-1.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 transition shrink-0 ${
            dark
              ? 'bg-sand/15 hover:bg-sand/25 text-sand border border-sand/20'
              : 'bg-white hover:bg-sage text-pine border border-hairline'
          }`}
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          {backLabel}
        </Link>
      )}
    </div>
  );
}
