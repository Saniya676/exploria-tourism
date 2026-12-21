import React, { useState, useEffect } from 'react';
import { formatINRHourly } from '../../utils/currency';
import { guideService } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { Users, Star, CheckCircle } from 'lucide-react';

export default function ManageGuides() {
  const [guides, setGuides] = useState([]);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  useEffect(() => {
    fetchGuides();
  }, []);

  async function fetchGuides() {
    try {
      setLoading(true);
      const res = await guideService.getAll();
      if (res.success) setGuides(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-serif font-semibold text-ink">Manage Verified Local Guides</h1>
        <p className="text-xs text-stone-muted mt-1">Audit active local guides, locations, ratings, and rates.</p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs text-ink/80">
          <thead className="bg-sand text-stone-muted uppercase font-bold text-[10px]">
            <tr>
              <th className="p-3">Guide</th>
              <th className="p-3">Location</th>
              <th className="p-3">Experience</th>
              <th className="p-3">Rating</th>
              <th className="p-3">Hourly Rate</th>
              <th className="p-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-hairline">
            {guides.map((g) => (
              <tr key={g.id} className="hover:bg-sand">
                <td className="p-3 font-semibold text-ink flex items-center gap-3">
                  <img src={g.avatar} alt={g.name} className="w-8 h-8 rounded-full object-cover" />
                  <span>{g.name}</span>
                </td>
                <td className="p-3">{g.location}</td>
                <td className="p-3">{g.experience_years} Years</td>
                <td className="p-3 font-bold text-terracotta">{g.rating} ({g.reviews_count})</td>
                <td className="p-3 font-bold text-pine">{formatINRHourly(g.hourly_rate)}/hr</td>
                <td className="p-3">
                  <span className="text-[10px] font-extrabold text-pine bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/20">
                    APPROVED & ACTIVE
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
