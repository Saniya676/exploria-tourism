import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Search,
  Calendar,
  Compass,
  MapPin,
  ArrowUpRight,
  CheckCircle2,
  Send,
  Sparkles,
  Sun,
  Wind,
  Droplets,
  Info,
  AlertCircle,
  X,
  Clock,
} from 'lucide-react';
import {
  destinationService,
  packageService,
  adventureService,
  guideService,
  weatherService,
  inquiryService,
} from '../../services/api';
import PackageCard from '../../components/cards/PackageCard';
import DestinationCard from '../../components/cards/DestinationCard';
import GuideCard from '../../components/cards/GuideCard';
import WeatherCard from '../../components/cards/WeatherCard';
import WeatherIcon from '../../components/common/WeatherIcon';
import InteractiveMap from '../../components/common/InteractiveMap';
import PackageDetailDrawer from '../../components/drawers/PackageDetailDrawer';
import { formatINR } from '../../utils/currency';
import { getRecentSearches, addRecentSearch, removeRecentSearch } from '../../utils/recentSearches';

const WEATHER_CHIPS = ['Kerala', 'Goa', 'Mumbai', 'Delhi', 'Hyderabad', 'Manali'];
const ACTIVITY_OPTIONS = ['All', 'Trekking', 'Scuba Diving', 'Rafting', 'Paragliding', 'Bungee Jumping', 'Coastal Escapes'];

