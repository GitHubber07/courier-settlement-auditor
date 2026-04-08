import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Send, CheckCircle2, XCircle, Clock } from 'lucide-react';

const API_BASE = 'http://localhost:5000/api';

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);

  const fetchNotifs = async () => {
    try {
      const res = await axios.get(`${API_BASE}/notifications`);
      setNotifications(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchNotifs();
    const interval = setInterval(fetchNotifs, 10000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-10 max-w-7xl mx-auto pb-20">
      <header className="flex items-center justify-between border-b border-white/10 pb-6">
        <div>
          <h2 className="text-5xl font-black text-white tracking-tighter drop-shadow-[0_0_15px_rgba(255,255,255,0.2)]">Transmission Log</h2>
          <p className="text-fuchsia-400 mt-2 font-bold tracking-widest uppercase text-xs">Webhook Dispatch Monitor</p>
        </div>
      </header>

      <div className="neo-card p-2 group">
        <div className="overflow-hidden rounded-2xl border border-white/10">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-black/80 text-gray-400 font-extrabold uppercase tracking-widest text-[10px] border-b border-white/10">
              <tr>
                <th className="px-8 py-6">AWB Number</th>
                <th className="px-8 py-6">Merchant ID</th>
                <th className="px-8 py-6">Discrepancy Trigger</th>
                <th className="px-8 py-6 text-center">Retries</th>
                <th className="px-8 py-6">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 bg-black/40">
              {notifications.map((n, index) => (
                <tr key={n._id} className="hover:bg-white/5 transition-colors animate-slideUp" style={{ animationDelay: `${index * 30}ms` }}>
                  <td className="px-8 py-6 font-black text-white tracking-wider">{n.awbNumber}</td>
                  <td className="px-8 py-6 font-mono text-xs text-fuchsia-400 bg-fuchsia-500/10 rounded-xl border border-fuchsia-500/20 w-max inline-block mt-4 mb-4 font-black">{n.merchantId}</td>
                  <td className="px-8 py-6">
                    <span className="px-4 py-2 rounded-xl text-xs font-black tracking-widest uppercase bg-red-500/20 text-red-400 border border-red-500/50 shadow-[0_0_15px_rgba(239,68,68,0.4)] truncate inline-block max-w-[250px]" title={n.discrepancyType}>
                      {n.discrepancyType}
                    </span>
                  </td>
                  <td className="px-8 py-6 text-center font-black text-2xl text-cyan-400 drop-shadow-[0_0_5px_rgba(6,182,212,0.5)]">{n.retries}</td>
                  <td className="px-8 py-6">
                    {n.status === 'SENT' ? (
                      <span className="text-cyan-400 flex items-center gap-2 font-black tracking-widest uppercase drop-shadow-[0_0_10px_rgba(6,182,212,0.6)]">
                        <div className="w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(6,182,212,1)]"></div> DELIVERED
                      </span>
                    ) : n.status === 'FAILED' ? (
                      <span className="text-red-500 flex items-center gap-2 font-black tracking-widest uppercase drop-shadow-[0_0_10px_rgba(239,68,68,0.6)]">
                        <div className="w-2 h-2 rounded-full bg-red-500 shadow-[0_0_8px_rgba(239,68,68,1)] animate-pulse"></div> ERROR
                      </span>
                    ) : (
                      <span className="text-yellow-400 flex items-center gap-2 font-black tracking-widest uppercase drop-shadow-[0_0_10px_rgba(234,179,8,0.6)]">
                        <Clock size={16} className="animate-spin"/> QUEUED
                      </span>
                    )}
                  </td>
                </tr>
              ))}
              {notifications.length === 0 && (
                <tr><td colSpan="5" className="px-8 py-16 text-center text-gray-500 font-bold uppercase tracking-widest">No webhook transmissions logged.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
