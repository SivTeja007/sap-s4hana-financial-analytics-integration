import React, { useState, useEffect } from 'react';
import { 
  Trophy, 
  Play, 
  CheckCircle, 
  XCircle, 
  Award, 
  Zap, 
  ShieldCheck, 
  Clock, 
  Sparkles,
  ArrowRight,
  RotateCcw,
  Target
} from 'lucide-react';
import confetti from 'canvas-confetti';

const CHALLENGE_LEVELS = [
  {
    level: 1,
    title: 'Level 1: OAuth2 Authentication & Initial Ingestion',
    subtitle: 'Establish secure OData v4 handshake with SAP S/4HANA ERP',
    description: 'As an FDE, verify client credentials, obtain a valid OAuth2 bearer token, and extract 5 clean journal entries.',
    targetCount: 5,
    faultCondition: 'none',
    rewardXp: 150
  },
  {
    level: 2,
    title: 'Level 2: Field Mapping & Foreign Currency Conversion',
    subtitle: 'Normalize multi-currency ACDOCA entries into USD Star Schema',
    description: 'Process SAP records in EUR, GBP, and JPY. Ensure field mapping rules transform local currency amounts into USD correctly.',
    targetCount: 8,
    faultCondition: 'currency_mix',
    rewardXp: 250
  },
  {
    level: 3,
    title: 'Level 3: Resilience under Network Spikes & Rate Limits',
    subtitle: 'Handle HTTP 429 Rate Limiting with Exponential Backoff Retry',
    description: 'SAP S/4HANA system is emitting HTTP 429 Too Many Requests. Execute retry logic to ingest 10 records cleanly.',
    targetCount: 10,
    faultCondition: 'rate_limit',
    rewardXp: 350
  },
  {
    level: 4,
    title: 'Level 4: Dead Letter Queue (DLQ) & Reconciliation Audit',
    subtitle: 'Repair corrupted payload in DLQ and achieve 100% Hash Reconciliation',
    description: 'A corrupted SAP record enters the DLQ. Inspect, edit invalid JSON payload, replay to pipeline, and complete audit.',
    targetCount: 5,
    faultCondition: 'corrupt_payload',
    rewardXp: 450
  },
  {
    level: 5,
    title: 'Level 5: Month-End Financial Closing Peak Load',
    subtitle: 'High-Throughput ERP-to-Analytics Peak Ingestion Challenge',
    description: 'Simulate high-concurrency month-end closing burst. Ingest 20 financial records within 30 seconds with 0 data loss.',
    targetCount: 20,
    faultCondition: 'peak_load',
    rewardXp: 600
  }
];

