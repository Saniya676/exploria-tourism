import React from 'react';
import { Star, MapPin, Languages, Award, Sparkles, ArrowUpRight } from 'lucide-react';
import { formatINRHourly } from '../../utils/currency';

export default function GuideCard({ guide, onConnect, highlightActivity }) {
  const languages = Array.isArray(guide.languages)
    ? guide.languages
    : typeof guide.languages === 'string'
    ? JSON.parse(guide.languages)
    : [];

  const specializations = Array.isArray(guide.specializations)
    ? guide.specializations
    : typeof guide.specializations === 'string'
    ? JSON.parse(guide.specializations)
    : [];

  // Build transparent match-reason tags if API didn't supply them
  const fallbackReasons = [];
  if (highlightActivity) {
    const matched = specializations.find((s) =>
      s.toLowerCase().includes(highlightActivity.toLowerCase()) ||
      highlightActivity.toLowerCase().includes(s.toLowerCase())
    );
    if (matched) fallbackReasons.push(`Matches ${matched}`);
  }
  if (Number(guide.rating || 4.8) >= 4.8) fallbackReasons.push('Top-rated local host');
  if ((guide.experience_years || 0) >= 6) fallbackReasons.push(`${guide.experience_years}+ yrs field experience`);

  const matchReasons = guide.matchReasons?.length ? guide.matchReasons : fallbackReasons.slice(0, 2);

  return (
    <article className="editorial-card p-5 sm:p-6 flex flex-col justify-between h-full gap-4">
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-start gap-4">
          <div className="relative shrink-0">
            <img
              src={guide.avatar || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200'}
              alt={guide.name}
              loading="lazy"
              className="w-16 h-16 rounded-2xl object-cover border border-hairline"
            />
            <span
              className="absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full bg-pine border-2 border-white"
              title="Verified available"
            />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-serif text-lg font-semibold text-ink truncate">{guide.name}</h3>
              {guide.matchScore !== undefined && (
                <span className="shrink-0 text-[11px] font-bold bg-terracotta text-white px-2.5 py-0.5 rounded-full">
                  {guide.matchScore}% Match
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5 text-xs text-stone-muted mt-0.5">
              <MapPin className="w-3.5 h-3.5 text-pine shrink-0" />
              <span className="truncate">{guide.location}</span>
            </div>

            <div className="flex items-center gap-2 mt-2">
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-ink">
                <Star className="w-3.5 h-3.5 fill-terracotta text-terracotta" />
                {Number(guide.rating || 4.8).toFixed(2)}
                <span className="text-stone-muted font-normal">({guide.reviews_count || 12})</span>
              </span>
              <span className="text-hairline">•</span>
              <span className="inline-flex items-center gap-1 text-xs text-stone-muted">
                <Award className="w-3.5 h-3.5 text-pine" />
                {guide.experience_years || 5} yrs
              </span>
            </div>
          </div>
        </div>

        {/* Languages */}
        <div className="flex items-center gap-2 text-xs text-stone-muted">
          <Languages className="w-4 h-4 text-pine shrink-0" />
          <span className="truncate">{languages.join(', ')}</span>
        </div>

        {/* Specialties */}
        <div className="flex flex-wrap gap-1.5">
          {specializations.map((spec, i) => {
            const isHighlighted =
              highlightActivity &&
              (spec.toLowerCase().includes(highlightActivity.toLowerCase()) ||
                highlightActivity.toLowerCase().includes(spec.toLowerCase()));
            return (
              <span
                key={i}
                className={`text-[11px] font-medium px-2.5 py-1 rounded-full ${
                  isHighlighted ? 'bg-pine text-sand' : 'bg-sage text-pine'
                }`}
              >
                {spec}
              </span>
            );
          })}
        </div>

        {/* Match Reason Tags */}
        {matchReasons.length > 0 && (
          <div className="pt-3 border-t border-hairline flex flex-wrap gap-1.5">
            {matchReasons.map((reason, idx) => (
              <span
                key={idx}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-terracotta-hover bg-terracotta-soft px-2.5 py-1 rounded-full"
              >
                <Sparkles className="w-3 h-3" />
                {reason}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="pt-4 border-t border-hairline flex items-center justify-between gap-3">
        <div>
          <span className="text-[11px] text-stone-muted block">Guide Rate</span>
          <span className="text-base font-bold text-pine">{formatINRHourly(guide.hourly_rate)}</span>
          <span className="text-xs text-stone-muted"> / hr</span>
        </div>

        {onConnect && (
          <button
            type="button"
            onClick={() => onConnect(guide)}
            className="px-4 py-2 rounded-full bg-pine hover:bg-terracotta text-sand text-xs font-semibold transition-colors inline-flex items-center gap-1.5"
          >
            Request Guide
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </article>
  );
}
