import React, { useState } from 'react';
import { apiService } from '../services/api';
import { Button } from '../components/Button';
import { JobStatus } from './JobStatus';
import { Play, Settings2, Database, ShieldAlert } from 'lucide-react';

export const MigrationDashboard: React.FC = () => {
  const [activeJobId, setActiveJobId] = useState<string | null>(null);
  const [starting, setStarting] = useState(false);

  const handleStart = async () => {
    setStarting(true);
    try {
      const response = await apiService.startMigration();
      setActiveJobId(response.job_id);
    } catch (e) {
      alert("Failed to start migration job");
    } finally {
      setStarting(false);
    }
  };

  if (activeJobId) {
    return <JobStatus jobId={activeJobId} onClear={() => setActiveJobId(null)} />;
  }

  return (
    <div className="space-y-8">
      <div className="flex items-end justify-between">
        <div>
           <h2 className="text-2xl font-bold text-slate-900">Overview</h2>
           <p className="text-slate-500 mt-1">Manage and initiate new data migration tasks.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Main Action Card */}
        <div className="bg-gradient-to-br from-indigo-600 to-violet-700 rounded-2xl shadow-xl p-8 text-white relative overflow-hidden">
           <div className="absolute top-0 right-0 p-12 opacity-10">
              <Database className="w-48 h-48" />
           </div>
           
           <h3 className="text-2xl font-bold mb-2 relative z-10">New Migration</h3>
           <p className="text-indigo-100 mb-8 max-w-sm relative z-10">
             Start a new data transfer job from legacy systems to the cloud warehouse.
           </p>

           <div className="space-y-4 relative z-10">
             <div className="flex items-center gap-3 text-sm text-indigo-100 bg-white/10 p-3 rounded-lg backdrop-blur-sm">
                <Settings2 className="h-4 w-4" />
                <span>Config: <strong>Standard Production Profile</strong></span>
             </div>
             <Button 
                onClick={handleStart} 
                isLoading={starting}
                className="w-full bg-white text-indigo-700 hover:bg-indigo-50 border-transparent shadow-lg"
             >
                <Play className="h-4 w-4 mr-2" fill="currentColor" />
                Start Migration Job
             </Button>
           </div>
        </div>

        {/* Status Summary Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 flex flex-col justify-between">
           <div>
             <h3 className="text-lg font-semibold text-slate-900 mb-4">System Status</h3>
             <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-emerald-50 rounded-lg border border-emerald-100">
                   <div className="flex items-center gap-3">
                     <div className="h-2 w-2 rounded-full bg-emerald-500"></div>
                     <span className="text-sm font-medium text-emerald-900">API Gateway</span>
                   </div>
                   <span className="text-xs font-bold text-emerald-700">OPERATIONAL</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-emerald-50 rounded-lg border border-emerald-100">
                   <div className="flex items-center gap-3">
                     <div className="h-2 w-2 rounded-full bg-emerald-500"></div>
                     <span className="text-sm font-medium text-emerald-900">Database Source</span>
                   </div>
                   <span className="text-xs font-bold text-emerald-700">CONNECTED</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-100">
                   <div className="flex items-center gap-3">
                     <div className="h-2 w-2 rounded-full bg-slate-400"></div>
                     <span className="text-sm font-medium text-slate-600">Scheduler</span>
                   </div>
                   <span className="text-xs font-bold text-slate-500">IDLE</span>
                </div>
             </div>
           </div>
           
           <div className="mt-6 pt-6 border-t border-slate-100 text-xs text-slate-400 flex items-center gap-2">
              <ShieldAlert className="h-4 w-4" />
              <span>Last incident: 42 days ago (Network timeout)</span>
           </div>
        </div>
      </div>
    </div>
  );
};