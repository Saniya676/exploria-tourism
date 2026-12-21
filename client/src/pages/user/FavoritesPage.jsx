import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, ArrowRight, Trash2, Clock, Star, MapPin } from 'lucide-react';
import { useSaved } from '../../context/SavedContext';
import { useAuth } from '../../context/AuthContext';
import Breadcrumbs from '../../components/common/Breadcrumbs';
import { formatINR } from '../../utils/currency';

export default function FavoritesPage() {
  const { savedPackages, toggleFavorite, loading } = useSaved();
  const { user } = useAuth();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      <Breadcrumbs
        backTo="/packages"
        backLabel="Browse Trips"
        items={[
          { label: 'Home', to: '/' },
          { label: 'Saved Trips' },
        ]}
      />

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2">
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-ink flex items-center gap-3">
            <Heart className="w-8 h-8 fill-terracotta text-terracotta" aria-hidden="true" />
            Saved Trips
          </h1>
          <p className="text-sm text-stone-muted">
            {user
              ? 'Synced to your Exploria account.'
              : 'Saved on this device — sign in anytime to keep them across devices.'}
          </p>
        </div>

        {savedPackages.length > 0 && (
          <span className="text-xs font-semibold bg-sage text-pine px-3.5 py-1.5 rounded-full w-fit">
            {savedPackages.length} {savedPackages.length === 1 ? 'trip' : 'trips'} saved
          </span>
        )}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-80 bg-white border border-hairline rounded-[24px] animate-pulse" />
          ))}
        </div>
      ) : savedPackages.length === 0 ? (
        <div className="bg-white p-10 sm:p-14 rounded-[24px] text-center border border-hairline shadow-soft space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-sage text-pine flex items-center justify-center mx-auto">
            <Heart className="w-6 h-6" aria-hidden="true" />
          </div>
          <p className="font-serif text-2xl font-semibold text-ink">No saved trips yet</p>
          <p className="text-sm text-stone-muted max-w-md mx-auto">
            Tap the heart icon on any trip card or detail page to save it here for quick comparison later.
          </p>
          <Link
            to="/packages"
            className="min-h-[46px] inline-flex items-center gap-2 px-7 py-3 rounded-full bg-terracotta hover:bg-terracotta-hover text-white text-sm font-semibold transition"
          >
            Browse Trips
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {savedPackages.map((pkg) => (
            <article key={pkg.id} className="editorial-card overflow-hidden flex flex-col justify-between h-full">
              <div>
                <div className="relative h-52 bg-sage">
                  <img
                    src={pkg.cover_image}
                    alt={pkg.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-pine/70 via-transparent to-transparent" />
                  <div className="absolute bottom-3 left-3 inline-flex items-center gap-1 text-xs font-medium text-sand bg-pine/65 backdrop-blur-md px-2.5 py-1 rounded-full">
                    <MapPin className="w-3 h-3 text-terracotta" />
                    {pkg.destination_name || 'India'}
                  </div>
                </div>

                <div className="p-5 space-y-2.5">
                  <div className="flex items-center justify-between text-xs text-stone-muted">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-pine" />
                      {pkg.duration_days} Days
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold text-ink">
                      <Star className="w-3.5 h-3.5 fill-terracotta text-terracotta" />
                      {Number(pkg.rating || 4.8).toFixed(1)}
                    </span>
                  </div>
                  <h2 className="font-serif text-lg font-semibold text-ink leading-snug line-clamp-2">
                    {pkg.title}
                  </h2>
                  <p className="text-lg font-bold text-pine">{formatINR(pkg.price)} <span className="text-xs font-normal text-stone-muted">/ person</span></p>
                </div>
              </div>

              <div className="p-5 pt-0 flex items-center gap-2.5">
                <Link
                  to={`/packages/${pkg.id}`}
                  className="flex-1 min-h-[42px] rounded-full bg-pine hover:bg-terracotta text-sand text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition"
                >
                  View Details
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <button
                  type="button"
                  onClick={() => toggleFavorite(pkg.id, pkg)}
                  className="min-h-[42px] px-4 rounded-full border border-hairline hover:border-rose-200 hover:bg-rose-50 text-stone-muted hover:text-rose-700 text-xs font-semibold inline-flex items-center gap-1.5 transition"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Remove
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
