import React from 'react';
import { CheckCircle2, Clock, XCircle, Award, Archive } from 'lucide-react';

const CONFIG = {
  CONFIRMED: {
    label: 'Confirmed',
    classes: 'bg-sage text-pine border-sage-deep',
    Icon: CheckCircle2,
  },
  PENDING: {
    label: 'Pending',
    classes: 'bg-amber-50 text-amber-900 border-amber-200',
    Icon: Clock,
  },
  CANCELLED: {
    label: 'Cancelled',
    classes: 'bg-rose-50 text-rose-800 border-rose-200',
    Icon: XCircle,
  },
  COMPLETED: {
    label: 'Completed',
    classes: 'bg-pine text-sand border-pine',
    Icon: Award,
  },
  IN_PROGRESS: {
    label: 'Reviewing',
    classes: 'bg-amber-50 text-amber-900 border-amber-200',
    Icon: Clock,
  },
  RESOLVED: {
    label: 'Resolved',
    classes: 'bg-sage text-pine border-sage-deep',
    Icon: CheckCircle2,
  },
  CLOSED: {
    label: 'Closed',
    classes: 'bg-sand text-stone-muted border-hairline',
    Icon: Archive,
  },
};

export default function StatusPill({ status }) {
  const entry = CONFIG[status] || {
    label: status || 'Pending',
    classes: 'bg-sand text-stone-muted border-hairline',
    Icon: Clock,
  };
  const Icon = entry.Icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-semibold whitespace-nowrap ${entry.classes}`}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{entry.label}</span>
    </span>
  );
}
