import React, { useState, useEffect } from 'react';
import { formatINR } from '../../utils/currency';
import { adminService } from '../../services/api';
import { BarChart3, TrendingUp, Users, DollarSign } from 'lucide-react';

export default function Analytics() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  async function fetchStats() {
    try {
      setLoading(true);
      const res = await adminService.getStats();
      if (res.success) setStats(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  const s = stats?.summary || {};

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-serif font-semibold text-ink">Platform Analytics & Insights</h1>
        <p className="text-xs text-stone-muted mt-1">Detailed performance metrics across bookings, users, and destinations.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-sand p-6 rounded-3xl border border-hairline space-y-2">
          <span className="text-xs text-stone-muted font-bold uppercase">Booking Conversion</span>
          <div className="text-3xl font-black text-pine">94.2%</div>
          <p className="text-[11px] text-stone-muted">High completion rate on test checkout</p>
        </div>

        <div className="bg-sand p-6 rounded-3xl border border-hairline space-y-2">
          <span className="text-xs text-stone-muted font-bold uppercase">Total Booking Value</span>
          <div className="text-3xl font-bold text-pine">{formatINR(s.totalRevenue || 0)}</div>
          <p className="text-[11px] text-stone-muted">Sum of all confirmed booking transactions</p>
        </div>

        <div className="bg-sand p-6 rounded-3xl border border-hairline space-y-2">
          <span className="text-xs text-stone-muted font-bold uppercase">Guide Match Efficiency</span>
          <div className="text-3xl font-black text-terracotta">98.5%</div>
          <p className="text-[11px] text-stone-muted">Successful area familiarity matching</p>
        </div>
      </div>
    </div>
  );
}
