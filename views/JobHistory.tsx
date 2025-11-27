import React, { useEffect, useState } from 'react';
import { apiService } from '../services/api';
import { MigrationJob, JobStatus } from '../types';
import { StatusBadge } from '../components/StatusBadge';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Search } from 'lucide-react';
import { Input } from '../components/Input';

export const JobHistory: React.FC = () => {
  const [jobs, setJobs] = useState<MigrationJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    const loadHistory = async () => {
      try {
        const data = await apiService.getHistory();
        setJobs(data);
      } catch (e) {
        console.error("Failed to load history", e);
      } finally {
        setLoading(false);
      }
    };
    loadHistory();
  }, []);

  // Compute Stats for Chart
  const stats = [
    { name: 'Completed', value: jobs.filter(j => j.status === JobStatus.COMPLETED).length, color: '#10b981' },
    { name: 'Failed', value: jobs.filter(j => j.status === JobStatus.FAILED).length, color: '#ef4444' },
    { name: 'Processing', value: jobs.filter(j => j.status === JobStatus.PROCESSING).length, color: '#6366f1' },
  ];

  const filteredJobs = jobs.filter(j => 
    j.id.toLowerCase().includes(filter.toLowerCase()) || 
    j.source?.toLowerCase().includes(filter.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-slate-900">Job History</h2>

      {/* Stats Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-slate-200">
           <h3 className="text-sm font-semibold text-slate-500 mb-4 uppercase tracking-wider">Performance Overview</h3>
           <div className="h-64 w-full">
             <ResponsiveContainer width="100%" height="100%">
               <BarChart data={stats}>
                 <XAxis dataKey="name" axisLine={false} tickLine={false} />
                 <YAxis axisLine={false} tickLine={false} allowDecimals={false} />
                 <Tooltip cursor={{fill: 'transparent'}} />
                 <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                    {stats.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                 </Bar>
               </BarChart>
             </ResponsiveContainer>
           </div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex flex-col justify-center">
            <div className="text-center">
               <span className="block text-5xl font-bold text-slate-900 mb-2">{jobs.length}</span>
               <span className="text-slate-500 font-medium">Total Jobs Run</span>
            </div>
            <div className="mt-8 space-y-3">
               <div className="flex justify-between text-sm">
                 <span className="text-slate-500">Success Rate</span>
                 <span className="font-bold text-emerald-600">
                   {jobs.length > 0 ? Math.round((stats[0].value / jobs.length) * 100) : 0}%
                 </span>
               </div>
               <div className="w-full bg-slate-100 rounded-full h-2">
                 <div className="bg-emerald-500 h-2 rounded-full" style={{ width: `${jobs.length > 0 ? (stats[0].value / jobs.length) * 100 : 0}%` }}></div>
               </div>
            </div>
        </div>
      </div>

      {/* List Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div className="relative max-w-sm w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search by Job ID or Source..." 
              className="pl-9 w-full rounded-lg border-slate-300 text-sm py-2 focus:ring-indigo-500 focus:border-indigo-500"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            />
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Job ID</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Details</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Time</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-slate-200">
              {loading ? (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-slate-500">
                    <div className="flex justify-center mb-2">
                      <div className="animate-spin h-5 w-5 border-2 border-indigo-600 border-t-transparent rounded-full"></div>
                    </div>
                    Loading records...
                  </td>
                </tr>
              ) : filteredJobs.length === 0 ? (
                <tr>
                   <td colSpan={4} className="px-6 py-12 text-center text-slate-500">No jobs found.</td>
                </tr>
              ) : (
                filteredJobs.map((job) => (
                  <tr key={job.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-slate-900">{job.id}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <StatusBadge status={job.status} />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                      {job.source} <span className="text-slate-400">→</span> {job.destination}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                      {new Date(job.startedAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};