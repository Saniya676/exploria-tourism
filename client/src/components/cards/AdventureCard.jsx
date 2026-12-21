import React from 'react';
import { Link } from 'react-router-dom';
import { Clock, ArrowUpRight, MapPin } from 'lucide-react';
import { formatINR } from '../../utils/currency';

export default function AdventureCard({ adv }) {
  const difficultyStyles = {
    Easy: 'bg-sage text-pine',
    Moderate: 'bg-amber-50 text-amber-900',
    Hard: 'bg-terracotta-soft text-terracotta-hover',
    Extreme: 'bg-pine text-sand',
  };

  return (
    <article className="group editorial-card overflow-hidden flex flex-col h-full">
      <div className="relative h-52 overflow-hidden bg-sage">
        <img
          src={adv.image_url}
          alt={adv.name}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-pine/70 via-pine/10 to-transparent" />

        <span className="absolute top-3.5 left-3.5 bg-sand/95 text-pine text-[11px] font-semibold px-3 py-1 rounded-full">
          {adv.category}
        </span>

        <div className="absolute bottom-3.5 left-3.5 text-sand text-xs font-medium inline-flex items-center gap-1.5">
          <MapPin className="w-3.5 h-3.5 text-terracotta" />
          {adv.destination_name}
        </div>
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${difficultyStyles[adv.difficulty] || difficultyStyles.Moderate}`}>
              {adv.difficulty}
            </span>
            <span className="text-stone-muted inline-flex items-center gap-1 font-medium">
              <Clock className="w-3.5 h-3.5 text-pine" />
              {adv.duration}
            </span>
          </div>

          <h3 className="font-serif text-lg font-semibold text-ink group-hover:text-pine transition-colors leading-snug">
            {adv.name}
          </h3>

          <p className="text-sm text-stone-muted line-clamp-2 leading-relaxed">
            {adv.description}
          </p>
        </div>

        <div className="pt-4 border-t border-hairline flex items-end justify-between">
          <div>
            <span className="text-[11px] text-stone-muted block">Activity Fee</span>
            <span className="text-lg font-bold text-pine">{formatINR(adv.price)}</span>
          </div>

          <Link
            to={`/adventures/${adv.id}`}
            className="px-4 py-2 rounded-full bg-pine hover:bg-terracotta text-sand text-xs font-semibold transition-colors inline-flex items-center gap-1"
          >
            Details <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
