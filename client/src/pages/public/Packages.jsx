import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Compass, AlertCircle, Clock, X } from 'lucide-react';
import { packageService, destinationService } from '../../services/api';
import PackageCard from '../../components/cards/PackageCard';
import PackageDetailDrawer from '../../components/drawers/PackageDetailDrawer';
import Breadcrumbs from '../../components/common/Breadcrumbs';
import { getRecentSearches, addRecentSearch, removeRecentSearch } from '../../utils/recentSearches';

export default function Packages() {
  const [searchParams] = useSearchParams();
  const initialSearch = searchParams.get('search') || '';

  const [packages, setPackages] = useState([]);
  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedPkg, setSelectedPkg] = useState(null);

  const [search, setSearch] = useState(initialSearch);
  const [recentSearches, setRecentSearches] = useState(() => getRecentSearches());
  const [destinationId, setDestinationId] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [sortBy, setSortBy] = useState('');

  useEffect(() => {
    fetchData();
  }, [search, destinationId, difficulty, sortBy]);

  async function fetchData() {
    try {
      setLoading(true);
      setError('');
      const [pRes, dRes] = await Promise.all([
        packageService.getAll({ search, destinationId, difficulty, sortBy }),
        destinationService.getAll(),
      ]);
      if (pRes.success) setPackages(pRes.data);
      if (dRes.success) setDestinations(dRes.data);
    } catch (err) {
      setError(err.message || 'We couldn’t load trips right now.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8 sm:space-y-10">
      <Breadcrumbs
        backTo="/"
        backLabel="Back Home"
        items={[
          { label: 'Home', to: '/' },
          { label: 'Packages' },
        ]}
      />

      <div className="text-center max-w-2xl mx-auto space-y-3">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-terracotta">
          <Compass className="w-3.5 h-3.5" /> Curated Expeditions
        </span>
        <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-ink">
          Handcrafted Packages
        </h1>
        <p className="text-sm sm:text-base text-stone-muted leading-relaxed">
          Transparent ₹ pricing, verified local guides, and live weather suitability on every itinerary.
        </p>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white border border-hairline rounded-[24px] p-5 shadow-soft space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-stone-muted absolute left-4 top-3" />
            <input
              type="text"
              placeholder="Search itinerary…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && search.trim()) {
                  setRecentSearches(addRecentSearch(search.trim()));
                }
              }}
              onBlur={() => {
                if (search.trim()) {
                  setRecentSearches(addRecentSearch(search.trim()));
                }
              }}
              className="w-full min-h-[42px] bg-sand border border-hairline text-xs rounded-full pl-10 pr-4 py-2.5 text-ink focus:outline-none focus:border-pine"
            />
          </div>

          <select
            value={destinationId}
            onChange={(e) => setDestinationId(e.target.value)}
            className="min-h-[42px] bg-sand border border-hairline text-xs rounded-full px-4 py-2.5 text-ink font-medium focus:outline-none focus:border-pine"
          >
            <option value="">All Destinations</option>
            {destinations.map((d) => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </select>

          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
            className="min-h-[42px] bg-sand border border-hairline text-xs rounded-full px-4 py-2.5 text-ink font-medium focus:outline-none focus:border-pine"
          >
            <option value="">All Difficulties</option>
            <option value="Easy">Easy</option>
            <option value="Moderate">Moderate</option>
            <option value="Hard">Hard</option>
            <option value="Extreme">Extreme</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="min-h-[42px] bg-sand border border-hairline text-xs rounded-full px-4 py-2.5 text-ink font-medium focus:outline-none focus:border-pine"
          >
            <option value="">Sort: Featured</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="rating">Top Rated</option>
          </select>
        </div>

        {/* Recent Search Chips */}
        {recentSearches.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="text-[11px] font-medium text-stone-muted inline-flex items-center gap-1">
              <Clock className="w-3 h-3" /> Recent:
            </span>
            {recentSearches.map((term) => (
              <span
                key={term}
                className="inline-flex items-center gap-1 bg-sage text-pine rounded-full pl-3 pr-1.5 py-1 text-xs"
              >
                <button
                  type="button"
                  onClick={() => setSearch(term)}
                  className="hover:underline font-medium"
                >
                  {term}
                </button>
                <button
                  type="button"
                  aria-label={`Remove recent search ${term}`}
                  onClick={() => setRecentSearches(removeRecentSearch(term))}
                  className="w-5 h-5 rounded-full hover:bg-sage-deep flex items-center justify-center"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="h-96 bg-white border border-hairline rounded-[24px] animate-pulse" />
          ))}
        </div>
      ) : error ? (
        <div className="text-center py-14 bg-white rounded-[24px] border border-hairline p-8 space-y-4">
          <AlertCircle className="w-8 h-8 text-terracotta mx-auto" />
          <p className="font-serif text-xl text-ink">{error}</p>
          <button
            type="button"
            onClick={fetchData}
            className="min-h-[44px] px-6 py-2.5 rounded-full bg-pine hover:bg-terracotta text-sand text-xs font-semibold transition"
          >
            Try Again
          </button>
        </div>
      ) : packages.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-[24px] border border-hairline p-8 space-y-3">
          <p className="font-serif text-xl text-ink">No packages match these filters</p>
          <button
            onClick={() => { setSearch(''); setDestinationId(''); setDifficulty(''); setSortBy(''); }}
            className="text-xs text-terracotta font-semibold underline"
          >
            Clear all filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {packages.map((pkg) => (
            <PackageCard key={pkg.id} pkg={pkg} onSelect={setSelectedPkg} />
          ))}
        </div>
      )}

      <PackageDetailDrawer pkgSummary={selectedPkg} onClose={() => setSelectedPkg(null)} />
    </div>
  );
}