export default function GamifiedSimulator({
  currentLevelIndex,
  setCurrentLevelIndex,
  score,
  setScore,
  onRunLevelTask,
  levelProgress,
  isLevelRunning,
  certifiedModalOpen,
  setCertifiedModalOpen
}) {
  const activeLevel = CHALLENGE_LEVELS[currentLevelIndex] || CHALLENGE_LEVELS[0];

  const handleCompleteLevel = () => {
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 }
    });
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto p-6">
      
      {/* Header Banner */}
      <div className="glass-card p-6 bg-gradient-to-r from-purple-950/40 via-indigo-950/40 to-gray-900 border-purple-500/30 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Trophy className="w-6 h-6 text-yellow-400" />
            <h1 className="text-2xl font-bold font-['Outfit'] text-white">
              Forward Deployed Engineer (FDE) Challenge Arena
            </h1>
            <span className="badge badge-purple">Gamified Simulation</span>
          </div>
          <p className="text-sm text-gray-300 mt-1">
            Solve real-world enterprise API integration scenarios. Earn XP, achieve SLA targets, and earn FDE Certification.
          </p>
        </div>

        <div className="flex items-center gap-4 bg-gray-900/80 px-4 py-2 rounded-xl border border-purple-500/20">
          <div className="text-right">
            <span className="text-[10px] text-gray-400 font-medium block">TOTAL EXPERIENCE</span>
            <span className="text-xl font-bold text-yellow-400 font-mono">{score} XP</span>
          </div>
          <Award className="w-8 h-8 text-yellow-400" />
        </div>
      </div>

      {/* Level Selection Roadmap Tabs */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {CHALLENGE_LEVELS.map((lvl, index) => {
          const isCurrent = index === currentLevelIndex;
          const isPassed = index < currentLevelIndex;
          return (
            <button
              key={lvl.level}
              onClick={() => setCurrentLevelIndex(index)}
              className={`p-3 rounded-xl border text-left transition-all relative ${
                isCurrent
                  ? 'bg-purple-900/40 border-purple-400 shadow-lg shadow-purple-500/20 ring-1 ring-purple-400'
                  : isPassed
                  ? 'bg-emerald-950/20 border-emerald-500/30 text-emerald-300'
                  : 'bg-gray-900/50 border-white/5 opacity-70 hover:opacity-100'
              }`}
            >
              <div className="flex items-center justify-between text-xs font-bold font-mono mb-1">
                <span>LVL 0{lvl.level}</span>
                {isPassed && <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />}
              </div>
              <p className="text-xs font-semibold text-gray-200 line-clamp-1">{lvl.title.split(':')[1]}</p>
              <span className="text-[10px] text-purple-300 mt-1 block font-mono">+{lvl.rewardXp} XP</span>
            </button>
          );
        })}
      </div>

      {/* Active Level Arena Card */}
      <div className="glass-card p-6 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <span className="badge badge-purple text-xs mb-1">Active Simulation Scenario</span>
            <h2 className="text-xl font-bold font-['Outfit'] text-white">{activeLevel.title}</h2>
            <p className="text-sm text-gray-400 mt-0.5">{activeLevel.subtitle}</p>
          </div>

          <button
            onClick={() => onRunLevelTask(activeLevel)}
            disabled={isLevelRunning}
            className="btn-primary bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 shadow-purple-600/30 text-sm px-6 py-2.5 disabled:opacity-50"
          >
            <Play className="w-4 h-4" />
            {isLevelRunning ? 'Executing Challenge Scenario...' : 'Launch Level Scenario'}
          </button>
        </div>

        <p className="text-sm text-gray-300 leading-relaxed bg-gray-900/60 p-4 rounded-xl border border-white/5">
          {activeLevel.description}
        </p>

        {/* Progress Tracker Bar */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-gray-400 font-mono">
            <span>Scenario Progression</span>
            <span>{levelProgress} / {activeLevel.targetCount} Verified Records</span>
          </div>

          <div className="w-full h-3 bg-gray-900 rounded-full overflow-hidden border border-white/10">
            <div
              className="h-full bg-gradient-to-r from-purple-500 to-indigo-400 transition-all duration-300"
              style={{ width: `${Math.min(100, (levelProgress / activeLevel.targetCount) * 100)}%` }}
            />
          </div>
        </div>

        {/* Level Objectives checklist */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
          <div className="p-3 bg-gray-900/60 border border-white/5 rounded-xl text-xs space-y-1">
            <div className="text-gray-400 font-medium">Target Ingestion</div>
            <div className="text-white font-bold font-mono">{activeLevel.targetCount} Valid Records</div>
          </div>

          <div className="p-3 bg-gray-900/60 border border-white/5 rounded-xl text-xs space-y-1">
            <div className="text-gray-400 font-medium">Fault Condition</div>
            <div className="text-amber-400 font-bold font-mono uppercase">{activeLevel.faultCondition}</div>
          </div>

          <div className="p-3 bg-gray-900/60 border border-white/5 rounded-xl text-xs space-y-1">
            <div className="text-gray-400 font-medium">Scenario Reward</div>
            <div className="text-purple-300 font-bold font-mono">+{activeLevel.rewardXp} XP</div>
          </div>
        </div>

        {currentLevelIndex === 4 && levelProgress >= 20 && (
          <div className="p-4 bg-emerald-950/40 border border-emerald-500/40 rounded-xl text-center space-y-2">
            <Sparkles className="w-6 h-6 text-emerald-400 mx-auto" />
            <h3 className="text-base font-bold text-emerald-300 font-['Outfit']">All 5 FDE Challenges Completed!</h3>
            <p className="text-xs text-emerald-200">You have demonstrated mastery in SAP S/4HANA OData Integration & Resilience engineering.</p>
            <button
              onClick={() => {
                handleCompleteLevel();
                setCertifiedModalOpen(true);
              }}
              className="btn-primary bg-emerald-600 hover:bg-emerald-700 text-xs py-2 px-5"
            >
              View Official FDE Certificate
            </button>
          </div>
        )}

      </div>

      {/* Certification Modal */}
      {certifiedModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-fade-in">
          <div className="glass-card max-w-lg w-full p-8 border-yellow-500/40 bg-gradient-to-b from-[#111827] to-[#0B0F17] text-center space-y-6 relative shadow-2xl">
            
            <div className="w-16 h-16 rounded-full bg-yellow-500/20 border border-yellow-500/40 flex items-center justify-center mx-auto text-yellow-400">
              <Trophy className="w-8 h-8" />
            </div>

            <div className="space-y-2">
              <span className="text-xs font-mono uppercase tracking-widest text-yellow-400 font-semibold">Official Credential</span>
              <h2 className="text-2xl font-bold font-['Outfit'] text-white">Certified Forward Deployed Engineer</h2>
              <p className="text-xs text-gray-400">Custom API Integration: SAP S/4HANA ERP & Financial Analytics Platform</p>
            </div>

            <div className="p-4 rounded-xl bg-gray-900/80 border border-white/10 text-left space-y-2 text-xs font-mono">
              <div className="flex justify-between">
                <span className="text-gray-400">Issued To:</span>
                <span className="text-white font-bold">Enterprise FDE Candidate</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Score Earned:</span>
                <span className="text-yellow-400 font-bold">{score} XP (100% Pass)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Validation Hash:</span>
                <span className="text-cyan-400">0xFDE_SAP_S4HANA_2026_CERT</span>
              </div>
            </div>

            <button
              onClick={() => setCertifiedModalOpen(false)}
              className="btn-primary w-full justify-center text-sm py-2.5"
            >
              Close Credential View
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
