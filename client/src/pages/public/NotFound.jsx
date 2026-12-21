import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, Home, ArrowRight } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-16">
      <div className="max-w-lg w-full bg-white border border-hairline rounded-[28px] p-8 sm:p-12 text-center shadow-soft space-y-6">
        <div className="w-16 h-16 rounded-2xl bg-sage text-pine flex items-center justify-center mx-auto">
          <Compass className="w-8 h-8" aria-hidden="true" />
        </div>

        <div className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-terracotta">
            404 — Page Not Found
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-ink">
            Looks like you wandered off the trail
          </h1>
          <p className="text-sm sm:text-base text-stone-muted leading-relaxed">
            The page you&apos;re looking for doesn&apos;t exist or may have moved. Head back home to continue exploring trips, weather, and guides.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Link
            to="/"
            className="w-full sm:w-auto min-h-[48px] px-7 py-3 rounded-full bg-terracotta hover:bg-terracotta-hover text-white text-sm font-semibold transition inline-flex items-center justify-center gap-2 shadow-soft"
          >
            <Home className="w-4 h-4" />
            Go Back Home
          </Link>
          <Link
            to="/packages"
            className="w-full sm:w-auto min-h-[48px] px-6 py-3 rounded-full bg-sand hover:bg-sage text-pine border border-hairline text-sm font-semibold transition inline-flex items-center justify-center gap-1.5"
          >
            Browse Trips
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
