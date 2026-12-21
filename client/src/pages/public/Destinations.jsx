import React, { useState, useEffect } from 'react';
import { Search, Compass, Grid, MapPin } from 'lucide-react';
import { destinationService } from '../../services/api';
import DestinationCard from '../../components/cards/DestinationCard';
import InteractiveMap from '../../components/common/InteractiveMap';
import { formatINR } from '../../utils/currency';

export default function Destinations() {
  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [maxPrice, setMaxPrice] = useState(1000);
  const [viewMode, setViewMode] = useState('grid');

  useEffect(() => {
    fetchDestinations();
  }, [search, maxPrice]);

  async function fetchDestinations() {
    try {
      setLoading(true);
      const res = await destinationService.getAll({ search, maxPrice });
      if (res.success) setDestinations(res.data);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-10">
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-terracotta">
          <Compass className="w-3.5 h-3.5" /> Regional Field Guide
        </span>
        <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-ink">
          Destinations Across India
        </h1>
        <p className="text-sm sm:text-base text-stone-muted leading-relaxed">
          Browse alpine valleys, tranquil backwaters, golden deserts, and coral reefs with live map pins and seasonal guidance.
        </p>
      </div>

      {/* Toolbar */}
      <div className="bg-white border border-hairline rounded-[24px] p-4 sm:p-5 shadow-soft flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-stone-muted absolute left-4 top-3" />
          <input
            type="text"
            placeholder="Search region or activity…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-sand border border-hairline text-xs rounded-full pl-10 pr-4 py-2.5 text-ink focus:outline-none focus:border-pine"
          />
        </div>

        <div className="flex flex-wrap items-center gap-4 justify-between md:justify-end">
          <div className="flex items-center gap-2 text-xs text-stone-muted">
            <span>Max Avg Budget: <strong className="text-pine">{formatINR(maxPrice)}</strong></span>
            <input
              type="range"
              min="250"
              max="1000"
              step="50"
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-28 accent-terracotta"
            />
          </div>

          <div className="flex bg-sage p-1 rounded-full">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 transition ${
                viewMode === 'grid' ? 'bg-pine text-sand' : 'text-pine'
              }`}
            >
              <Grid className="w-3.5 h-3.5" /> Grid
            </button>
            <button
              type="button"
              onClick={() => setViewMode('map')}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 transition ${
                viewMode === 'map' ? 'bg-pine text-sand' : 'text-pine'
              }`}
            >
              <MapPin className="w-3.5 h-3.5" /> Map
            </button>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="h-96 bg-white border border-hairline rounded-[24px] animate-pulse" />
          ))}
        </div>
      ) : destinations.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-[24px] border border-hairline p-8 space-y-3">
          <p className="font-serif text-xl text-ink">No destinations found</p>
          <button onClick={() => { setSearch(''); setMaxPrice(1000); }} className="text-xs text-terracotta font-semibold underline">
            Reset filters
          </button>
        </div>
      ) : viewMode === 'map' ? (
        <div className="rounded-[24px] overflow-hidden border border-hairline bg-white p-3 shadow-soft">
          <InteractiveMap destinations={destinations} height="540px" zoom={5} />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {destinations.map((dest) => (
            <DestinationCard key={dest.id} dest={dest} />
          ))}
        </div>
      )}
    </div>
  );
}
