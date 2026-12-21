import React, { useState, useEffect } from 'react';
import { inquiryService } from '../../services/api';
import { MessageSquare, Clock } from 'lucide-react';

export default function MyInquiries() {
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchInquiries();
  }, []);

  async function fetchInquiries() {
    try {
      setLoading(true);
      const res = await inquiryService.getMy();
      if (res.success) setInquiries(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-serif font-semibold text-ink">My Travel Inquiries</h1>
        <p className="text-xs text-stone-muted mt-1">Track responses to your submitted inquiry reference IDs.</p>
      </div>

      {loading ? (
        <div className="h-40 bg-sand rounded-2xl animate-pulse" />
      ) : inquiries.length === 0 ? (
        <div className="bg-sand p-8 rounded-3xl text-center border border-hairline text-xs text-stone-muted">
          No travel inquiries submitted yet.
        </div>
      ) : (
        <div className="space-y-4">
          {inquiries.map((inq) => (
            <div key={inq.id} className="bg-sand p-6 rounded-3xl border border-hairline space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-hairline pb-3">
                <div>
                  <span className="text-xs font-bold text-terracotta">Reference ID: {inq.reference_id}</span>
                  <h3 className="font-bold text-sm text-ink mt-0.5">{inq.subject}</h3>
                </div>
                <span className="text-[10px] font-extrabold text-pine uppercase bg-sage px-3 py-1 rounded-full border border-sage-deep self-start">
                  Status: {inq.status}
                </span>
              </div>
              <p className="text-xs text-ink/80 leading-relaxed">{inq.message}</p>
              <div className="text-[10px] text-stone-muted pt-2 flex items-center gap-1">
                <Clock className="w-3 h-3" /> Submitted on {new Date(inq.created_at).toLocaleDateString()}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
