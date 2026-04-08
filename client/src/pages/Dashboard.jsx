import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { UploadCloud, AlertCircle, CheckCircle, Package } from 'lucide-react';

const API_BASE = 'http://localhost:5000/api';

export default function Dashboard() {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState('');
  const [stats, setStats] = useState({ count: 0, totalValue: 0, courierBreakdown: {} });
  const [batches, setBatches] = useState([]);

  const fetchStats = async () => {
    try {
      const res = await axios.get(`${API_BASE}/settlements/summary`);
      setStats(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchBatches = async () => {
    try {
      const res = await axios.get(`${API_BASE}/settlements/batches`);
      setBatches(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchStats();
    fetchBatches();
  }, []);

  const handleDeleteBatch = async (batchId) => {
    if (!window.confirm(`Are you sure you want to delete batch ${batchId}? This deletes all its records.`)) return;
    try {
      await axios.delete(`${API_BASE}/settlements/batches/${batchId}`);
      setMessage(`Successfully deleted batch ${batchId}`);
      fetchStats();
      fetchBatches();
    } catch (error) {
      setMessage(`Error: ${error.response?.data?.error || error.message}`);
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);
    setUploading(true);
    setMessage('');

    try {
      const res = await axios.post(`${API_BASE}/settlements/upload`, formData);
      setMessage(`Success: ${res.data.message}`);
      fetchStats();
      setFile(null);
    } catch (error) {
      setMessage(`Error: ${error.response?.data?.error || error.message}`);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-10 max-w-6xl mx-auto pb-20">
      <header className="flex items-center justify-between">
        <div>
          <h2 className="text-5xl font-black text-white tracking-tighter drop-shadow-[0_0_15px_rgba(255,255,255,0.2)]">Global Command</h2>
          <p className="text-cyan-400 mt-2 font-bold tracking-widest uppercase text-xs">Monitor Discrepancies // Real-Time System</p>
        </div>
      </header>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="neo-card p-8 flex flex-col justify-between group">
          <div className="flex justify-between items-start mb-8">
            <div className="p-4 bg-fuchsia-500 text-white rounded-2xl shadow-[0_0_20px_rgba(236,72,153,0.8)] group-hover:scale-110 transition-transform duration-300">
              <AlertCircle size={28} strokeWidth={2.5} />
            </div>
          </div>
          <div>
            <p className="text-xs text-fuchsia-400 font-extrabold uppercase tracking-widest mb-2 shadow-brutal-pink w-max bg-black px-2 py-1 relative -left-2">Active Conflicts</p>
            <div className="flex items-end gap-4 mt-6">
              <p className="text-7xl font-black tracking-tighter text-white drop-shadow-[0_0_10px_rgba(236,72,153,0.5)]">{stats.count}</p>
              <span className="text-xs font-black text-black bg-fuchsia-500 px-3 py-1.5 rounded-full mb-2 uppercase tracking-wider relative animate-pulse">Critical</span>
            </div>
          </div>
        </div>
        
        <div className="neo-card md:col-span-1 lg:col-span-2 p-8 group">
          <div className="flex items-center gap-5 mb-8 border-b border-white/10 pb-6">
            <div className="p-4 bg-cyan-500 text-white rounded-2xl shadow-[0_0_20px_rgba(6,182,212,0.8)]">
              <Package size={28} strokeWidth={2} />
            </div>
            <p className="text-xs text-cyan-400 font-extrabold uppercase tracking-widest bg-black px-2 py-1 shadow-brutal">Disputes by Vendor Interface</p>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mt-8">
            {Object.keys(stats.courierBreakdown).length === 0 && <span className="text-sm text-gray-500 font-bold uppercase">No active disputes</span>}
            {Object.entries(stats.courierBreakdown).map(([courier, count]) => (
              <div key={courier} className="p-5 bg-white/5 rounded-2xl border border-white/10 flex flex-col hover:bg-white/10 hover:border-cyan-500/50 transition-all shadow-[0_0_15px_rgba(0,0,0,0.5)]">
                <span className="uppercase text-[10px] font-black tracking-widest text-cyan-400 mb-3">{courier}</span>
                <span className="text-4xl font-black text-white">{count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Upload Section */}
      <div className="neo-card p-10 group">
        <div className="flex items-start justify-between mb-10">
          <div>
            <h3 className="text-3xl font-black text-white flex items-center gap-4">
              <span className="p-3 bg-fuchsia-500/20 text-fuchsia-400 rounded-2xl border border-fuchsia-500/30 shadow-[0_0_15px_rgba(236,72,153,0.3)]"><UploadCloud size={24} strokeWidth={2.5} /></span> 
              Data Ingestion
            </h3>
            <p className="text-gray-400 text-sm mt-4 font-medium max-w-lg">Drag and drop settlement clusters to initialize automated cross-referencing sequence.</p>
          </div>
        </div>
        
        <form onSubmit={handleUpload} className="space-y-8">
          <div className="relative group/dropzone">
            <input
              type="file"
              accept=".csv,.json"
              onChange={(e) => setFile(e.target.files[0])}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
            />
            <div className={`border-2 border-dashed rounded-3xl p-12 flex flex-col items-center justify-center transition-all duration-300 ${file ? 'border-cyan-500 bg-cyan-500/10 shadow-[inset_0_0_30px_rgba(6,182,212,0.2)]' : 'border-white/20 hover:border-fuchsia-500 hover:bg-fuchsia-500/5 hover:shadow-[inset_0_0_30px_rgba(236,72,153,0.1)]'}`}>
              <div className={`w-20 h-20 rounded-2xl flex items-center justify-center mb-6 transition-colors shadow-xl ${file ? 'bg-cyan-500 text-black' : 'bg-white/10 text-gray-400 group-hover/dropzone:bg-fuchsia-500 group-hover/dropzone:text-black'}`}>
                {file ? <CheckCircle size={36} /> : <UploadCloud size={36} />}
              </div>
              <p className="text-white font-black text-2xl tracking-tight">
                {file ? file.name : "DEPOSIT DATA CLUSTER"}
              </p>
              {!file && <p className="text-gray-500 font-bold uppercase tracking-widest text-[10px] mt-4">CSV Supported</p>}
            </div>
          </div>
          
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={!file || uploading}
              className="neo-button"
            >
              {uploading ? (
                <span className="flex items-center gap-3"><div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> INITIALIZING...</span>
              ) : (
                'ENGAGE RECONCILIATION ENGINE'
              )}
            </button>
          </div>
        </form>

        {/* Alert Messages */}
        <div className={`transition-all duration-300 overflow-hidden ${message ? 'max-h-24 mt-8 opacity-100' : 'max-h-0 mt-0 opacity-0'}`}>
          <div className={`p-5 rounded-2xl text-sm font-black tracking-wider uppercase flex items-center gap-4 ${message.startsWith('Error') ? 'bg-red-500/20 border-l-4 border-red-500 text-red-200' : 'bg-cyan-500/20 border-l-4 border-cyan-500 text-cyan-200 shadow-[0_0_20px_rgba(6,182,212,0.3)]'}`}>
            {message.startsWith('Error') ? <AlertCircle size={20}/> : <CheckCircle size={20}/>}
            {message}
          </div>
        </div>
      </div>

      {/* File Management Section */}
      {batches.length > 0 && (
        <div className="neo-card p-10 group">
          <div className="flex items-start justify-between mb-8">
            <div>
              <h3 className="text-3xl font-black text-white flex items-center gap-4">
                <span className="p-3 bg-cyan-500/20 text-cyan-400 rounded-2xl border border-cyan-500/30"><Package size={24} strokeWidth={2.5} /></span> 
                Active Clusters
              </h3>
            </div>
          </div>
          
          <div className="overflow-hidden rounded-2xl border border-white/10 shadow-[0_0_30px_rgba(0,0,0,0.5)]">
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead className="bg-black/80 text-gray-400 font-extrabold uppercase tracking-widest text-[10px] border-b border-white/10">
                <tr>
                  <th className="px-8 py-6">Reference ID</th>
                  <th className="px-8 py-6 text-center">Row Count</th>
                  <th className="px-8 py-6 text-center">Status</th>
                  <th className="px-8 py-6">Ingest Date</th>
                  <th className="px-8 py-6 text-right">Sequence</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 bg-black/40">
                {batches.map((b, index) => (
                  <tr key={b.batchId} className="hover:bg-white/5 transition-colors group animate-slideUp" style={{animationDelay: `${index*50}ms`}}>
                    <td className="px-8 py-6 font-mono font-black text-fuchsia-400">
                      <span className="border border-fuchsia-500/30 bg-fuchsia-500/10 px-3 py-1.5 rounded-lg">{b.batchId}</span>
                    </td>
                    <td className="px-8 py-6 text-center font-black text-3xl text-white">{b.count}</td>
                    <td className="px-8 py-6 text-center">
                      {b.pendingCount > 0 ? (
                        <span className="px-3 py-1.5 bg-yellow-500/20 text-yellow-300 rounded-lg text-xs font-black uppercase tracking-widest border border-yellow-500/30 shadow-[0_0_10px_rgba(234,179,8,0.2)]">
                          {b.pendingCount} HOLD
                        </span>
                      ) : (
                        <span className="px-3 py-1.5 bg-cyan-500/20 text-cyan-300 rounded-lg text-xs font-black uppercase tracking-widest border border-cyan-500/30 shadow-[0_0_10px_rgba(6,182,212,0.2)]">
                          CLEARED
                        </span>
                      )}
                    </td>
                    <td className="px-8 py-6 text-gray-500 font-bold font-mono text-xs uppercase">
                      {new Date(b.uploadDate).toLocaleString()}
                    </td>
                    <td className="px-8 py-6 text-right">
                      <button 
                        onClick={() => handleDeleteBatch(b.batchId)}
                        className="text-red-500 font-black tracking-widest text-[10px] uppercase hover:bg-red-500 hover:text-white px-4 py-2 rounded-lg transition-all border border-red-500/30 shadow-[0_0_10px_rgba(239,68,68,0.2)] hover:shadow-[0_0_20px_rgba(239,68,68,0.6)]"
                      >
                        PURGE
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
