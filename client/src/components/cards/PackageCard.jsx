import React from 'react';
import { Link } from 'react-router-dom';
import { Star, Clock, Heart, MapPin, Calendar, ArrowUpRight, Scale, Check } from 'lucide-react';
import { useSaved } from '../../context/SavedContext';
import { useCompare } from '../../context/CompareContext';
import { formatINR } from '../../utils/currency';

export default function PackageCard({ pkg, onSelect, variant = 'standard' }) {
  const { isSaved, toggleFavorite } = useSaved();
  const { isCompared, toggleCompare } = useCompare();
  const saved = isSaved(pkg.id);
  const compared = isCompared(pkg.id);

  const isFeatured = variant === 'featured';

  const difficultyStyles = {
    Easy: 'bg-sage text-pine border-sage-deep',
    Moderate: 'bg-amber-50 text-amber-900 border-amber-200',
    Hard: 'bg-terracotta-soft text-terracotta-hover border-terracotta/25',
    Extreme: 'bg-pine text-sand border-pine-soft',
  };

  const handleCardAction = (e) => {
    if (onSelect) {
      e.preventDefault();
      onSelect(pkg);
    }
  };

  return (
    <article
      className={`group editorial-card overflow-hidden flex flex-col h-full ${
        isFeatured ? 'md:flex-row' : ''
      } ${compared ? 'ring-2 ring-terracotta border-terracotta' : ''}`}
    >
      {/* Image Container */}
      <div
        className={`relative overflow-hidden bg-sage ${
          isFeatured ? 'md:w-[54%] h-64 md:h-auto md:min-h-[340px]' : 'h-56'
        }`}
      >
        <img
          src={pkg.cover_image || 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&q=80&w=1000'}
          alt={pkg.title}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-pine/70 via-pine/10 to-transparent" />

        {/* Top Badges */}
        <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
          <span
            className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border backdrop-blur-sm ${
              difficultyStyles[pkg.difficulty] || difficultyStyles.Moderate
            }`}
          >
            {pkg.difficulty || 'Moderate'}
          </span>

          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              toggleFavorite(pkg.id, pkg);
            }}
            aria-label={saved ? 'Remove from saved trips' : 'Save trip'}
            aria-pressed={saved}
            className="min-w-[40px] min-h-[40px] rounded-full bg-white/95 hover:bg-white flex items-center justify-center text-pine transition shadow-soft"
          >
            <Heart className={`w-4 h-4 ${saved ? 'fill-terracotta text-terracotta' : 'text-pine'}`} />
          </button>
        </div>

        {/* Bottom Location Pill + Compare Toggle */}
        <div className="absolute bottom-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-sand bg-pine/70 backdrop-blur-md px-3 py-1.5 rounded-full border border-sand/15">
            <MapPin className="w-3.5 h-3.5 text-terracotta" />
            <span>{pkg.destination_name || 'India'}</span>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              toggleCompare(pkg);
            }}
            aria-pressed={compared}
            className={`no-print min-h-[32px] px-2.5 py-1 rounded-full text-[11px] font-semibold inline-flex items-center gap-1 border backdrop-blur-md transition ${
              compared
                ? 'bg-terracotta text-white border-terracotta'
                : 'bg-white/90 text-pine border-white/60 hover:bg-white'
            }`}
          >
            {compared ? <Check className="w-3 h-3" /> : <Scale className="w-3 h-3" />}
            {compared ? 'Comparing' : '+ Compare'}
          </button>
        </div>
      </div>

      {/* Content */}
      <div className={`p-5 sm:p-6 flex-1 flex flex-col justify-between gap-4 ${isFeatured ? 'md:p-8' : ''}`}>
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-stone-muted">
            <span className="inline-flex items-center gap-1 font-medium">
              <Clock className="w-3.5 h-3.5 text-pine" />
              {pkg.duration_days}D / {Math.max(1, pkg.duration_days - 1)}N
            </span>
            <span className="inline-flex items-center gap-1 font-semibold text-ink">
              <Star className="w-3.5 h-3.5 fill-terracotta text-terracotta" />
              {Number(pkg.rating || 4.8).toFixed(1)}
              <span className="text-stone-muted font-normal">({pkg.reviews_count || 0})</span>
            </span>
          </div>

          <h3
            className={`font-serif font-semibold text-ink group-hover:text-pine transition-colors leading-snug line-clamp-2 ${
              isFeatured ? 'text-2xl sm:text-[26px]' : 'text-lg sm:text-[19px]'
            }`}
          >
            {pkg.title}
          </h3>

          <p className={`text-sm text-stone-muted leading-relaxed ${isFeatured ? 'line-clamp-3' : 'line-clamp-2'}`}>
            {pkg.description}
          </p>

          {pkg.best_season && (
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-sage text-pine text-[11px] font-medium">
              <Calendar className="w-3 h-3" />
              Best: {pkg.best_season}
            </div>
          )}
        </div>

        {/* Footer Price + Action */}
        <div className="pt-4 border-t border-hairline flex items-end justify-between gap-3">
          <div>
            <span className="text-[11px] font-medium text-stone-muted block">From</span>
            <div className="flex items-baseline gap-1">
              <span className="text-xl font-bold text-pine tracking-tight">{formatINR(pkg.price)}</span>
              <span className="text-xs text-stone-muted">/ person</span>
            </div>
          </div>

          {onSelect ? (
            <button
              type="button"
              onClick={handleCardAction}
              className="min-h-[42px] px-4 py-2 rounded-full bg-pine hover:bg-terracotta text-sand text-xs font-semibold transition-colors inline-flex items-center gap-1.5 shrink-0"
            >
              View Plan
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <Link
              to={`/packages/${pkg.id}`}
              className="min-h-[42px] px-4 py-2 rounded-full bg-pine hover:bg-terracotta text-sand text-xs font-semibold transition-colors inline-flex items-center gap-1.5 shrink-0"
            >
              View Details
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