export default function Home() {
  const curatedRef = useRef(null);
  const mapRef = useRef(null);

  const [destinations, setDestinations] = useState([]);
  const [allDestinations, setAllDestinations] = useState([]);
  const [focusedMapCity, setFocusedMapCity] = useState('');
  const [recentSearches, setRecentSearches] = useState(() => getRecentSearches());
  const [packages, setPackages] = useState([]);
  const [adventures, setAdventures] = useState([]);
  const [guides, setGuides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  // Hero search & filter state (filters packages/adventures live)
  const [heroDestination, setHeroDestination] = useState('');
  const [heroDate, setHeroDate] = useState('');
  const [heroActivity, setHeroActivity] = useState('All');
  const [activeFilterChip, setActiveFilterChip] = useState('All');

  // Slide-over package detail drawer
  const [selectedPkg, setSelectedPkg] = useState(null);

  // Weather planner state
  const [weatherCity, setWeatherCity] = useState('Manali');
  const [weatherDate, setWeatherDate] = useState('');
  const [weatherData, setWeatherData] = useState(null);
  const [weatherLoading, setWeatherLoading] = useState(true);
  const [weatherError, setWeatherError] = useState('');

  // Two-column Guide Matching & Inquiry state
  const [inquiryForm, setInquiryForm] = useState({
    name: '',
    email: '',
    phone: '',
    destination: 'Manali',
    activity: 'Trekking',
    travelDates: '',
    message: '',
  });
  const [inquirySubmitting, setInquirySubmitting] = useState(false);
  const [inquiryError, setInquiryError] = useState('');
  const [inquiryReceipt, setInquiryReceipt] = useState(null);

  useEffect(() => {
    loadInitialData();
  }, []);

  useEffect(() => {
    loadWeather(weatherCity, weatherDate);
  }, [weatherCity, weatherDate]);

  async function loadInitialData() {
    try {
      setLoading(true);
      setErrorMsg('');
      const [dRes, pRes, aRes, gRes] = await Promise.all([
        destinationService.getAll(),
        packageService.getAll(),
        adventureService.getAll(),
        guideService.getAll(),
      ]);
      if (dRes.success) {
        setAllDestinations(dRes.data);
        setDestinations(dRes.data.filter((d) => d.featured).slice(0, 4));
      }
      if (pRes.success) setPackages(pRes.data);
      if (aRes.success) setAdventures(aRes.data);
      if (gRes.success) setGuides(gRes.data);
    } catch (err) {
      setErrorMsg(err.message || 'Unable to load journeys right now.');
    } finally {
      setLoading(false);
    }
  }

  async function loadWeather(targetCity, targetDate = '') {
    try {
      setWeatherLoading(true);
      setWeatherError('');
      const res = await weatherService.getWeather(targetCity, targetDate);
      if (res.success) {
        if (res.data?.notFound) {
          setWeatherError(res.data.message);
          setWeatherData(null);
        } else {
          setWeatherData(res.data);
        }
      }
    } catch (err) {
      setWeatherError(err.message || 'Weather service temporarily unavailable.');
    } finally {
      setWeatherLoading(false);
    }
  }

  function handleHeroSearch(e) {
    e.preventDefault();
    setActiveFilterChip(heroActivity);
    if (heroDate) setWeatherDate(heroDate);
    if (heroDestination.trim()) {
      const term = heroDestination.trim();
      setWeatherCity(term);
      setFocusedMapCity(term);
      setRecentSearches(addRecentSearch(term));
    }
    curatedRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function handleChipFocusCity(city) {
    setWeatherCity(city);
    setFocusedMapCity(city);
  }

  function handleFocusMapClick(city) {
    setFocusedMapCity(city);
    mapRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  const filteredPackages = useMemo(() => {
    const query = heroDestination.trim().toLowerCase();
    const chip = activeFilterChip.toLowerCase();

    return packages.filter((pkg) => {
      const hay = `${pkg.title} ${pkg.destination_name || ''} ${pkg.adventure_name || ''} ${pkg.description || ''}`.toLowerCase();
      const matchesDest = !query || hay.includes(query);

      let matchesActivity = true;
      if (chip !== 'all') {
        if (chip === 'coastal escapes') {
          matchesActivity = hay.includes('goa') || hay.includes('scuba') || hay.includes('kerala') || hay.includes('backwater') || hay.includes('beach');
        } else {
          matchesActivity = hay.includes(chip) || hay.includes(chip.split(' ')[0]);
        }
      }

      return matchesDest && matchesActivity;
    });
  }, [packages, heroDestination, activeFilterChip]);

  // Rank visible guides dynamically based on selected inquiry activity & destination
  const rankedGuides = useMemo(() => {
    const dest = inquiryForm.destination.toLowerCase().trim();
    const act = inquiryForm.activity.toLowerCase().trim();

    return [...guides]
      .map((g) => {
        let score = 0;
        const specs = Array.isArray(g.specializations) ? g.specializations : [];
        const loc = (g.location || '').toLowerCase();
        const reasons = [];

        if (dest && loc.includes(dest)) {
          score += 45;
          reasons.push(`Local to ${g.location.split(',')[0]}`);
        }
        const matchedSpec = specs.find(
          (s) => s.toLowerCase().includes(act) || act.includes(s.toLowerCase())
        );
        if (matchedSpec) {
          score += 35;
          reasons.push(`Specializes in ${matchedSpec}`);
        }
        if (Number(g.rating || 4.8) >= 4.85) {
          score += 15;
          reasons.push(`Top rated ${Number(g.rating).toFixed(2)}★`);
        }
        return {
          ...g,
          matchScore: Math.min(99, Math.max(62, score || 68)),
          matchReasons: reasons.slice(0, 2),
        };
      })
      .sort((a, b) => b.matchScore - a.matchScore);
  }, [guides, inquiryForm.destination, inquiryForm.activity]);

  async function handleInquirySubmit(e) {
    e.preventDefault();
    setInquiryError('');
    if (!inquiryForm.name.trim() || !inquiryForm.email.trim() || !inquiryForm.message.trim()) {
      setInquiryError('Please enter your name, email, and trip notes.');
      return;
    }

    try {
      setInquirySubmitting(true);
      const matchedDest = destinations.find((d) =>
        d.name.toLowerCase().includes(inquiryForm.destination.toLowerCase().trim())
      );
      const res = await inquiryService.create({
        name: inquiryForm.name.trim(),
        email: inquiryForm.email.trim(),
        phone: inquiryForm.phone.trim(),
        destination_id: matchedDest ? matchedDest.id : null,
        subject: `Guide Match: ${inquiryForm.activity} in ${inquiryForm.destination}`,
        message: `${inquiryForm.message.trim()}${inquiryForm.travelDates ? `\nPreferred dates: ${inquiryForm.travelDates}` : ''}`,
      });

      if (res.success) {
        setInquiryReceipt(res.data);
        setInquiryForm((prev) => ({ ...prev, message: '', travelDates: '' }));
      }
    } catch (err) {
      setInquiryError(err.message || 'Could not submit inquiry. Please try again.');
    } finally {
      setInquirySubmitting(false);
    }
  }

  return (
    <div className="bg-sand text-ink">
      {/* 1. FULL-BLEED EDITORIAL HERO */}
      <section className="relative min-h-[88vh] flex flex-col justify-end overflow-hidden bg-pine text-sand pb-12 sm:pb-16 pt-24 -mt-[76px]">
        <img
          src="https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&q=85&w=2200"
          alt="Himalayan alpine peaks at sunrise"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(16,36,32,0.52) 0%, rgba(16,36,32,0.38) 42%, rgba(16,36,32,0.88) 100%)',
          }}
        />

        <div className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-3xl space-y-5"
          >
            <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-sand/85 bg-sand/10 backdrop-blur-md border border-sand/20 px-4 py-1.5 rounded-full">
              <Compass className="w-3.5 h-3.5 text-terracotta" />
              Curated Journeys Across India
            </p>

            <h1 className="font-serif text-4xl sm:text-6xl lg:text-[72px] font-semibold tracking-tight leading-[1.05] text-sand">
              Explore Deeper,
              <br />
              Travel Smarter
            </h1>

            <p className="text-base sm:text-lg text-sand/85 max-w-xl leading-relaxed">
              Handcrafted mountain treks, coastal dives, live weather forecasts, and trusted local guides — all in one easy place.
            </p>
          </motion.div>

          {/* Floating Rounded Glass Search Bar */}
          <motion.form
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            onSubmit={handleHeroSearch}
            className="glass-bar rounded-[24px] p-3 sm:p-3.5 shadow-glass text-ink grid grid-cols-1 md:grid-cols-12 gap-2.5 items-center max-w-5xl"
          >
            <label htmlFor="hero-destination" className="md:col-span-4 flex items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-sand/70 border border-hairline focus-within:border-pine transition">
              <MapPin className="w-4 h-4 text-pine shrink-0" aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-stone-muted">
                  Destination
                </span>
                <input
                  id="hero-destination"
                  name="destination"
                  type="text"
                  value={heroDestination}
                  onChange={(e) => setHeroDestination(e.target.value)}
                  placeholder="Manali, Goa, Kerala…"
                  className="w-full bg-transparent text-sm font-medium text-ink placeholder:text-stone-muted/70 focus:outline-none"
                />
              </div>
            </label>

            <label htmlFor="hero-date" className="md:col-span-3 flex items-center px-4 py-2.5 rounded-2xl bg-sand/70 border border-hairline focus-within:border-pine transition">
              <div className="min-w-0 flex-1">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-stone-muted">
                  Travel Date
                </span>
                <input
                  id="hero-date"
                  name="travelDate"
                  type="date"
                  value={heroDate}
                  onChange={(e) => setHeroDate(e.target.value)}
                  className="w-full bg-transparent text-sm font-medium text-ink focus:outline-none cursor-pointer"
                />
              </div>
            </label>

            <label htmlFor="hero-activity" className="md:col-span-3 flex items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-sand/70 border border-hairline focus-within:border-pine transition">
              <Compass className="w-4 h-4 text-pine shrink-0" aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-stone-muted">
                  Activity Type
                </span>
                <select
                  id="hero-activity"
                  name="activity"
                  value={heroActivity}
                  onChange={(e) => setHeroActivity(e.target.value)}
                  className="w-full bg-transparent text-sm font-medium text-ink focus:outline-none cursor-pointer"
                >
                  {ACTIVITY_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt === 'All' ? 'All Experiences' : opt}
                    </option>
                  ))}
                </select>
              </div>
            </label>

            <button
              type="submit"
              className="md:col-span-2 h-full min-h-[54px] rounded-2xl bg-terracotta hover:bg-terracotta-hover text-white text-sm font-semibold transition inline-flex items-center justify-center gap-2 shadow-soft"
            >
              <Search className="w-4 h-4" />
              Explore
            </button>
          </motion.form>

          {/* Recent Search Chips (last 3 terms in localStorage) */}
          {recentSearches.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 max-w-5xl -mt-6">
              <span className="text-[11px] font-medium text-sand/75 inline-flex items-center gap-1">
                <Clock className="w-3 h-3" /> Recent:
              </span>
              {recentSearches.map((term) => (
                <span
                  key={term}
                  className="inline-flex items-center gap-1 bg-sand/15 backdrop-blur-md border border-sand/20 text-sand rounded-full pl-3 pr-1.5 py-1 text-xs"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setHeroDestination(term);
                      setWeatherCity(term);
                      setFocusedMapCity(term);
                      curatedRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }}
                    className="hover:underline font-medium"
                  >
                    {term}
                  </button>
                  <button
                    type="button"
                    aria-label={`Remove recent search ${term}`}
                    onClick={() => setRecentSearches(removeRecentSearch(term))}
                    className="w-5 h-5 rounded-full hover:bg-sand/25 flex items-center justify-center"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 2. CURATED PACKAGES & BENTO ADVENTURES GRID */}
      <section ref={curatedRef} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-24 space-y-10 scroll-mt-20">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-terracotta">
              Curated Journeys
            </span>
            <h2 className="font-serif text-3xl sm:text-5xl font-semibold text-ink leading-tight">
              Packages & Adventures
            </h2>
            <p className="text-sm sm:text-base text-stone-muted leading-relaxed">
              Select any trip to see the day-by-day plan, packing list, live weather check, and easy booking options.
            </p>
          </div>

          <Link
            to="/packages"
            className="text-sm font-semibold text-pine hover:text-terracotta inline-flex items-center gap-1 transition shrink-0"
          >
            Browse full catalog
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Category Filter Chips */}
        <div className="flex flex-wrap items-center gap-2">
          {ACTIVITY_OPTIONS.map((chip) => {
            const active = activeFilterChip === chip;
            return (
              <button
                key={chip}
                type="button"
                onClick={() => setActiveFilterChip(chip)}
                className={`px-4 py-2 rounded-full text-xs font-semibold transition ${
                  active
                    ? 'bg-pine text-sand shadow-soft'
                    : 'bg-sage text-pine hover:bg-sage-deep'
                }`}
              >
                {chip}
              </button>
            );
          })}
          {(heroDestination || activeFilterChip !== 'All') && (
            <button
              type="button"
              onClick={() => {
                setHeroDestination('');
                setActiveFilterChip('All');
                setHeroActivity('All');
              }}
              className="px-3 py-2 text-xs font-semibold text-terracotta hover:underline"
            >
              Reset filters
            </button>
          )}
        </div>

        {/* Editorial Grid / States */}
        {errorMsg ? (
          <div className="bg-white border border-hairline rounded-[24px] p-8 text-center space-y-3">
            <AlertCircle className="w-8 h-8 text-terracotta mx-auto" />
            <p className="text-sm font-semibold text-ink">{errorMsg}</p>
            <button
              type="button"
              onClick={loadInitialData}
              className="px-5 py-2 rounded-full bg-pine text-sand text-xs font-semibold"
            >
              Try Again
            </button>
          </div>
        ) : loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-3 h-72 bg-white border border-hairline rounded-[24px] animate-pulse" />
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-96 bg-white border border-hairline rounded-[24px] animate-pulse" />
            ))}
          </div>
        ) : filteredPackages.length === 0 ? (
          <div className="bg-white border border-hairline rounded-[24px] p-12 text-center space-y-3">
            <Compass className="w-8 h-8 text-pine/50 mx-auto" />
            <h3 className="font-serif text-xl font-semibold text-ink">No matching journeys found</h3>
            <p className="text-sm text-stone-muted max-w-md mx-auto">
              Try clearing your destination query or choosing another activity category above.
            </p>
            <button
              type="button"
              onClick={() => {
                setHeroDestination('');
                setActiveFilterChip('All');
                setHeroActivity('All');
              }}
              className="mt-2 px-5 py-2.5 rounded-full bg-pine text-sand text-xs font-semibold"
            >
              Show All Journeys
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Lead asymmetric editorial card */}
            {filteredPackages[0] && (
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5 }}
              >
                <PackageCard
                  pkg={filteredPackages[0]}
                  variant="featured"
                  onSelect={setSelectedPkg}
                />
              </motion.div>
            )}

            {/* Supporting Grid */}
            {filteredPackages.length > 1 && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredPackages.slice(1).map((pkg, idx) => (
                  <motion.div
                    key={pkg.id}
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ duration: 0.45, delay: idx * 0.06 }}
                  >
                    <PackageCard pkg={pkg} onSelect={setSelectedPkg} />
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Asymmetric Bento Adventures Strip */}
        {!loading && adventures.length > 0 && (
          <div className="pt-10 space-y-6">
            <div className="flex items-end justify-between gap-4">
              <div>
                <span className="text-xs font-semibold uppercase tracking-[0.16em] text-stone-muted">
                  Signature Experiences
                </span>
                <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-ink mt-1">
                  Thrill & Expedition Index
                </h3>
              </div>
              <Link to="/adventures" className="text-xs font-semibold text-pine hover:text-terracotta inline-flex items-center gap-1">
                All adventures <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {adventures.slice(0, 4).map((adv, idx) => (
                <Link
                  key={adv.id}
                  to={`/adventures/${adv.id}`}
                  className={`group relative rounded-[22px] overflow-hidden bg-pine min-h-[240px] flex flex-col justify-end p-5 text-sand border border-hairline ${
                    idx === 0 ? 'lg:col-span-2 lg:min-h-[270px]' : ''
                  }`}
                >
                  <img
                    src={adv.image_url}
                    alt={adv.name}
                    loading="lazy"
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-pine/90 via-pine/30 to-transparent" />
                  <div className="relative z-10 space-y-1.5">
                    <span className="inline-block text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-sand/20 backdrop-blur-md">
                      {adv.category}
                    </span>
                    <h4 className="font-serif text-xl font-semibold leading-snug">{adv.name}</h4>
                    <div className="flex items-center justify-between text-xs text-sand/85 pt-1">
                      <span>{adv.destination_name} • {adv.duration}</span>
                      <span className="font-bold text-sand">{formatINR(adv.price)}</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* 3. SMART WEATHER PLANNER (OPEN-METEO KEYLESS) */}
      <section className="bg-white border-y border-hairline py-20 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <span className="text-xs font-semibold uppercase tracking-[0.16em] text-terracotta inline-flex items-center gap-1.5">
                <Sun className="w-3.5 h-3.5" /> Live Weather Planner
              </span>
              <h2 className="font-serif text-3xl sm:text-5xl font-semibold text-ink">
                Plan Around Real Skies
              </h2>
              <p className="text-sm sm:text-base text-stone-muted leading-relaxed">
                Live forecasts powered by Open-Meteo — check the next 7 days, wind, rain, and what to pack.
              </p>
            </div>

            <Link
              to="/weather"
              className="text-sm font-semibold text-pine hover:text-terracotta inline-flex items-center gap-1 shrink-0"
            >
              Open full Weather Planner <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Quick Select Chips & Date */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              {WEATHER_CHIPS.map((city) => (
                <button
                  key={city}
                  type="button"
                  onClick={() => handleChipFocusCity(city)}
                  className={`min-h-[38px] px-4 py-1.5 rounded-full text-xs font-semibold transition ${
                    weatherCity.toLowerCase() === city.toLowerCase()
                      ? 'bg-pine text-sand'
                      : 'bg-sage text-pine hover:bg-sage-deep'
                  }`}
                >
                  {city}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 bg-sand border border-hairline rounded-full px-4 py-2 text-xs">
              <Calendar className="w-3.5 h-3.5 text-pine" />
              <span className="text-stone-muted font-medium">Trip date:</span>
              <input
                type="date"
                value={weatherDate}
                onChange={(e) => setWeatherDate(e.target.value)}
                aria-label="Filter weather by trip date"
                className="bg-transparent text-ink font-semibold focus:outline-none"
              />
            </div>
          </div>

          {weatherError ? (
            <div className="bg-sand border border-hairline rounded-[24px] p-8 text-center text-sm text-stone-muted">
              {weatherError}
            </div>
          ) : weatherLoading ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-5 h-80 bg-sand rounded-[24px] animate-pulse" />
              <div className="lg:col-span-7 h-80 bg-sand rounded-[24px] animate-pulse" />
            </div>
          ) : (
            weatherData && (
              <div className="space-y-5">
                {weatherData.date_out_of_range && weatherData.date_notice && (
                  <div className="bg-terracotta-soft border border-terracotta/25 rounded-2xl p-4 flex items-start gap-3 text-sm text-ink">
                    <Info className="w-5 h-5 text-terracotta shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <p className="font-semibold">{weatherData.date_notice.message}</p>
                      <p className="text-xs text-stone-muted">
                        <strong>Typical Seasonal Pattern:</strong> {weatherData.date_notice.seasonalGuidance}
                      </p>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                  <div className="lg:col-span-5">
                    <WeatherCard weather={weatherData} />
                  </div>

                  <div className="lg:col-span-7 flex flex-col justify-between gap-5">
                    {/* 7-day forecast strip */}
                    <div className="bg-sand border border-hairline rounded-[24px] p-5 sm:p-6 space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="font-serif text-xl font-semibold text-ink">7-Day Forecast</h3>
                        <span className="text-[11px] font-medium text-stone-muted">
                          Data: Open-Meteo (CC BY 4.0)
                        </span>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2.5">
                        {weatherData.forecast?.map((d) => {
                          const isSelected = weatherDate && d.date === weatherDate;
                          return (
                            <div
                              key={d.date}
                              className={`rounded-2xl p-3 text-center border space-y-2 transition ${
                                isSelected
                                  ? 'bg-pine text-sand border-pine shadow-soft'
                                  : 'bg-white text-ink border-hairline'
                              }`}
                            >
                              <p className={`text-[11px] font-semibold ${isSelected ? 'text-sand' : 'text-stone-muted'}`}>
                                {d.day}
                              </p>
                              <WeatherIcon
                                type={d.icon}
                                className={`w-6 h-6 mx-auto ${isSelected ? 'text-terracotta' : 'text-pine'}`}
                              />
                              <p className="text-xs font-bold">
                                {d.temp_max}°
                                <span className={`font-normal ml-1 ${isSelected ? 'text-sand/65' : 'text-stone-muted'}`}>
                                  {d.temp_min}°
                                </span>
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Packing advice */}
                    {weatherData.packing_tips?.length > 0 && (
                      <div className="bg-sage/65 border border-sage-deep rounded-[24px] p-5 sm:p-6 space-y-3">
                        <h4 className="font-serif text-lg font-semibold text-pine">
                          Packing & Activity Guidance
                        </h4>
                        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-ink">
                          {weatherData.packing_tips.map((tip, i) => (
                            <li key={i} className="flex items-start gap-2 bg-white/80 rounded-xl p-3 border border-hairline">
                              <CheckCircle2 className="w-4 h-4 text-pine shrink-0 mt-0.5" />
                              <span className="leading-relaxed">{tip}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )
          )}
        </div>
      </section>

      {/* 4. PERSONALIZED GUIDE MATCHING & INQUIRY SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-24 space-y-10">
        <div className="space-y-2 max-w-2xl">
          <span className="text-xs font-semibold uppercase tracking-[0.16em] text-terracotta inline-flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" /> Verified Local Guides
          </span>
          <h2 className="font-serif text-3xl sm:text-5xl font-semibold text-ink">
            Match With a Local Expert
          </h2>
          <p className="text-sm sm:text-base text-stone-muted leading-relaxed">
            Tell us where you&apos;re headed and what you enjoy. We&apos;ll suggest the best local guides and send you a tracking code (like EXP-1234) for your request.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Clean Labelled Inquiry Form */}
          <div className="lg:col-span-5 bg-white border border-hairline rounded-[24px] p-6 sm:p-8 shadow-soft">
            {inquiryReceipt ? (
              <div className="space-y-5 text-center py-6">
                <div className="w-14 h-14 rounded-full bg-sage text-pine flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <div className="space-y-1.5">
                  <h3 className="font-serif text-2xl font-semibold text-ink">Inquiry Received</h3>
                  <p className="text-sm text-stone-muted">
                    Our concierge team has logged your request. Save your tracking reference:
                  </p>
                </div>
                <div className="bg-sand border border-hairline rounded-2xl py-4 px-5">
                  <span className="text-[11px] uppercase tracking-wider font-semibold text-stone-muted block">
                    Tracking ID
                  </span>
                  <span className="font-sans text-xl font-bold text-pine tracking-wide">
                    {inquiryReceipt.reference_id}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setInquiryReceipt(null)}
                  className="px-6 py-2.5 rounded-full bg-pine text-sand text-xs font-semibold hover:bg-pine-soft transition"
                >
                  Send Another Inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleInquirySubmit} className="space-y-4">
                <h3 className="font-serif text-2xl font-semibold text-ink">Request a Guide Match</h3>

                {inquiryError && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800">
                    {inquiryError}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
                  <label className="block space-y-1.5">
                    <span className="font-semibold text-ink">Full Name *</span>
                    <input
                      type="text"
                      required
                      value={inquiryForm.name}
                      onChange={(e) => setInquiryForm({ ...inquiryForm, name: e.target.value })}
                      placeholder="Aanya Mehta"
                      className="w-full rounded-xl bg-sand border border-hairline px-3.5 py-2.5 text-ink focus:outline-none focus:border-pine"
                    />
                  </label>
                  <label className="block space-y-1.5">
                    <span className="font-semibold text-ink">Email Address *</span>
                    <input
                      type="email"
                      required
                      value={inquiryForm.email}
                      onChange={(e) => setInquiryForm({ ...inquiryForm, email: e.target.value })}
                      placeholder="aanya@example.com"
                      className="w-full rounded-xl bg-sand border border-hairline px-3.5 py-2.5 text-ink focus:outline-none focus:border-pine"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
                  <label className="block space-y-1.5">
                    <span className="font-semibold text-ink">Destination</span>
                    <select
                      value={inquiryForm.destination}
                      onChange={(e) => setInquiryForm({ ...inquiryForm, destination: e.target.value })}
                      className="w-full rounded-xl bg-sand border border-hairline px-3.5 py-2.5 text-ink focus:outline-none focus:border-pine"
                    >
                      <option value="Manali">Manali</option>
                      <option value="Goa">Goa</option>
                      <option value="Rishikesh">Rishikesh</option>
                      <option value="Kerala">Kerala</option>
                      <option value="Leh-Ladakh">Leh-Ladakh</option>
                    </select>
                  </label>
                  <label className="block space-y-1.5">
                    <span className="font-semibold text-ink">Primary Activity</span>
                    <select
                      value={inquiryForm.activity}
                      onChange={(e) => setInquiryForm({ ...inquiryForm, activity: e.target.value })}
                      className="w-full rounded-xl bg-sand border border-hairline px-3.5 py-2.5 text-ink focus:outline-none focus:border-pine"
                    >
                      <option value="Trekking">Trekking</option>
                      <option value="Scuba Diving">Scuba Diving</option>
                      <option value="Rafting">Rafting</option>
                      <option value="Bungee Jumping">Bungee Jumping</option>
                      <option value="Paragliding">Paragliding</option>
                      <option value="Camping">Camping</option>
                    </select>
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
                  <label className="block space-y-1.5">
                    <span className="font-semibold text-ink">Phone (optional)</span>
                    <input
                      type="text"
                      value={inquiryForm.phone}
                      onChange={(e) => setInquiryForm({ ...inquiryForm, phone: e.target.value })}
                      placeholder="+91 98765 43210"
                      className="w-full rounded-xl bg-sand border border-hairline px-3.5 py-2.5 text-ink focus:outline-none focus:border-pine"
                    />
                  </label>
                  <label className="block space-y-1.5">
                    <span className="font-semibold text-ink">Target Dates</span>
                    <input
                      type="date"
                      value={inquiryForm.travelDates}
                      onChange={(e) => setInquiryForm({ ...inquiryForm, travelDates: e.target.value })}
                      className="w-full rounded-xl bg-sand border border-hairline px-3.5 py-2.5 text-ink focus:outline-none focus:border-pine"
                    />
                  </label>
                </div>

                <label className="block space-y-1.5 text-xs">
                  <span className="font-semibold text-ink">Trip Notes *</span>
                  <textarea
                    rows={3}
                    required
                    value={inquiryForm.message}
                    onChange={(e) => setInquiryForm({ ...inquiryForm, message: e.target.value })}
                    placeholder="Group size, pace, fitness level, language preference…"
                    className="w-full rounded-xl bg-sand border border-hairline px-3.5 py-2.5 text-ink focus:outline-none focus:border-pine resize-none"
                  />
                </label>

                <button
                  type="submit"
                  disabled={inquirySubmitting}
                  className="w-full py-3.5 rounded-full bg-terracotta hover:bg-terracotta-hover disabled:opacity-60 text-white text-sm font-semibold transition inline-flex items-center justify-center gap-2 shadow-soft"
                >
                  <Send className="w-4 h-4" />
                  {inquirySubmitting ? 'Submitting Inquiry…' : 'Send Guide Request'}
                </button>
              </form>
            )}
          </div>

          {/* Right: Realistic Local Guide Profile Cards */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between text-xs text-stone-muted px-1">
              <span>
                Showing guides ranked for <strong className="text-pine">{inquiryForm.activity}</strong> in{' '}
                <strong className="text-pine">{inquiryForm.destination}</strong>
              </span>
              <Link to="/guides" className="text-pine font-semibold hover:text-terracotta">
                View all →
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {rankedGuides.slice(0, 4).map((guide) => (
                <GuideCard
                  key={guide.id}
                  guide={guide}
                  highlightActivity={inquiryForm.activity}
                  onConnect={(g) =>
                    setInquiryForm((prev) => ({
                      ...prev,
                      destination: g.location.split(',')[0],
                      message: `Hi, I would love to request ${g.name} for ${prev.activity} in ${g.location.split(',')[0]}.`,
                    }))
                  }
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 5. FEATURED DESTINATIONS + INTERACTIVE MAP */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24 space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2">
            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-terracotta">
              Field Guide
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-ink">
              Featured Destinations
            </h2>
          </div>
          <Link to="/destinations" className="text-sm font-semibold text-pine hover:text-terracotta inline-flex items-center gap-1">
            Explore all 10 regions <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {destinations.map((dest) => (
            <DestinationCard key={dest.id} dest={dest} />
          ))}
        </div>

        <div ref={mapRef} className="pt-4 rounded-[24px] overflow-hidden border border-hairline bg-white p-3 shadow-soft space-y-3 scroll-mt-24">
          <div className="flex flex-wrap items-center justify-between gap-2 px-2 pt-1">
            <div className="flex flex-wrap items-center gap-1.5">
              {['Kerala', 'Goa', 'Manali', 'Rishikesh', 'Leh-Ladakh'].map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => handleFocusMapClick(c)}
                  className={`min-h-[32px] px-3 py-1 rounded-full text-xs font-semibold transition ${
                    focusedMapCity.toLowerCase() === c.toLowerCase()
                      ? 'bg-terracotta text-white'
                      : 'bg-sage text-pine hover:bg-sage-deep'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
            {focusedMapCity && (
              <span className="text-xs text-stone-muted">Focused on {focusedMapCity}</span>
            )}
          </div>
          <InteractiveMap
            destinations={allDestinations.length > 0 ? allDestinations : destinations}
            focusedCity={focusedMapCity}
            height="380px"
            zoom={5}
          />
        </div>
      </section>

      {/* Slide-Over Package Detail Drawer */}
      <PackageDetailDrawer pkgSummary={selectedPkg} onClose={() => setSelectedPkg(null)} />
    </div>
  );
}
