import React from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, FileSpreadsheet, Activity, Bell } from 'lucide-react';
import DashboardPage from './pages/Dashboard';
import SettlementsPage from './pages/Settlements';
import JobsPage from './pages/Jobs';
import NotificationsPage from './pages/Notifications';

function Sidebar() {
  const location = useLocation();
  
  const navItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Settlements', path: '/settlements', icon: FileSpreadsheet },
    { name: 'Reconciliation Jobs', path: '/jobs', icon: Activity },
    { name: 'Notifications', path: '/notifications', icon: Bell },
  ];

  return (
    <div className="w-72 bg-black/40 backdrop-blur-3xl shadow-[4px_0_24px_rgba(0,0,0,0.5)] min-h-screen flex flex-col border-r border-white/10 transition-all z-50 relative">
      <div className="p-8 flex items-center gap-4 border-b border-white/5">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-fuchsia-600 to-cyan-600 flex items-center justify-center shadow-[0_0_20px_rgba(236,72,153,0.5)]">
          <span className="text-white font-extrabold text-2xl tracking-tighter">CB</span>
        </div>
        <h1 className="text-2xl font-black text-white tracking-tight drop-shadow-[0_0_10px_rgba(255,255,255,0.3)]">
          CleverBooks
        </h1>
      </div>
      <nav className="p-6 space-y-3 mt-4 flex-1">
        <p className="px-3 text-[10px] font-black text-fuchsia-500 uppercase tracking-[0.2em] mb-6">Main System</p>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          return (
             <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-4 p-4 rounded-2xl font-bold transition-all duration-300 group ${
                isActive 
                  ? 'bg-gradient-to-r from-fuchsia-500/20 to-cyan-500/10 text-white border border-fuchsia-500/30 shadow-[0_0_15px_rgba(236,72,153,0.2)]' 
                  : 'text-gray-400 hover:bg-white/5 hover:text-white hover:border hover:border-white/10 border border-transparent'
              }`}
            >
              <Icon 
                size={20} 
                className={`transition-colors duration-300 ${isActive ? 'text-indigo-400' : 'text-gray-500 group-hover:text-indigo-400'}`} 
              />
              {item.name}
            </Link>
          );
        })}
      </nav>
      {/* Decorative footer element */}
      <div className="p-6 border-t border-[#262626]">
        <div className="bg-gradient-to-r from-[#1a1a1a] to-[#262626] p-4 rounded-xl border border-[#333]">
          <p className="text-xs text-gray-400 font-medium">Reconciliation Engine v1.0</p>
          <p className="text-[10px] text-gray-500 mt-1 flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.8)] animate-pulse"></span> Systems Operational</p>
        </div>
      </div>
    </div>
  );
}

function App() {
  return (
    <div className="flex min-h-screen font-sans selection:bg-fuchsia-500/30 selection:text-fuchsia-200 overflow-hidden text-gray-200">
      <Sidebar />
      <main className="flex-1 p-10 overflow-y-auto h-screen relative">
        {/* Intense neon background blooms */}
        <div className="absolute top-[-10%] right-[-5%] w-[600px] h-[600px] bg-fuchsia-600/20 rounded-full blur-[120px] -z-10 pointer-events-none animate-blob"></div>
        <div className="absolute bottom-[-10%] left-[10%] w-[500px] h-[500px] bg-cyan-600/20 rounded-full blur-[120px] -z-10 pointer-events-none animate-blob animation-delay-4000"></div>
        
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out fill-mode-both">
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/settlements" element={<SettlementsPage />} />
            <Route path="/jobs" element={<JobsPage />} />
            <Route path="/notifications" element={<NotificationsPage />} />
          </Routes>
        </div>
      </main>
    </div>
  );
}

export default App;
