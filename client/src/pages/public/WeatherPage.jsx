import React, { useState, useEffect } from 'react';
import { Search, Calendar, Sun, Info, AlertCircle, MapPin } from 'lucide-react';
import { weatherService, destinationService } from '../../services/api';
import WeatherCard from '../../components/cards/WeatherCard';
import WeatherIcon from '../../components/common/WeatherIcon';
import Breadcrumbs from '../../components/common/Breadcrumbs';
import PackingChecklist from '../../components/common/PackingChecklist';
import InteractiveMap from '../../components/common/InteractiveMap';

const QUICK_CITIES = ['Kerala', 'Goa', 'Mumbai', 'Delhi', 'Hyderabad', 'Manali', 'Rishikesh', 'Leh-Ladakh'];

export default function WeatherPage() {
  const [city, setCity] = useState('Kerala');
  const [searchInput, setSearchInput] = useState('');
  const [targetDate, setTargetDate] = useState('');
  const [weather, setWeather] = useState(null);
  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    destinationService.getAll().then((res) => {
      if (res.success) setDestinations(res.data);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    fetchWeather(city, targetDate);
  }, [city, targetDate]);

  async function fetchWeather(qCity, qDate) {
    try {
      setLoading(true);
      setError('');
      const res = await weatherService.getWeather(qCity, qDate);
      if (res.success) {
        if (res.data?.notFound) {
          setError(res.data.message);
          setWeather(null);
        } else {
          setWeather(res.data);
        }
      }
    } catch (err) {
      setError(err.message || 'Unable to load Open-Meteo weather data.');
      setWeather(null);
    } finally {
      setLoading(false);
    }
  }

  function handleSearch(e) {
    e.preventDefault();
    if (searchInput.trim()) {
      setCity(searchInput.trim());
      setSearchInput('');
    }
  }

  const basePackingItems = weather?.packing_tips?.length
    ? weather.packing_tips
    : ['Comfortable walking shoes', 'Reusable water bottle', 'Photo ID & essentials'];

  // Add helpful travel basics so checklist feels practical & rewarding
  const checklistItems = Array.from(
    new Set([
      ...basePackingItems,
      'Phone charger & power bank',
      'Basic first-aid kit & medicines',
      'Reusable water bottle',
    ])
  );

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8 sm:space-y-10">
      <Breadcrumbs
        backTo="/"
        backLabel="Back Home"
        items={[
          { label: 'Home', to: '/' },
          { label: 'Weather' },
        ]}
      />

      <div className="text-center max-w-2xl mx-auto space-y-3">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-terracotta">
          <Sun className="w-3.5 h-3.5" /> Live Weather Planner
        </span>
        <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-ink">
          7-Day Travel Forecast
        </h1>
        <p className="text-sm sm:text-base text-stone-muted leading-relaxed">
          Check the next 7 days anywhere in India, save your packing progress, and preview locations on the map.
        </p>
      </div>

      {/* Search Bar & Quick Chips */}
      <div className="bg-white border border-hairline rounded-[24px] p-5 sm:p-6 shadow-soft space-y-4">
        <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-6 relative">
            <Search className="w-4 h-4 text-stone-muted absolute left-4 top-3.5" />
            <input
              type="text"
              placeholder="Search city (e.g. Munnar, Pondicherry, Jaipur)…"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="w-full min-h-[44px] bg-sand border border-hairline rounded-full pl-11 pr-4 py-2.5 text-sm text-ink focus:outline-none focus:border-pine"
            />
          </div>
          <label className="md:col-span-4 flex items-center gap-2 bg-sand border border-hairline rounded-full px-4 py-2 min-h-[44px] text-xs">
            <Calendar className="w-4 h-4 text-pine shrink-0" />
            <input
              type="date"
              value={targetDate}
              onChange={(e) => setTargetDate(e.target.value)}
              aria-label="Target travel date"
              className="w-full bg-transparent text-ink font-medium focus:outline-none"
            />
          </label>
          <button
            type="submit"
            className="md:col-span-2 min-h-[44px] py-2.5 rounded-full bg-terracotta hover:bg-terracotta-hover text-white text-sm font-semibold transition"
          >
            Search
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-xs font-medium text-stone-muted mr-1">Quick select:</span>
          {QUICK_CITIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCity(c)}
              className={`min-h-[36px] px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
                city.toLowerCase() === c.toLowerCase()
                  ? 'bg-pine text-sand'
                  : 'bg-sage text-pine hover:bg-sage-deep'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Weather Content */}
      {loading ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 h-80 bg-white border border-hairline rounded-[24px] animate-pulse" />
          <div className="lg:col-span-7 h-80 bg-white border border-hairline rounded-[24px] animate-pulse" />
        </div>
      ) : error ? (
        <div className="bg-white border border-hairline rounded-[24px] p-10 text-center space-y-4">
          <AlertCircle className="w-8 h-8 text-terracotta mx-auto" />
          <p className="text-sm font-semibold text-ink">{error}</p>
          <button
            type="button"
            onClick={() => fetchWeather(city, targetDate)}
            className="min-h-[44px] px-6 py-2.5 rounded-full bg-pine hover:bg-terracotta text-sand text-xs font-semibold transition"
          >
            Try Again
          </button>
        </div>
      ) : (
        weather && (
          <div className="space-y-6">
            {weather.date_out_of_range && weather.date_notice && (
              <div className="bg-terracotta-soft border border-terracotta/25 rounded-2xl p-4 sm:p-5 flex items-start gap-3 text-sm text-ink">
                <Info className="w-5 h-5 text-terracotta shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-semibold">{weather.date_notice.message}</p>
                  <p className="text-xs text-stone-muted leading-relaxed">
                    <strong>Typical Seasonal Guidance:</strong> {weather.date_notice.seasonalGuidance}
                  </p>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-5">
                <WeatherCard weather={weather} />
              </div>

              <div className="lg:col-span-7 space-y-6">
                {/* 7-Day Forecast */}
                <div className="bg-white border border-hairline rounded-[24px] p-6 shadow-soft space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-serif text-2xl font-semibold text-ink">7-Day Outlook</h2>
                    <span className="text-xs text-stone-muted">Open-Meteo Live</span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2.5">
                    {weather.forecast?.map((d) => {
                      const isPicked = targetDate && d.date === targetDate;
                      return (
                        <div
                          key={d.date}
                          className={`rounded-2xl p-3 text-center border space-y-2 ${
                            isPicked
                              ? 'bg-pine text-sand border-pine shadow-soft'
                              : 'bg-sand text-ink border-hairline'
                          }`}
                        >
                          <p className={`text-[11px] font-semibold ${isPicked ? 'text-sand' : 'text-stone-muted'}`}>
                            {d.day}
                          </p>
                          <WeatherIcon
                            type={d.icon}
                            className={`w-6 h-6 mx-auto ${isPicked ? 'text-terracotta' : 'text-pine'}`}
                          />
                          <p className="text-xs font-bold">
                            {d.temp_max}°
                            <span className={`ml-1 font-normal ${isPicked ? 'text-sand/65' : 'text-stone-muted'}`}>
                              {d.temp_min}°
                            </span>
                          </p>
                          <p className={`text-[10px] truncate ${isPicked ? 'text-sand/80' : 'text-stone-muted'}`}>
                            {d.condition}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Interactive Packing Checklist (remembered per destination) */}
                <PackingChecklist
                  destination={weather.city}
                  items={checklistItems}
                  title={`Packing Checklist for ${weather.city}`}
                />

                <p className="text-[11px] text-stone-muted text-right">
                  Weather data by{' '}
                  <a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer" className="underline hover:text-pine">
                    Open-Meteo.com
                  </a>{' '}
                  (CC BY 4.0).
                </p>
              </div>
            </div>

            {/* Interactive Map synced to city chips */}
            {destinations.length > 0 && (
              <div className="no-print bg-white border border-hairline rounded-[24px] p-4 sm:p-5 shadow-soft space-y-3">
                <div className="flex items-center justify-between gap-2 px-1">
                  <h3 className="font-serif text-lg font-semibold text-ink inline-flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-terracotta" />
                    Location on Map
                  </h3>
                  <span className="text-xs text-stone-muted">Focused on {city}</span>
                </div>
                <InteractiveMap destinations={destinations} focusedCity={city} height="340px" zoom={5} />
              </div>
            )}
          </div>
        )
      )}
    </div>
  );
}
