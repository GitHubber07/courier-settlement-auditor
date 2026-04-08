import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { AlertTriangle, CheckCircle, Clock } from 'lucide-react';

const API_BASE = 'http://localhost:5000/api';

export default function Settlements() {
  const [settlements, setSettlements] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedRecord, setSelectedRecord] = useState(null);

  const fetchSettlements = async () => {
    try {
      const url = statusFilter ? `${API_BASE}/settlements?status=${statusFilter}` : `${API_BASE}/settlements`;
      const res = await axios.get(url);
      setSettlements(res.data);
    } catch (err) {
      console.error('Failed to fetch settlements', err);
    }
  };

  useEffect(() => {
    fetchSettlements();
  }, [statusFilter]);

  const tabs = [
    { label: 'All Records', value: '' },
    { label: 'Pending Review', value: 'PENDING_REVIEW' },
    { label: 'Discrepancies', value: 'DISCREPANCY' },
    { label: 'Matched', value: 'MATCHED' },
  ];

  const getStatusBadge = (status) => {
    switch (status) {
      case 'MATCHED': return <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1 w-max"><CheckCircle size={14}/> Matched</span>;
      case 'DISCREPANCY': return <span className="bg-red-100 text-red-700 px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1 w-max"><AlertTriangle size={14}/> Discrepancy</span>;
      case 'PENDING_REVIEW': default: return <span className="bg-yellow-100 text-yellow-700 px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1 w-max"><Clock size={14}/> Pending</span>;
    }
  };

  return (
    <div className="space-y-10 max-w-7xl mx-auto pb-20">
      <header className="flex items-center justify-between">
        <div>
          <h2 className="text-5xl font-black text-white tracking-tighter drop-shadow-[0_0_15px_rgba(255,255,255,0.2)]">Settlement Archive</h2>
          <p className="text-fuchsia-400 mt-2 font-bold tracking-widest uppercase text-xs">Verify Data Fidelity</p>
        </div>
      </header>
      
      <div className="flex space-x-4 border-b border-white/10 pb-4">
        {tabs.map(tab => (
          <button
            key={tab.value}
            onClick={() => setStatusFilter(tab.value)}
            className={`px-6 py-3 text-sm font-black uppercase tracking-widest transition-all duration-300 relative rounded-xl ${statusFilter === tab.value ? 'bg-cyan-500 text-black shadow-[0_0_15px_rgba(6,182,212,0.6)]' : 'text-gray-400 hover:text-white hover:bg-white/5 border border-transparent'}`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="neo-card p-2 group">
        <div className="overflow-hidden rounded-2xl border border-white/10">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-black/80 text-gray-400 font-extrabold uppercase tracking-widest text-[10px] border-b border-white/10">
              <tr>
                <th className="px-8 py-6">AWB Number</th>
                <th className="px-8 py-6">Batch ID</th>
                <th className="px-8 py-6">Settled COD</th>
                <th className="px-8 py-6">Charged Weight</th>
                <th className="px-8 py-6">Status</th>
                <th className="px-8 py-6">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 bg-black/40">
              {settlements.map((s, index) => (
                <tr key={s._id} className="hover:bg-white/5 transition-colors group cursor-pointer" style={{ animationDelay: `${index * 50}ms` }} onClick={() => setSelectedRecord(s)}>
                  <td className="px-8 py-6 font-black text-white tracking-wider">{s.awbNumber}</td>
                  <td className="px-8 py-6 text-fuchsia-400 font-mono text-xs">{s.batchId}</td>
                  <td className="px-8 py-6 font-black text-cyan-400 text-lg">₹{s.settledCodAmount}</td>
                  <td className="px-8 py-6 text-gray-300 font-bold">{s.chargedWeight} kg</td>
                  <td className="px-8 py-6">{getStatusBadge(s.status)}</td>
                  <td className="px-8 py-6">
                    <button 
                      onClick={(e) => { e.stopPropagation(); setSelectedRecord(s); }}
                      className="text-white hover:text-black font-black tracking-widest text-[10px] uppercase bg-white/10 hover:bg-cyan-500 px-4 py-2 rounded-lg transition-all shadow-[0_0_10px_rgba(6,182,212,0)] hover:shadow-[0_0_15px_rgba(6,182,212,0.6)] border border-white/10 hover:border-cyan-500"
                    >
                      Audit
                    </button>
                  </td>
                </tr>
              ))}
              {settlements.length === 0 && (
                <tr><td colSpan="6" className="px-8 py-16 text-center text-gray-500 font-bold uppercase tracking-widest">No settlement records match your criteria.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedRecord && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-fadeIn" onClick={() => setSelectedRecord(null)}>
          <div className="neo-card w-full max-w-2xl overflow-hidden animate-slideUp border-2 border-fuchsia-500/50 shadow-[0_0_40px_rgba(236,72,153,0.3)] bg-gray-950" onClick={e => e.stopPropagation()}>
            {/* Modal Header */}
            <div className={`p-8 border-b ${selectedRecord.status === 'DISCREPANCY' ? 'bg-red-500/10 border-red-500/20' : 'bg-white/5 border-white/10'}`}>
              <div className="flex justify-between items-start">
                <div>
                  <div className="flex items-center gap-4 mb-2">
                    <h3 className="text-3xl font-black text-white">{selectedRecord.awbNumber}</h3>
                    {getStatusBadge(selectedRecord.status)}
                  </div>
                  <p className="text-cyan-400 text-xs font-bold tracking-widest uppercase font-mono">Cluster Ref: {selectedRecord.batchId}</p>
                </div>
                <button 
                  onClick={() => setSelectedRecord(null)} 
                  className="w-10 h-10 flex items-center justify-center rounded-xl bg-white/10 text-white hover:bg-fuchsia-500 hover:text-black transition-all"
                >
                  ✕
                </button>
              </div>
            </div>
            
            {/* Modal Body */}
            <div className="p-8">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 bg-black/60 rounded-2xl p-6 border border-white/10 mb-8 shadow-inner">
                <div>
                  <p className="text-gray-500 text-[10px] font-extrabold uppercase tracking-widest mb-1">Settled COD</p>
                  <p className="font-black text-2xl text-cyan-400 drop-shadow-[0_0_5px_rgba(6,182,212,0.5)]">₹{selectedRecord.settledCodAmount}</p>
                </div>
                <div>
                  <p className="text-gray-500 text-[10px] font-extrabold uppercase tracking-widest mb-1">Order Status</p>
                  <p className="font-black text-white tracking-widest">{selectedRecord.orderStatus}</p>
                </div>
                <div>
                  <p className="text-gray-500 text-[10px] font-extrabold uppercase tracking-widest mb-1">Charged Weight</p>
                  <p className="font-black text-white tracking-widest">{selectedRecord.chargedWeight} kg</p>
                </div>
                <div>
                  <p className="text-gray-500 text-[10px] font-extrabold uppercase tracking-widest mb-1">RTO Charge</p>
                  <p className={`font-black tracking-widest ${selectedRecord.rtoCharge > 0 ? 'text-red-500' : 'text-gray-400'}`}>
                    ₹{selectedRecord.rtoCharge}
                  </p>
                </div>
              </div>

              {selectedRecord.discrepancyDetails && selectedRecord.discrepancyDetails.length > 0 && (
                <div className="animate-slideUp" style={{animationDelay: '100ms'}}>
                  <h4 className="text-xs font-black text-white tracking-widest uppercase mb-4 flex items-center gap-3">
                    <span className="p-1.5 bg-red-500/20 text-red-500 rounded border border-red-500/50 shadow-[0_0_10px_rgba(239,68,68,0.3)]"><AlertTriangle size={14}/></span> ANOMALIES DETECTED
                  </h4>
                  <ul className="space-y-4">
                    {selectedRecord.discrepancyDetails.map((d, i) => (
                      <li key={i} className="bg-red-500/10 text-red-200 p-5 rounded-2xl border border-red-500/30 flex items-start gap-4">
                        <div className="mt-1 w-2 h-2 rounded-full bg-red-500 shadow-[0_0_10px_rgba(239,68,68,1)] animate-pulse shadow-brutal"></div>
                        <div>
                          <span className="font-black text-xs uppercase tracking-widest block mb-1 text-red-400">{d.type}</span>
                          <span className="text-white font-bold">{d.message}</span>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
            
            {/* Modal Footer */}
            <div className="p-6 border-t border-white/10 bg-black/40 flex justify-end">
              <button 
                onClick={() => setSelectedRecord(null)}
                className="bg-white hover:bg-gray-200 text-black px-8 py-3 rounded-xl font-black uppercase tracking-widest transition-colors shadow-[0_0_15px_rgba(255,255,255,0.3)]"
              >
                CLOSE TERMINAL
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
