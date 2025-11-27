import React, { useEffect, useState, useRef } from 'react';
import { apiService } from '../services/api';
import { MigrationJob, JobStatus as JobStatusEnum } from '../types';
import { StatusBadge } from '../components/StatusBadge';
import { Terminal, Clock, ArrowRight, CheckCircle2, AlertCircle } from 'lucide-react';
import { Button } from '../components/Button';

interface JobStatusProps {
  jobId: string;
  onClear: () => void;
}

export const JobStatus: React.FC<JobStatusProps> = ({ jobId, onClear }) => {
  const [job, setJob] = useState<MigrationJob | null>(null);
  const [error, setError] = useState<string | null>(null);
  // Use number for browser environment interval ID
  const pollingRef = useRef<number | null>(null);

  const fetchStatus = async () => {
    try {
      const data = await apiService.getJobStatus(jobId);
      setJob(data);
      
      // Stop polling if complete or failed
      if (data.status === JobStatusEnum.COMPLETED || data.status === JobStatusEnum.FAILED) {
        if (pollingRef.current) clearInterval(pollingRef.current);
      }
    } catch (err) {
      setError('Failed to fetch job status');
      if (pollingRef.current) clearInterval(pollingRef.current);
    }
  };

  useEffect(() => {
    fetchStatus();
    // Use window.setInterval to ensure it returns a number (browser API)
    pollingRef.current = window.setInterval(fetchStatus, 1500); // Poll every 1.5s

    return () => {
      if (pollingRef.current) clearInterval(pollingRef.current);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jobId]);

  if (error) {
    return (
      <div className="p-6 rounded-xl bg-red-50 border border-red-100 flex flex-col items-center text-center">
        <AlertCircle className="h-10 w-10 text-red-500 mb-2" />
        <h3 className="text-lg font-semibold text-red-900">Error Loading Job</h3>
        <p className="text-red-600 mb-4">{error}</p>
        <Button onClick={onClear} variant="secondary">Go Back</Button>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600 mb-4"></div>
        <p className="text-slate-500">Initializing connection to job {jobId}...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
         <h2 className="text-2xl font-bold text-slate-900">Migration In Progress</h2>
         <Button variant="secondary" onClick={onClear} disabled={job.status === JobStatusEnum.PROCESSING}>
           {job.status === JobStatusEnum.PROCESSING ? 'Running...' : 'Close Details'}
         </Button>
      </div>

      {/* Progress Card */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <span className="text-sm font-medium text-slate-500">Job ID:</span>
              <span className="font-mono text-sm bg-slate-100 px-2 py-0.5 rounded text-slate-700">{job.id}</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Clock className="h-4 w-4" />
              Started at {new Date(job.startedAt).toLocaleTimeString()}
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-sm font-medium text-slate-500">Status</p>
              <StatusBadge status={job.status} />
            </div>
            <div className="text-right">
              <p className="text-sm font-medium text-slate-500">Progress</p>
              <p className="text-2xl font-bold text-indigo-600">{job.progress}%</p>
            </div>
          </div>
        </div>

        {/* Visual Progress Bar */}
        <div className="h-2 bg-slate-100 w-full">
          <div 
            className={`h-full transition-all duration-500 ease-out ${
              job.status === JobStatusEnum.FAILED ? 'bg-red-500' : 'bg-indigo-600'
            }`}
            style={{ width: `${job.progress}%` }}
          ></div>
        </div>

        {/* Source/Dest Map */}
        <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-4 items-center justify-items-center bg-slate-50/50">
           <div className="text-center">
             <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Source</div>
             <div className="font-medium text-slate-900">{job.source || 'Unknown Source'}</div>
           </div>
           <ArrowRight className="h-5 w-5 text-slate-300 hidden md:block" />
           <div className="text-center">
             <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Destination</div>
             <div className="font-medium text-slate-900">{job.destination || 'Unknown Dest'}</div>
           </div>
        </div>
      </div>

      {/* Logs Console */}
      <div className="bg-slate-900 rounded-xl shadow-sm overflow-hidden flex flex-col h-64">
        <div className="bg-slate-800 px-4 py-2 flex items-center gap-2 border-b border-slate-700">
          <Terminal className="h-4 w-4 text-slate-400" />
          <span className="text-xs font-mono text-slate-300">Live Logs</span>
        </div>
        <div className="flex-1 p-4 overflow-y-auto font-mono text-sm space-y-1">
          {job.logs.map((log, index) => (
            <div key={index} className="text-slate-300 flex gap-3">
              <span className="text-slate-600 shrink-0">[{new Date().toLocaleTimeString()}]</span>
              <span>{log}</span>
            </div>
          ))}
          {job.status === JobStatusEnum.PROCESSING && (
             <div className="text-indigo-400 animate-pulse">_</div>
          )}
          {job.status === JobStatusEnum.COMPLETED && (
             <div className="text-emerald-400 font-bold mt-2">✨ MIGRATION SUCCESSFUL</div>
          )}
        </div>
      </div>
    </div>
  );
};