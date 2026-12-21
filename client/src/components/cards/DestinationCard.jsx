import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Star, ArrowUpRight } from 'lucide-react';
import { formatINR } from '../../utils/currency';

export default function DestinationCard({ dest }) {
  const activities = Array.isArray(dest.popular_activities)
    ? dest.popular_activities
    : typeof dest.popular_activities === 'string'
    ? JSON.parse(dest.popular_activities)
    : [];

  return (
    <article className="group editorial-card overflow-hidden flex flex-col h-full">
      <div className="relative h-60 overflow-hidden bg-sage">
        <img
          src={dest.image_url}
          alt={dest.name}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-pine/80 via-pine/20 to-transparent" />

        <div className="absolute top-3.5 right-3.5 bg-sand/95 px-2.5 py-1 rounded-full text-xs font-semibold text-ink inline-flex items-center gap-1">
          <Star className="w-3.5 h-3.5 fill-terracotta text-terracotta" />
          {Number(dest.rating || 4.8).toFixed(1)}
        </div>

        <div className="absolute bottom-4 left-4 right-4 text-sand">
          <span className="text-[11px] font-medium tracking-wider uppercase text-sand/80 block mb-0.5">
            {dest.country_state}
          </span>
          <h3 className="font-serif text-2xl font-semibold leading-tight">{dest.name}</h3>
        </div>
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-3">
          <p className="text-sm text-stone-muted line-clamp-2 leading-relaxed">
            {dest.description}
          </p>

          <div className="flex items-center justify-between text-xs text-stone-muted pt-2 border-t border-hairline">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-pine" />
              {dest.best_time}
            </span>
            <span className="font-bold text-pine">{formatINR(dest.estimated_budget)} avg</span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {activities.slice(0, 3).map((act, i) => (
              <span key={i} className="text-[11px] bg-sage text-pine px-2.5 py-1 rounded-full font-medium">
                {act}
              </span>
            ))}
          </div>
        </div>

        <Link
          to={`/destinations/${dest.id}`}
          className="w-full py-2.5 rounded-full bg-pine hover:bg-terracotta text-sand text-xs font-semibold transition-colors inline-flex items-center justify-center gap-1.5"
        >
          Explore {dest.name}
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </article>
  );
}
