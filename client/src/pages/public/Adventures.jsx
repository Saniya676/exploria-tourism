import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Flame } from 'lucide-react';
import { adventureService } from '../../services/api';
import AdventureCard from '../../components/cards/AdventureCard';

const CATEGORIES = ['Trekking', 'Scuba Diving', 'Rafting', 'Paragliding', 'Bungee Jumping', 'Camping'];

export default function Adventures() {
  const [searchParams] = useSearchParams();
  const initialCategory = searchParams.get('category') || '';

  const [adventures, setAdventures] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState(initialCategory);

  useEffect(() => {
    fetchAdventures();
  }, [search, category]);

  async function fetchAdventures() {
    try {
      setLoading(true);
      const res = await adventureService.getAll({ search, category });
      if (res.success) setAdventures(res.data);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-10">
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-terracotta">
          <Flame className="w-3.5 h-3.5" /> Outdoor Experiences
        </span>
        <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-ink">
          Adventures & Expeditions
        </h1>
        <p className="text-sm sm:text-base text-stone-muted leading-relaxed">
          From Himalayan crossover treks and Solang paragliding to Grande Island scuba and Grade IV Ganges rapids.
        </p>
      </div>

      <div className="bg-white border border-hairline rounded-[24px] p-4 sm:p-5 shadow-soft flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-stone-muted absolute left-4 top-3" />
          <input
            type="text"
            placeholder="Search adventures…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-sand border border-hairline text-xs rounded-full pl-10 pr-4 py-2.5 text-ink focus:outline-none focus:border-pine"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setCategory('')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
              !category ? 'bg-pine text-sand' : 'bg-sage text-pine hover:bg-sage-deep'
            }`}
          >
            All
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
                category === cat ? 'bg-pine text-sand' : 'bg-sage text-pine hover:bg-sage-deep'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-80 bg-white border border-hairline rounded-[24px] animate-pulse" />
          ))}
        </div>
      ) : adventures.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-[24px] border border-hairline p-8 space-y-2">
          <p className="font-serif text-xl text-ink">No adventures found</p>
          <button onClick={() => { setSearch(''); setCategory(''); }} className="text-xs text-terracotta font-semibold underline">
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {adventures.map((adv) => (
            <AdventureCard key={adv.id} adv={adv} />
          ))}
        </div>
      )}
    </div>
  );
}
