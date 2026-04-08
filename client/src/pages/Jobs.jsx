import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Play, Check, X, RefreshCw } from 'lucide-react';

const API_BASE = 'http://localhost:5000/api';

export default function Jobs() {
  const [jobs, setJobs] = useState([]);
  const [triggering, setTriggering] = useState(false);
  const [pendingBatches, setPendingBatches] = useState([]);
  const [selectedBatch, setSelectedBatch] = useState('');

  const fetchJobsAndBatches = async () => {
    try {
      const [jobsRes, batchesRes] = await Promise.all([
        axios.get(`${API_BASE}/jobs`),
        axios.get(`${API_BASE}/settlements/batches`)
      ]);
      setJobs(jobsRes.data);
      const pending = batchesRes.data.filter(b => b.pendingCount > 0);
      setPendingBatches(pending);
      // Auto select if only one exists and none currently selected
      if (pending.length === 1 && !selectedBatch) {
        setSelectedBatch(pending[0].batchId);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchJobsAndBatches();
    const interval = setInterval(fetchJobsAndBatches, 10000);
    return () => clearInterval(interval);
  }, [selectedBatch]); // add selectedBatch to deps if needed, though fetch shouldn't reset it directly unless it mounts

  const handleTrigger = async () => {
    setTriggering(true);
    try {
      await axios.post(`${API_BASE}/jobs/trigger`, { batchId: selectedBatch || null });
      fetchJobsAndBatches();
    } catch (err) {
      alert('Failed to trigger job');
    } finally {
      setTriggering(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
  };

  return (
    <div className="space-y-10 max-w-7xl mx-auto pb-20">
      <div className="flex flex-col md:flex-row justify-between md:items-end gap-6">
        <div>
          <h2 className="text-5xl font-black text-white tracking-tighter drop-shadow-[0_0_15px_rgba(255,255,255,0.2)]">Reconciliation Queue</h2>
          <p className="text-fuchsia-400 mt-2 font-bold tracking-widest uppercase text-xs">Execute & Monitor Operations</p>
        </div>
        <div className="flex items-center gap-6">
          {pendingBatches.length > 0 && (
            <select
              value={selectedBatch}
              onChange={(e) => setSelectedBatch(e.target.value)}
              className="bg-black/60 border border-fuchsia-500/50 text-fuchsia-300 px-5 py-4 rounded-xl font-black uppercase tracking-widest outline-none shadow-[0_0_15px_rgba(236,72,153,0.3)] cursor-pointer focus:border-cyan-500 transition-colors"
            >
              <option value="">ALL CLUSTERS</option>
              {pendingBatches.map(b => (
                <option key={b.batchId} value={b.batchId}>{b.batchId} ({b.pendingCount} HOLD)</option>
              ))}
            </select>
          )}
          <button 
            onClick={handleTrigger}
            disabled={triggering}
            className="neo-button"
          >
            {triggering ? (
               <span className="flex items-center gap-3"><RefreshCw className="animate-spin" size={20}/> EXECUTING...</span>
            ) : (
               <span className="flex items-center gap-3"><Play size={20}/> INITIATE SEQUENCE</span>
            )}
          </button>
        </div>
      </div>

      <div className="neo-card p-2 group">
        <div className="overflow-hidden rounded-2xl border border-white/10">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-black/80 text-gray-400 font-extrabold uppercase tracking-widest text-[10px] border-b border-white/10">
              <tr>
                <th className="px-8 py-6">Operation ID</th>
                <th className="px-8 py-6">Start Sequence (IST)</th>
                <th className="px-8 py-6">End Sequence</th>
                <th className="px-8 py-6 text-center">Data Processed</th>
                <th className="px-8 py-6 text-center">Anomalies Detected</th>
                <th className="px-8 py-6">Status Log</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 bg-black/40">
              {jobs.map((job, index) => (
                <tr key={job._id} className="hover:bg-white/5 transition-colors animate-slideUp" style={{ animationDelay: `${index * 50}ms` }}>
                  <td className="px-8 py-6 font-mono text-xs text-fuchsia-400 bg-fuchsia-500/10 rounded-xl border border-fuchsia-500/20 w-max inline-block mt-4 mb-4 font-black">{job.jobId.split('-')[0]}</td>
                  <td className="px-8 py-6 font-black text-white">{formatDate(job.startTime)}</td>
                  <td className="px-8 py-6 text-gray-500 font-bold">{formatDate(job.endTime)}</td>
                  <td className="px-8 py-6 text-center font-black text-2xl text-cyan-400 drop-shadow-[0_0_5px_rgba(6,182,212,0.5)]">{job.recordsProcessed}</td>
                  <td className="px-8 py-6 text-center">
                    <span className={`px-4 py-2 rounded-xl text-xs font-black tracking-widest uppercase ${job.discrepanciesFound > 0 ? 'bg-red-500/20 text-red-400 border border-red-500/50 shadow-[0_0_15px_rgba(239,68,68,0.4)]' : 'bg-white/5 text-gray-500 border border-white/10'}`}>
                      {job.discrepanciesFound}
                    </span>
                  </td>
                  <td className="px-8 py-6">
                    {job.status === 'SUCCESS' ? (
                      <span className="text-cyan-400 flex items-center gap-2 font-black tracking-widest uppercase drop-shadow-[0_0_10px_rgba(6,182,212,0.6)]">
                         <div className="w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(6,182,212,1)]"></div> SUCCESS
                      </span>
                    ) : job.status === 'FAILED' ? (
                      <span className="text-red-500 flex items-center gap-2 font-black tracking-widest uppercase drop-shadow-[0_0_10px_rgba(239,68,68,0.6)]">
                         <div className="w-2 h-2 rounded-full bg-red-500 shadow-[0_0_8px_rgba(239,68,68,1)] animate-pulse"></div> ERROR
                      </span>
                    ) : (
                      <span className="text-fuchsia-400 flex items-center gap-2 font-black tracking-widest uppercase drop-shadow-[0_0_10px_rgba(236,72,153,0.6)]">
                         <RefreshCw size={16} className="animate-spin"/> ACTIVE
                      </span>
                    )}
                  </td>
                </tr>
              ))}
              {jobs.length === 0 && (
                <tr><td colSpan="6" className="px-8 py-16 text-center text-gray-500 font-bold tracking-widest uppercase">No internal operations logged yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
