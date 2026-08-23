import React from 'react';
import { 
  Activity, 
  Database, 
  CheckCircle2, 
  Gamepad2, 
  BookOpen, 
  ShieldCheck, 
  RefreshCw,
  Cpu,
  Award
} from 'lucide-react';

export default function Navbar({ 
  activeTab, 
  setActiveTab, 
  systemStatus, 
  tokenInfo, 
  score,
  dlqCount
}) {
  return (
    <header className="border-b border-[var(--border-color)] bg-[#090D16]/90 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo & Title */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#0A6ED1] to-[#38BDF8] flex items-center justify-center shadow-lg shadow-[#0A6ED1]/20">
              <Cpu className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-lg tracking-tight font-['Outfit'] text-white">
                  SAP S/4HANA
                </span>
                <span className="text-xs px-2 py-0.5 rounded bg-[#0A6ED1]/20 text-[#38BDF8] border border-[#0A6ED1]/40 font-mono font-medium">
                  OData v4
                </span>
                <span className="text-gray-400 text-xs">➔</span>
                <span className="font-semibold text-lg text-gray-200 font-['Outfit']">
                  FinAnalytics
                </span>
              </div>
              <p className="text-[11px] text-gray-400">
                Custom Enterprise API Integration & FDE Gamified Platform
              </p>
            </div>
          </div>

          {/* Center Navigation Tabs */}
          <nav className="flex items-center gap-1 bg-gray-900/60 p-1.5 rounded-xl border border-white/5">
            <button
              onClick={() => setActiveTab('workbench')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'workbench'
                  ? 'bg-[#0A6ED1] text-white shadow-md shadow-[#0A6ED1]/30'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Activity className="w-4 h-4" />
              Live Workbench
            </button>

            <button
              onClick={() => setActiveTab('reconciliation')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all relative ${
                activeTab === 'reconciliation'
                  ? 'bg-[#0A6ED1] text-white shadow-md shadow-[#0A6ED1]/30'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
              Reconciliation & DLQ
              {dlqCount > 0 && (
                <span className="ml-1 px-1.5 py-0.2 text-[10px] bg-rose-500 text-white rounded-full font-bold animate-pulse">
                  {dlqCount}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab('simulator')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'simulator'
                  ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md shadow-purple-600/30'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Gamepad2 className="w-4 h-4 text-purple-300" />
              FDE Challenge Arena
            </button>

            <button
              onClick={() => setActiveTab('curriculum')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'curriculum'
                  ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-md shadow-emerald-600/30'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <BookOpen className="w-4 h-4 text-emerald-300" />
              Curriculum (Parts A–F)
            </button>
          </nav>

          {/* Right Status Indicators */}
          <div className="flex items-center gap-3 text-xs">
            {/* System Health */}
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-gray-900/80 border border-white/10">
              <span className={systemStatus.circuitBreaker === 'CLOSED' ? 'pulse-dot' : 'pulse-dot-red'}></span>
              <span className="text-gray-300 font-medium">
                CB: <span className={systemStatus.circuitBreaker === 'CLOSED' ? 'text-emerald-400' : 'text-rose-400'}>{systemStatus.circuitBreaker}</span>
              </span>
            </div>

            {/* Score Pill */}
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-purple-900/30 border border-purple-500/30 text-purple-300 font-medium font-mono">
              <Award className="w-3.5 h-3.5 text-purple-400" />
              <span>Score: {score} XP</span>
            </div>
          </div>

        </div>
      </div>
    </header>
  );
}
