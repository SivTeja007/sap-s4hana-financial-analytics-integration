import React, { useState, useEffect } from 'react';
import { 
  Play, 
  Pause, 
  Zap, 
  AlertTriangle, 
  RefreshCw, 
  ArrowRight, 
  ShieldAlert, 
  TrendingUp, 
  DollarSign, 
  Layers, 
  CheckCircle,
  FileCode,
  Clock
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  CartesianGrid 
} from 'recharts';

export default function IntegrationWorkbench({
  sapStream,
  transformedStream,
  isStreaming,
  setIsStreaming,
  onGenerateSingle,
  financialMetrics,
  faults,
  setFaults,
  pipelineStats
}) {
  const latestSap = sapStream[0] || null;
  const latestAnalytics = transformedStream[0] || null;

  // Transform stream for Recharts timeline
  const chartData = transformedStream.slice(0, 15).reverse().map((item, i) => ({
    time: item.posting_timestamp ? item.posting_timestamp.substr(11, 8) : `T-${i}`,
    AmountUsd: item.normalized_amount_usd,
    Category: item.metric_category
  }));

  return (
    <div className="space-[#0B0F17] text-white p-6 space-y-6 max-w-7xl mx-auto">
      
      {/* Workbench Header & Stream Controllers */}
      <div className="glass-card p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold font-['Outfit'] text-white">
              SAP S/4HANA OData Integration Workbench
            </h1>
            <span className="badge badge-blue">Live Sandbox</span>
          </div>
          <p className="text-sm text-gray-400 mt-1">
            Real-time pipeline extracting SAP Universal Journal (ACDOCA) records into Unified Financial Analytics Schema
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsStreaming(!isStreaming)}
            className={`btn-primary ${isStreaming ? 'bg-amber-600 hover:bg-amber-700 shadow-amber-600/30' : ''}`}
          >
            {isStreaming ? (
              <>
                <Pause className="w-4 h-4" /> Pause Pipeline Stream
              </>
            ) : (
              <>
                <Play className="w-4 h-4" /> Start SAP OData Auto-Sync
              </>
            )}
          </button>

          <button
            onClick={onGenerateSingle}
            disabled={isStreaming}
            className="btn-secondary disabled:opacity-50"
          >
            <Zap className="w-4 h-4 text-cyan-400" />
            Emit Single Transaction
          </button>
        </div>
      </div>

      {/* Fault Injection & Controls Panel */}
      <div className="glass-card p-5 border-amber-500/20 bg-amber-950/10">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-400" />
            <h3 className="text-sm font-semibold text-amber-300 font-['Outfit']">
              FDE Resilience & Fault Injection Controls
            </h3>
          </div>
          <span className="text-xs text-gray-400">Toggle simulation conditions to test error handling & DLQ</span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <label className="flex items-center gap-2 p-2.5 rounded-lg bg-gray-900/60 border border-white/5 cursor-pointer hover:border-white/20 transition-all">
            <input
              type="checkbox"
              checked={faults.corruptDecimal}
              onChange={(e) => setFaults({ ...faults, corruptDecimal: e.target.checked })}
              className="rounded text-amber-500 focus:ring-amber-500 bg-gray-800 border-gray-700"
            />
            <div>
              <span className="text-xs font-medium text-gray-200 block">Payload Corruption</span>
              <span className="text-[10px] text-gray-400">Invalid Decimal &rarr; DLQ</span>
            </div>
          </label>

          <label className="flex items-center gap-2 p-2.5 rounded-lg bg-gray-900/60 border border-white/5 cursor-pointer hover:border-white/20 transition-all">
            <input
              type="checkbox"
              checked={faults.rateLimit}
              onChange={(e) => setFaults({ ...faults, rateLimit: e.target.checked })}
              className="rounded text-amber-500 focus:ring-amber-500 bg-gray-800 border-gray-700"
            />
            <div>
              <span className="text-xs font-medium text-gray-200 block">Rate Limiting Spike</span>
              <span className="text-[10px] text-gray-400">Triggers HTTP 429</span>
            </div>
          </label>

          <label className="flex items-center gap-2 p-2.5 rounded-lg bg-gray-900/60 border border-white/5 cursor-pointer hover:border-white/20 transition-all">
            <input
              type="checkbox"
              checked={faults.tokenExpired}
              onChange={(e) => setFaults({ ...faults, tokenExpired: e.target.checked })}
              className="rounded text-amber-500 focus:ring-amber-500 bg-gray-800 border-gray-700"
            />
            <div>
              <span className="text-xs font-medium text-gray-200 block">OAuth2 Token Expiry</span>
              <span className="text-[10px] text-gray-400">Force HTTP 401 Auth error</span>
            </div>
          </label>

          <label className="flex items-center gap-2 p-2.5 rounded-lg bg-gray-900/60 border border-white/5 cursor-pointer hover:border-white/20 transition-all">
            <input
              type="checkbox"
              checked={faults.latencyJitter}
              onChange={(e) => setFaults({ ...faults, latencyJitter: e.target.checked })}
              className="rounded text-amber-500 focus:ring-amber-500 bg-gray-800 border-gray-700"
            />
            <div>
              <span className="text-xs font-medium text-gray-200 block">Latency Jitter</span>
              <span className="text-[10px] text-gray-400">Simulate 1500ms Network Lag</span>
            </div>
          </label>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="glass-card p-4">
          <div className="flex items-center justify-between text-gray-400 mb-1">
            <span className="text-xs font-medium">Total Ingested Revenue</span>
            <DollarSign className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-xl font-bold text-emerald-400 font-mono">
            ${financialMetrics.totalRevenueUsd.toLocaleString()}
          </div>
          <span className="text-[10px] text-emerald-500/80 font-medium">Normalized USD</span>
        </div>

        <div className="glass-card p-4">
          <div className="flex items-center justify-between text-gray-400 mb-1">
            <span className="text-xs font-medium">Calculated EBITDA</span>
            <TrendingUp className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-xl font-bold text-cyan-400 font-mono">
            ${financialMetrics.ebitdaUsd.toLocaleString()}
          </div>
          <span className="text-[10px] text-gray-400">Margin: {financialMetrics.grossMarginPercent}%</span>
        </div>

        <div className="glass-card p-4">
          <div className="flex items-center justify-between text-gray-400 mb-1">
            <span className="text-xs font-medium">Working Capital</span>
            <Layers className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-xl font-bold text-purple-300 font-mono">
            ${financialMetrics.workingCapitalUsd.toLocaleString()}
          </div>
          <span className="text-[10px] text-gray-400">Assets vs Liabilities</span>
        </div>

        <div className="glass-card p-4">
          <div className="flex items-center justify-between text-gray-400 mb-1">
            <span className="text-xs font-medium">Pipeline Throughput</span>
            <Clock className="w-4 h-4 text-blue-400" />
          </div>
          <div className="text-xl font-bold text-white font-mono">
            {pipelineStats.successCount} <span className="text-xs text-gray-400">rec ({pipelineStats.avgLatencyMs}ms)</span>
          </div>
          <span className="text-[10px] text-gray-400">Failures / DLQ: {pipelineStats.errorCount}</span>
        </div>
      </div>

      {/* Dual Payload Viewer: Source SAP (Left) vs Target Analytics (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Source SAP S/4HANA OData Payload */}
        <div className="glass-card p-5 space-y-3">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center gap-2">
              <FileCode className="w-4 h-4 text-[#38BDF8]" />
              <h3 className="text-sm font-semibold text-gray-200 font-['Outfit']">
                Source: SAP S/4HANA OData Payload (ACDOCA)
              </h3>
            </div>
            <span className="badge badge-blue text-[10px]">API_JOURNALENTRYITEMBASIC_SRV</span>
          </div>

          {latestSap ? (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-gray-400 font-mono">
                <span>Doc #: {latestSap.rawPayload.d.AccountingDocument}</span>
                <span>Company: {latestSap.rawPayload.d.CompanyCode}</span>
                <span className="text-emerald-400">Status: 200 OK</span>
              </div>
              <pre className="code-block text-[11px] max-h-72">
                {JSON.stringify(latestSap.rawPayload, null, 2)}
              </pre>
            </div>
          ) : (
            <div className="py-16 text-center text-gray-500 text-sm">
              No SAP OData records extracted yet. Click "Start SAP OData Auto-Sync" or "Emit Single Transaction".
            </div>
          )}
        </div>

        {/* Target Financial Analytics Star Schema Payload */}
        <div className="glass-card p-5 space-y-3">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center gap-2">
              <ArrowRight className="w-4 h-4 text-emerald-400" />
              <h3 className="text-sm font-semibold text-gray-200 font-['Outfit']">
                Target: Financial Analytics Star Schema Record
              </h3>
            </div>
            <span className="badge badge-emerald text-[10px]">fact_financial_transactions</span>
          </div>

          {latestAnalytics ? (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-gray-400 font-mono">
                <span>Fact ID: {latestAnalytics.fact_id}</span>
                <span>Category: {latestAnalytics.metric_category}</span>
                <span className="text-cyan-400">Hash: {latestAnalytics.reconciliation_checksum}</span>
              </div>
              <pre className="code-block text-[11px] max-h-72 text-cyan-200 border-cyan-900/40">
                {JSON.stringify(latestAnalytics, null, 2)}
              </pre>
            </div>
          ) : (
            <div className="py-16 text-center text-gray-500 text-sm">
              Waiting for transformation pipeline output...
            </div>
          )}
        </div>

      </div>

      {/* Analytics Visualization Stream Chart */}
      <div className="glass-card p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-gray-200 font-['Outfit']">
            Normalized Transaction Value Stream (USD)
          </h3>
          <span className="text-xs text-gray-400 font-mono">Last 15 Pipeline Transactions</span>
        </div>

        <div className="h-60 w-full pt-2">
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#38BDF8" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#38BDF8" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="time" stroke="#64748B" fontSize={11} />
                <YAxis stroke="#64748B" fontSize={11} tickFormatter={(val) => `$${val}`} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0F172A', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '8px' }}
                  itemStyle={{ color: '#38BDF8' }}
                />
                <Area type="monotone" dataKey="AmountUsd" stroke="#38BDF8" strokeWidth={2} fillOpacity={1} fill="url(#colorAmount)" />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-gray-500 text-sm">
              Start transaction streaming to view live financial telemetry graph.
            </div>
          )}
        </div>
      </div>

    </div>
  );
}
