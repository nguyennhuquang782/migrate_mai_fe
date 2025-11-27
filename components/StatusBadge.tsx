import React from 'react';
import { JobStatus } from '../types';
import { CheckCircle2, XCircle, Clock, Loader2 } from 'lucide-react';

export const StatusBadge: React.FC<{ status: JobStatus }> = ({ status }) => {
  switch (status) {
    case JobStatus.COMPLETED:
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-800">
          <CheckCircle2 className="h-3.5 w-3.5" />
          Completed
        </span>
      );
    case JobStatus.FAILED:
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-medium text-red-800">
          <XCircle className="h-3.5 w-3.5" />
          Failed
        </span>
      );
    case JobStatus.PROCESSING:
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-medium text-indigo-800">
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
          Processing
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-800">
          <Clock className="h-3.5 w-3.5" />
          Pending
        </span>
      );
  }
};