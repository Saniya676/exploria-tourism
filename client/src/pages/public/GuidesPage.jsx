import React, { useState, useEffect } from 'react';
import { Sparkles, CheckCircle2, Send, Search, AlertCircle } from 'lucide-react';
import { guideService, inquiryService } from '../../services/api';
import GuideCard from '../../components/cards/GuideCard';
import Breadcrumbs from '../../components/common/Breadcrumbs';

const TRACK_STEPS = ['Sent', 'Reviewing', 'Guide Assigned', 'Confirmed'];

function getActiveStep(tracked) {
  if (!tracked) return 0;
  if (tracked.status === 'RESOLVED' || tracked.status === 'CLOSED') return 3;
  if (tracked.assigned_guide_name) return 2;
  if (tracked.status === 'IN_PROGRESS') return 1;
  return 0;
}

export default function GuidesPage() {
  const [guides, setGuides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activityFilter, setActivityFilter] = useState('Trekking');

  const [matchForm, setMatchForm] = useState({
    destination: 'Manali',
    preferredActivities: 'Trekking',
    budget: 20000,
    travelersCount: 2,
  });
  const [matched, setMatched] = useState(null);
  const [matching, setMatching] = useState(false);

  const [inquiryForm, setInquiryForm] = useState({
    name: '',
    email: '',
    phone: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState(null);
  const [error, setError] = useState('');

  // Safe Track Your Request state
  const [trackInput, setTrackInput] = useState('');
  const [trackLoading, setTrackLoading] = useState(false);
  const [trackResult, setTrackResult] = useState(null);
  const [trackError, setTrackError] = useState('');

  async function handleTrackSubmit(e) {
    e.preventDefault();
    const cleaned = trackInput.trim().toUpperCase();
    setTrackError('');
    setTrackResult(null);

    if (!cleaned) {
      setTrackError('Please enter your tracking ID (like EXP-78923411).');
      return;
    }

    try {
      setTrackLoading(true);
      const res = await inquiryService.track(cleaned);
      if (res.success && res.data) {
        setTrackResult(res.data);
      }
    } catch (err) {
      setTrackError(err.message || 'We could not find a request with that tracking ID.');
    } finally {
      setTrackLoading(false);
    }
  }

  useEffect(() => {
    fetchGuides();
  }, [search]);

  async function fetchGuides() {
    try {
      setLoading(true);
      const res = await guideService.getAll({ search });
      if (res.success) setGuides(res.data);
    } finally {
      setLoading(false);
    }
  }

  async function handleRunMatch(e) {
    e.preventDefault();
    setMatching(true);
    try {
      const budgetUsd = Math.round(Number(matchForm.budget || 20000) / 83);
      const res = await guideService.match({
        destination: matchForm.destination,
        preferredActivities: matchForm.preferredActivities,
        budget: budgetUsd,
        travelersCount: matchForm.travelersCount,
      });
      if (res.success) {
        setMatched(res.data);
        setActivityFilter(matchForm.preferredActivities);
      }
    } finally {
      setMatching(false);
    }
  }

  async function handleInquiry(e) {
    e.preventDefault();
    setError('');
    try {
      setSubmitting(true);
      const res = await inquiryService.create({
        name: inquiryForm.name.trim(),
        email: inquiryForm.email.trim(),
        phone: inquiryForm.phone.trim(),
        subject: `Guide Inquiry: ${matchForm.preferredActivities} in ${matchForm.destination}`,
        message: inquiryForm.message.trim(),
      });
      if (res.success) {
        setReceipt(res.data);
        setInquiryForm({ name: '', email: '', phone: '', message: '' });
      }
    } catch (err) {
      setError(err.message || 'Could not submit inquiry.');
    } finally {
      setSubmitting(false);
    }
  }

  const displayedGuides = matched || guides;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
      <Breadcrumbs
        backTo="/"
        backLabel="Back Home"
        items={[
          { label: 'Home', to: '/' },
          { label: 'Guides' },
        ]}
      />

      <div className="text-center max-w-2xl mx-auto space-y-3">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-terracotta">
          <Sparkles className="w-3.5 h-3.5" /> Local Expertise
        </span>
        <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-ink">
          Guide Matching & Inquiry
        </h1>
        <p className="text-sm sm:text-base text-stone-muted leading-relaxed">
          Weighted matching scores each guide on region familiarity, activity specialization, traveler ratings, and budget compatibility.
        </p>
      </div>

      {/* Compact Track Your Request Card (no private info exposed) */}
      <section className="bg-white border border-hairline rounded-[24px] p-5 sm:p-7 shadow-soft space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-serif text-2xl font-semibold text-ink">Track Your Request</h2>
            <p className="text-xs sm:text-sm text-stone-muted">
              Enter your <span className="font-mono font-semibold text-pine">EXP-…</span> code to check progress without signing in. No personal details are shown.
            </p>
          </div>

          <form onSubmit={handleTrackSubmit} className="flex flex-col sm:flex-row gap-2.5 w-full lg:w-auto">
            <div className="relative flex-1 sm:w-64">
              <Search className="w-4 h-4 text-stone-muted absolute left-3.5 top-3.5" aria-hidden="true" />
              <input
                type="text"
                value={trackInput}
                onChange={(e) => setTrackInput(e.target.value)}
                placeholder="e.g. EXP-78923411"
                aria-label="Tracking ID"
                className="w-full min-h-[44px] rounded-full bg-sand border border-hairline pl-10 pr-4 text-sm text-ink font-mono uppercase placeholder:normal-case placeholder:font-sans focus:outline-none focus:border-pine"
              />
            </div>
            <button
              type="submit"
              disabled={trackLoading}
              className="min-h-[44px] px-6 rounded-full bg-pine hover:bg-terracotta disabled:opacity-60 text-sand text-sm font-semibold transition shrink-0"
            >
              {trackLoading ? 'Checking…' : 'Check Status'}
            </button>
          </form>
        </div>

        {trackError && (
          <div role="alert" className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-xs sm:text-sm text-rose-800 flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{trackError}</span>
          </div>
        )}

        {trackResult && (
          <div className="bg-sand border border-hairline rounded-2xl p-5 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="space-y-0.5">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-muted block">
                  Tracking Code
                </span>
                <span className="font-mono text-base font-bold text-pine">{trackResult.tracking_id}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                <span className="px-3 py-1 rounded-full bg-white border border-hairline font-medium text-ink">
                  {trackResult.destination}
                </span>
                <span className="px-3 py-1 rounded-full bg-sage text-pine font-medium">
                  {trackResult.activity}
                </span>
                {trackResult.assigned_guide_name && (
                  <span className="px-3 py-1 rounded-full bg-terracotta-soft text-terracotta-hover font-semibold">
                    Guide: {trackResult.assigned_guide_name}
                  </span>
                )}
              </div>
            </div>

            {/* 4-Step Visual Progress Bar */}
            <div className="grid grid-cols-4 gap-2">
              {TRACK_STEPS.map((label, idx) => {
                const activeIdx = getActiveStep(trackResult);
                const done = idx <= activeIdx;
                return (
                  <div key={label} className="space-y-2 text-center">
                    <div
                      className={`h-2 rounded-full transition-colors ${done ? 'bg-terracotta' : 'bg-hairline'
                        }`}
                    />
                    <span
                      className={`block text-[11px] sm:text-xs font-medium leading-tight ${done ? 'text-pine font-semibold' : 'text-stone-muted'
                        }`}
                    >
                      {label}
                    </span>
                  </div>
                );
              })}
            </div>

            <p className="text-[11px] text-stone-muted">
              Request sent on {new Date(trackResult.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}.
            </p>
          </div>
        )}
      </section>

      {/* Match Engine Bar */}
      <form
        id="match-form"
        onSubmit={handleRunMatch}
        className="bg-pine text-sand rounded-[24px] p-6 sm:p-8 shadow-elevated grid grid-cols-1 md:grid-cols-12 gap-4 items-end scroll-mt-24"
      >
        <label className="md:col-span-3 space-y-1.5 text-xs">
          <span className="text-sand/75 font-medium">Destination</span>
          <input
            type="text"
            value={matchForm.destination}
            onChange={(e) => setMatchForm({ ...matchForm, destination: e.target.value })}
            className="w-full rounded-xl bg-sand/10 border border-sand/20 px-3.5 py-2.5 text-sand placeholder:text-sand/50 focus:outline-none focus:border-terracotta"
            placeholder="Manali, Goa, Rishikesh"
          />
        </label>

        <label className="md:col-span-3 space-y-1.5 text-xs">
          <span className="text-sand/75 font-medium">Preferred Activity</span>
          <select
            value={matchForm.preferredActivities}
            onChange={(e) => setMatchForm({ ...matchForm, preferredActivities: e.target.value })}
            className="w-full rounded-xl bg-pine-deep border border-sand/20 px-3.5 py-2.5 text-sand focus:outline-none focus:border-terracotta"
          >
            <option value="Trekking">Trekking</option>
            <option value="Scuba Diving">Scuba Diving</option>
            <option value="Rafting">Rafting</option>
            <option value="Bungee Jumping">Bungee Jumping</option>
            <option value="Paragliding">Paragliding</option>
            <option value="Camping">Camping</option>
          </select>
        </label>

        <label className="md:col-span-2 space-y-1.5 text-xs">
          <span className="text-sand/75 font-medium">Budget (₹)</span>
          <input
            type="number"
            min="2000"
            step="1000"
            value={matchForm.budget}
            onChange={(e) => setMatchForm({ ...matchForm, budget: e.target.value })}
            className="w-full rounded-xl bg-sand/10 border border-sand/20 px-3.5 py-2.5 text-sand focus:outline-none focus:border-terracotta"
          />
        </label>

        <label className="md:col-span-2 space-y-1.5 text-xs">
          <span className="text-sand/75 font-medium">Travelers</span>
          <input
            type="number"
            min="1"
            max="20"
            value={matchForm.travelersCount}
            onChange={(e) => setMatchForm({ ...matchForm, travelersCount: e.target.value })}
            className="w-full rounded-xl bg-sand/10 border border-sand/20 px-3.5 py-2.5 text-sand focus:outline-none focus:border-terracotta"
          />
        </label>

        <button
          type="submit"
          disabled={matching}
          className="md:col-span-2 py-2.5 rounded-full bg-terracotta hover:bg-terracotta-hover text-white text-xs font-semibold h-[42px] transition"
        >
          {matching ? 'Matching…' : 'Rank Guides'}
        </button>
      </form>

      {/* Two-column Guide Directory + Inquiry Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 bg-white border border-hairline rounded-[24px] p-6 sm:p-7 shadow-soft">
          {receipt ? (
            <div className="space-y-4 text-center py-6">
              <div className="w-12 h-12 rounded-full bg-sage text-pine flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h2 className="font-serif text-2xl font-semibold text-ink">Request Logged</h2>
              <p className="text-xs text-stone-muted">Keep this server-generated tracking reference:</p>
              <div className="bg-sand border border-hairline rounded-2xl py-3.5 px-4 font-bold text-pine text-lg">
                {receipt.reference_id}
              </div>
              <button
                type="button"
                onClick={() => setReceipt(null)}
                className="px-5 py-2 rounded-full bg-pine text-sand text-xs font-semibold"
              >
                New Inquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleInquiry} className="space-y-4 text-xs">
              <h2 className="font-serif text-2xl font-semibold text-ink">Send Guide Inquiry</h2>
              {error && <p className="text-rose-700 bg-rose-50 border border-rose-200 rounded-xl p-3">{error}</p>}
              <label className="block space-y-1.5">
                <span className="font-semibold text-ink">Full Name *</span>
                <input
                  type="text"
                  required
                  value={inquiryForm.name}
                  onChange={(e) => setInquiryForm({ ...inquiryForm, name: e.target.value })}
                  className="w-full rounded-xl bg-sand border border-hairline px-3.5 py-2.5 focus:outline-none focus:border-pine"
                />
              </label>
              <label className="block space-y-1.5">
                <span className="font-semibold text-ink">Email Address *</span>
                <input
                  type="email"
                  required
                  value={inquiryForm.email}
                  onChange={(e) => setInquiryForm({ ...inquiryForm, email: e.target.value })}
                  className="w-full rounded-xl bg-sand border border-hairline px-3.5 py-2.5 focus:outline-none focus:border-pine"
                />
              </label>
              <label className="block space-y-1.5">
                <span className="font-semibold text-ink">Phone</span>
                <input
                  type="text"
                  value={inquiryForm.phone}
                  onChange={(e) => setInquiryForm({ ...inquiryForm, phone: e.target.value })}
                  className="w-full rounded-xl bg-sand border border-hairline px-3.5 py-2.5 focus:outline-none focus:border-pine"
                />
              </label>
              <label className="block space-y-1.5">
                <span className="font-semibold text-ink">Message *</span>
                <textarea
                  rows={4}
                  required
                  value={inquiryForm.message}
                  onChange={(e) => setInquiryForm({ ...inquiryForm, message: e.target.value })}
                  placeholder="Share preferred dates, group size, and questions…"
                  className="w-full rounded-xl bg-sand border border-hairline px-3.5 py-2.5 focus:outline-none focus:border-pine resize-none"
                />
              </label>
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 rounded-full bg-terracotta hover:bg-terracotta-hover text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition"
              >
                <Send className="w-4 h-4" />
                {submitting ? 'Sending…' : 'Submit Inquiry'}
              </button>
            </form>
          )}
        </div>

        <div className="lg:col-span-7 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="w-4 h-4 text-stone-muted absolute left-3.5 top-3" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setMatched(null);
                }}
                placeholder="Search by guide name or region…"
                className="w-full bg-white border border-hairline rounded-full pl-10 pr-4 py-2.5 text-xs focus:outline-none focus:border-pine"
              />
            </div>
            {matched && (
              <button
                type="button"
                onClick={() => setMatched(null)}
                className="text-xs font-semibold text-terracotta hover:underline"
              >
                Clear match scores
              </button>
            )}
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {[1, 2].map((n) => (
                <div key={n} className="h-64 bg-white border border-hairline rounded-[24px] animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {displayedGuides.map((g) => (
                <GuideCard
                  key={g.id}
                  guide={g}
                  highlightActivity={activityFilter}
                  onConnect={(guide) =>
                    setInquiryForm((prev) => ({
                      ...prev,
                      message: `Hi, I'd like to connect with ${guide.name} (${guide.location}) for ${matchForm.preferredActivities}.`,
                    }))
                  }
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
