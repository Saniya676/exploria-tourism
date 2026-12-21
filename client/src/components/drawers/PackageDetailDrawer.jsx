import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  MapPin,
  Clock,
  Star,
  Calendar,
  CheckCircle2,
  ShieldCheck,
  Users,
  ArrowRight,
  ExternalLink,
  Heart,
  Printer,
} from 'lucide-react';
import { packageService, weatherService, bookingService } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useUI } from '../../context/UIContext';
import { useSaved } from '../../context/SavedContext';
import { formatINR, formatINRHourly, toINR } from '../../utils/currency';
import WeatherIcon from '../common/WeatherIcon';
import PackingChecklist from '../common/PackingChecklist';

export default function PackageDetailDrawer({ pkgSummary, onClose }) {
  const { user } = useAuth();
  const { showToast } = useToast();
  const { registerOverlay } = useUI();
  const { isSaved, toggleFavorite } = useSaved();
  const navigate = useNavigate();

  const [details, setDetails] = useState(null);
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);

  // Quick booking state
  const [travelDate, setTravelDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 14);
    return d.toISOString().split('T')[0];
  });
  const [travelers, setTravelers] = useState(2);
  const [selectedGuideId, setSelectedGuideId] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!pkgSummary) return;

    let cancelled = false;
    setLoading(true);
    setDetails(null);
    setWeather(null);
    setSelectedGuideId('');

    async function load() {
      try {
        const [pRes, wRes] = await Promise.all([
          packageService.getById(pkgSummary.id),
          pkgSummary.destination_name
            ? weatherService.getWeather(pkgSummary.destination_name).catch(() => null)
            : Promise.resolve(null),
        ]);
        if (!cancelled) {
          if (pRes?.success) setDetails(pRes.data);
          if (wRes?.success && !wRes.data?.notFound) setWeather(wRes.data);
        }
      } catch (err) {
        if (!cancelled) showToast(err.message || 'Could not load itinerary details', 'error');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [pkgSummary]);

  // Escape key closes drawer and hides mobile bottom nav
  useEffect(() => {
    if (!pkgSummary) return;
    const releaseOverlay = registerOverlay();
    const prevActive = document.activeElement;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      releaseOverlay();
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      if (prevActive && typeof prevActive.focus === 'function') {
        prevActive.focus();
      }
    };
  }, [pkgSummary, onClose, registerOverlay]);

  const activePkg = details || pkgSummary;
  const saved = activePkg ? isSaved(activePkg.id) : false;
  const unitPriceINR = activePkg ? toINR(activePkg.price) : 0;
  const totalAmountINR = unitPriceINR * Number(travelers);

  function handlePrintDrawer() {
    document.body.classList.add('printing-drawer');
    const cleanup = () => {
      document.body.classList.remove('printing-drawer');
      window.removeEventListener('afterprint', cleanup);
    };
    window.addEventListener('afterprint', cleanup);
    window.print();
    setTimeout(cleanup, 1000);
  }

  async function handleBookNow(e) {
    e.preventDefault();
    if (!user) {
      showToast('Sign in to confirm your booking', 'info');
      onClose();
      navigate('/login');
      return;
    }

    try {
      setSubmitting(true);
      const res = await bookingService.create({
        package_id: activePkg.id,
        guide_id: selectedGuideId || null,
        travel_date: travelDate,
        travelers_count: travelers,
        special_notes: 'Booked via Exploria Editorial Itinerary Drawer',
      });
      if (res.success) {
        showToast(`Booking confirmed — Ref ${res.data.booking_code}`, 'success');
        onClose();
        navigate('/dashboard/bookings');
      }
    } catch (err) {
      showToast(err.message || 'Booking failed', 'error');
    } finally {
      setSubmitting(false);
    }
  }

  const packingItems = activePkg?.required_equipment
    ? String(activePkg.required_equipment).split(',').map((s) => s.trim()).filter(Boolean)
    : ['Weather-appropriate layers', 'Photo ID & permits', 'Reusable water bottle', 'Comfortable footwear'];

  return (
    <AnimatePresence>
      {pkgSummary && (
        <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label={activePkg?.title}>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={onClose}
            className="absolute inset-0 bg-pine/55 backdrop-blur-sm"
          />

          {/* Slide-over Panel */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 34 }}
            className="printable-trip-sheet relative w-full max-w-xl bg-sand h-full overflow-y-auto shadow-elevated flex flex-col border-l border-hairline"
          >
            {/* Hero Image */}
            <div className="relative h-64 shrink-0 bg-pine">
              <img
                src={activePkg.cover_image}
                alt={activePkg.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-pine/85 via-pine/25 to-transparent" />

              <div className="no-print absolute top-4 right-4 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleFavorite(activePkg.id, activePkg)}
                  aria-label={saved ? 'Remove from saved trips' : 'Save trip'}
                  aria-pressed={saved}
                  className="min-w-[40px] min-h-[40px] rounded-full bg-sand/95 hover:bg-white text-pine flex items-center justify-center shadow-soft transition"
                >
                  <Heart className={`w-4 h-4 ${saved ? 'fill-terracotta text-terracotta' : 'text-pine'}`} />
                </button>
                <button
                  type="button"
                  onClick={handlePrintDrawer}
                  aria-label="Print or save trip plan as PDF"
                  className="min-w-[40px] min-h-[40px] rounded-full bg-sand/95 hover:bg-white text-pine flex items-center justify-center shadow-soft transition"
                >
                  <Printer className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close drawer"
                  className="min-w-[40px] min-h-[40px] rounded-full bg-sand/95 hover:bg-white text-pine flex items-center justify-center shadow-soft transition"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="absolute bottom-5 left-6 right-6 text-sand space-y-2">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="px-2.5 py-1 rounded-full bg-sand/20 backdrop-blur-md font-semibold">
                    {activePkg.difficulty}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-terracotta" />
                    {activePkg.destination_name}
                  </span>
                </div>
                <h2 className="font-serif text-2xl sm:text-3xl font-semibold leading-tight">
                  {activePkg.title}
                </h2>
              </div>
            </div>

            {/* Body */}
            <div className="p-6 space-y-6 flex-1">
              {/* Quick Stats Row */}
              <div className="grid grid-cols-3 gap-3 text-xs">
                <div className="bg-white border border-hairline rounded-2xl p-3.5">
                  <span className="text-stone-muted flex items-center gap-1 mb-1">
                    <Clock className="w-3.5 h-3.5 text-pine" /> Duration
                  </span>
                  <strong className="text-ink text-sm">{activePkg.duration_days} Days</strong>
                </div>
                <div className="bg-white border border-hairline rounded-2xl p-3.5">
                  <span className="text-stone-muted flex items-center gap-1 mb-1">
                    <Star className="w-3.5 h-3.5 text-terracotta fill-terracotta" /> Rating
                  </span>
                  <strong className="text-ink text-sm">{Number(activePkg.rating || 4.8).toFixed(1)} / 5</strong>
                </div>
                <div className="bg-white border border-hairline rounded-2xl p-3.5">
                  <span className="text-stone-muted flex items-center gap-1 mb-1">
                    <Calendar className="w-3.5 h-3.5 text-pine" /> Best
                  </span>
                  <strong className="text-ink text-xs leading-tight block">{activePkg.best_season}</strong>
                </div>
              </div>

              {/* Weather Suitability Badge */}
              {weather && (
                <div className="bg-sage/75 border border-sage-deep rounded-2xl p-4 flex items-center gap-4">
                  <div className="w-11 h-11 rounded-xl bg-white text-pine flex items-center justify-center shrink-0">
                    <WeatherIcon type={weather.icon} className="w-5 h-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-pine">
                        Weather Suitability • {weather.city}
                      </span>
                      <span className="text-xs font-bold text-pine">{weather.temp}°C</span>
                    </div>
                    <p className="text-xs text-ink/80 mt-0.5 leading-relaxed">{weather.recommendation}</p>
                  </div>
                </div>
              )}

              {/* Overview */}
              <div className="space-y-2">
                <h3 className="font-serif text-lg font-semibold text-ink">Overview</h3>
                <p className="text-sm text-stone-muted leading-relaxed">{activePkg.description}</p>
              </div>

              {/* Day-by-Day Itinerary */}
              <div className="space-y-3">
                <h3 className="font-serif text-lg font-semibold text-ink">Day-by-Day Itinerary</h3>
                {loading ? (
                  <div className="space-y-2.5">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="h-16 bg-white border border-hairline rounded-2xl animate-pulse" />
                    ))}
                  </div>
                ) : details?.itineraries?.length > 0 ? (
                  <div className="space-y-3 border-l-2 border-sage-deep pl-4 ml-2">
                    {details.itineraries.map((day) => (
                      <div key={day.id} className="relative bg-white border border-hairline rounded-2xl p-4">
                        <span className="absolute -left-[25px] top-4 w-4 h-4 rounded-full bg-pine border-2 border-sand" />
                        <span className="text-[11px] font-bold uppercase tracking-wider text-terracotta">
                          Day {day.day_number}
                        </span>
                        <h4 className="text-sm font-semibold text-ink mt-0.5">{day.title}</h4>
                        <p className="text-xs text-stone-muted mt-1 leading-relaxed">{day.description}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-stone-muted bg-white border border-hairline rounded-2xl p-4">
                    Flexible {activePkg.duration_days}-day guided itinerary tailored to weather conditions and group pace. Full schedule shared upon booking confirmation.
                  </p>
                )}
              </div>

              {/* Interactive Packing Checklist */}
              <PackingChecklist
                destination={activePkg.destination_name || activePkg.title}
                items={packingItems}
                title={`Packing List for ${activePkg.destination_name || 'Your Trip'}`}
              />
              {details?.safety_info && (
                <div className="bg-white border border-hairline rounded-2xl p-4">
                  <p className="text-xs text-stone-muted flex items-start gap-2">
                    <ShieldCheck className="w-4 h-4 text-pine shrink-0 mt-0.5" />
                    <span>{details.safety_info}</span>
                  </p>
                </div>
              )}

              {/* Quick Print / Save Bar */}
              <div className="no-print flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={handlePrintDrawer}
                  className="flex-1 min-h-[44px] px-4 py-2.5 rounded-full bg-white hover:bg-sage border border-hairline text-pine text-xs font-semibold inline-flex items-center justify-center gap-2 transition"
                >
                  <Printer className="w-4 h-4" />
                  Print / Save Plan
                </button>
                <button
                  type="button"
                  onClick={() => toggleFavorite(activePkg.id, activePkg)}
                  className={`flex-1 min-h-[44px] px-4 py-2.5 rounded-full border text-xs font-semibold inline-flex items-center justify-center gap-2 transition ${
                    saved
                      ? 'bg-terracotta-soft border-terracotta/30 text-terracotta-hover'
                      : 'bg-white hover:bg-sage border-hairline text-pine'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${saved ? 'fill-terracotta text-terracotta' : ''}`} />
                  {saved ? 'Saved to Wishlist' : 'Save Trip'}
                </button>
              </div>

              {/* Matched Guide Preview */}
              {details?.guides?.length > 0 && (
                <div className="space-y-3">
                  <h3 className="font-serif text-base font-semibold text-ink">Local Guides for This Route</h3>
                  <div className="space-y-2.5">
                    {details.guides.map((g) => (
                      <div
                        key={g.id}
                        className="bg-white border border-hairline rounded-2xl p-3.5 flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={g.avatar}
                            alt={g.name}
                            className="w-10 h-10 rounded-xl object-cover border border-hairline"
                          />
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-ink truncate">{g.name}</p>
                            <p className="text-[11px] text-stone-muted truncate">
                              {g.experience_years} yrs • {g.languages?.join(', ')}
                            </p>
                          </div>
                        </div>
                        <span className="text-xs font-bold text-pine shrink-0">
                          {formatINRHourly(g.hourly_rate)}/hr
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* What's Included */}
              {Array.isArray(activePkg.included_services) && activePkg.included_services.length > 0 && (
                <div className="bg-white border border-hairline rounded-2xl p-5 space-y-2.5">
                  <h3 className="font-serif text-base font-semibold text-ink">Included in Your Journey</h3>
                  <ul className="space-y-1.5 text-xs text-stone-muted">
                    {activePkg.included_services.map((serv, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-pine shrink-0 mt-0.5" />
                        <span>{serv}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Quick Booking Form */}
              <form onSubmit={handleBookNow} className="print-dark-reset bg-pine text-sand rounded-[24px] p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[11px] uppercase tracking-wider text-sand/65 block">Estimated Total</span>
                    <span className="text-2xl font-bold text-sand">{formatINR(totalAmountINR, { convertFromBase: false })}</span>
                  </div>
                  <span className="text-xs text-sand/75">
                    {formatINR(unitPriceINR, { convertFromBase: false })} × {travelers}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <label className="block space-y-1">
                    <span className="text-sand/75 font-medium">Departure Date</span>
                    <input
                      type="date"
                      value={travelDate}
                      onChange={(e) => setTravelDate(e.target.value)}
                      required
                      className="w-full rounded-xl bg-sand/10 border border-sand/20 px-3 py-2.5 text-sand focus:outline-none focus:border-terracotta"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-sand/75 font-medium flex items-center gap-1">
                      <Users className="w-3.5 h-3.5" /> Travelers
                    </span>
                    <input
                      type="number"
                      min="1"
                      max="15"
                      value={travelers}
                      onChange={(e) => setTravelers(Math.max(1, Number(e.target.value) || 1))}
                      className="w-full rounded-xl bg-sand/10 border border-sand/20 px-3 py-2.5 text-sand focus:outline-none focus:border-terracotta"
                    />
                  </label>
                </div>

                {details?.guides?.length > 0 && (
                  <label className="block space-y-1 text-xs">
                    <span className="text-sand/75 font-medium">Preferred Guide (Optional)</span>
                    <select
                      value={selectedGuideId}
                      onChange={(e) => setSelectedGuideId(e.target.value)}
                      className="w-full rounded-xl bg-pine-deep border border-sand/20 px-3 py-2.5 text-sand focus:outline-none focus:border-terracotta"
                    >
                      <option value="">Assign best available guide</option>
                      {details.guides.map((g) => (
                        <option key={g.id} value={g.id}>
                          {g.name} ({formatINRHourly(g.hourly_rate)}/hr)
                        </option>
                      ))}
                    </select>
                  </label>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3.5 rounded-full bg-terracotta hover:bg-terracotta-hover disabled:opacity-60 text-white text-sm font-semibold transition inline-flex items-center justify-center gap-2"
                >
                  {submitting ? 'Confirming Reservation…' : user ? 'Confirm Demo Booking' : 'Sign In to Book'}
                  <ArrowRight className="w-4 h-4" />
                </button>

                <Link
                  to={`/packages/${activePkg.id}`}
                  onClick={onClose}
                  className="w-full text-center text-xs text-sand/75 hover:text-sand inline-flex items-center justify-center gap-1 pt-1"
                >
                  Open full package page & reviews
                  <ExternalLink className="w-3 h-3" />
                </Link>
              </form>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
