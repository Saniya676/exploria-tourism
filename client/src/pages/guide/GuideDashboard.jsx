import React, { useState, useEffect } from 'react';
import { formatINR } from '../../utils/currency';
import { useAuth } from '../../context/AuthContext';
import { guideService, bookingService } from '../../services/api';
import { LayoutDashboard, MessageSquare, BookmarkCheck, Star, Award, CheckCircle } from 'lucide-react';

export default function GuideDashboard() {
  const { user, guideProfile } = useAuth();
  const [requests, setRequests] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchGuideData();
  }, []);

  async function fetchGuideData() {
    try {
      setLoading(true);
      const [rRes, bRes] = await Promise.all([
        guideService.getRequests(),
        bookingService.getGuideBookings()
      ]);
      if (rRes.success) setRequests(rRes.data);
      if (bRes.success) setBookings(bRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-serif font-semibold text-ink">Guide Portal – {user?.name}</h1>
        <p className="text-xs text-stone-muted mt-1">Manage tour requests, guest communication, and guide schedule.</p>
      </div>

      {/* Guide Stats Banner */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-sand p-5 rounded-2xl border border-hairline space-y-1">
          <span className="text-[10px] uppercase font-bold text-stone-muted">Guide Location</span>
          <p className="text-sm font-extrabold text-pine truncate">{guideProfile?.location || 'Not set'}</p>
        </div>

        <div className="bg-sand p-5 rounded-2xl border border-hairline space-y-1">
          <span className="text-[10px] uppercase font-bold text-stone-muted">Rating</span>
          <p className="text-xl font-black text-terracotta flex items-center gap-1">
            <Star className="w-4 h-4 fill-amber-400" /> {guideProfile?.rating || 5.0}
          </p>
        </div>

        <div className="bg-sand p-5 rounded-2xl border border-hairline space-y-1">
          <span className="text-[10px] uppercase font-bold text-stone-muted">Incoming Requests</span>
          <p className="text-2xl font-serif font-semibold text-ink">{requests.length}</p>
        </div>

        <div className="bg-sand p-5 rounded-2xl border border-hairline space-y-1">
          <span className="text-[10px] uppercase font-bold text-stone-muted">Assigned Bookings</span>
          <p className="text-2xl font-serif font-semibold text-ink">{bookings.length}</p>
        </div>
      </div>

      {/* Requests */}
      <div className="bg-sand p-6 rounded-3xl border border-hairline space-y-4">
        <h3 className="font-bold text-base text-ink">Incoming Tour Requests</h3>
        {requests.length === 0 ? (
          <p className="text-xs text-stone-muted py-4">No pending requests right now.</p>
        ) : (
          <div className="space-y-3">
            {requests.slice(0, 3).map((r) => (
              <div key={r.id} className="p-4 rounded-2xl bg-sand border border-hairline flex items-center justify-between text-xs">
                <div>
                  <h4 className="font-semibold text-ink">{r.user_name} ({r.destination})</h4>
                  <p className="text-stone-muted">{r.travel_dates} • {r.travelers_count} Person(s) • Budget: {formatINR(r.budget)}</p>
                </div>
                <span className="text-[10px] font-extrabold text-terracotta bg-amber-500/10 px-2.5 py-1 rounded-full">
                  {r.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
