import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import IntegrationWorkbench from './components/IntegrationWorkbench';
import ReconciliationDLQ from './components/ReconciliationDLQ';
import GamifiedSimulator from './components/GamifiedSimulator';
import CurriculumHub from './components/CurriculumHub';

import { generateSapJournalEntry } from './services/sapApiEngine';
import { transformSapToAnalyticsSchema, aggregateFinancialMetrics } from './services/transformationEngine';
import { CircuitBreaker, RateLimiter, OAuth2TokenManager, performReconciliationAudit } from './services/resilienceEngine';

const circuitBreaker = new CircuitBreaker(3, 5000);
const rateLimiter = new RateLimiter(10, 2);
const oauthManager = new OAuth2TokenManager(30);

export default function App() {
  const [activeTab, setActiveTab] = useState('workbench');
  
  // Data streams
  const [sapStream, setSapStream] = useState([]);
  const [transformedStream, setTransformedStream] = useState([]);
  const [dlqQueue, setDlqQueue] = useState([]);
  
  // Controls & Faults
  const [isStreaming, setIsStreaming] = useState(false);
  const [faults, setFaults] = useState({
    corruptDecimal: false,
    rateLimit: false,
    tokenExpired: false,
    latencyJitter: false
  });

  // Pipeline stats
  const [pipelineStats, setPipelineStats] = useState({
    successCount: 0,
    errorCount: 0,
    avgLatencyMs: 42
  });

  // Gamification state
  const [score, setScore] = useState(150);
  const [currentLevelIndex, setCurrentLevelIndex] = useState(0);
  const [levelProgress, setLevelProgress] = useState(0);
  const [isLevelRunning, setIsLevelRunning] = useState(false);
  const [certifiedModalOpen, setCertifiedModalOpen] = useState(false);

  // Process a single SAP record through the pipeline
  const processPipelineItem = (customOptions = {}) => {
    const startTime = Date.now();
    const tokenInfo = oauthManager.getValidToken();

    // Check fault injection conditions
    if (faults.tokenExpired) {
      oauthManager.invalidateToken();
      const errorItem = {
        dlqId: `DLQ_${Date.now()}_${Math.floor(Math.random()*1000)}`,
        id: 'AUTH_FAIL',
        errorCategory: 'AUTHENTICATION_ERROR',
        errorReason: 'HTTP 401 Unauthorized: SAP OAuth2 Bearer Token Expired or Invalid.',
        failedAt: new Date().toLocaleTimeString(),
        rawPayload: { error: 'Invalid Bearer Token' }
      };
      setDlqQueue(prev => [errorItem, ...prev]);
      setPipelineStats(prev => ({ ...prev, errorCount: prev.errorCount + 1 }));
      circuitBreaker.recordFailure();
      return null;
    }

    if (faults.rateLimit && !rateLimiter.tryConsume()) {
      const errorItem = {
        dlqId: `DLQ_${Date.now()}_${Math.floor(Math.random()*1000)}`,
        id: 'RATE_LIMIT',
        errorCategory: 'RATE_LIMIT_EXCEEDED',
        errorReason: 'HTTP 429 Too Many Requests: Rate Limiter Token Bucket Exhausted.',
        failedAt: new Date().toLocaleTimeString(),
        rawPayload: { error: 'Rate limit exceeded' }
      };
      setDlqQueue(prev => [errorItem, ...prev]);
      setPipelineStats(prev => ({ ...prev, errorCount: prev.errorCount + 1 }));
      circuitBreaker.recordFailure();
      return null;
    }

    if (!circuitBreaker.canExecute()) {
      const errorItem = {
        dlqId: `DLQ_${Date.now()}_${Math.floor(Math.random()*1000)}`,
        id: 'CB_OPEN',
        errorCategory: 'CIRCUIT_BREAKER_OPEN',
        errorReason: 'Circuit Breaker state is OPEN. Request rejected to prevent SAP upstream crash.',
        failedAt: new Date().toLocaleTimeString(),
        rawPayload: { error: 'Circuit breaker open' }
      };
      setDlqQueue(prev => [errorItem, ...prev]);
      return null;
    }

    // Generate SAP item
    const sapItem = generateSapJournalEntry({
      injectCorruptField: faults.corruptDecimal || customOptions.injectCorruptField,
      customCurrency: customOptions.customCurrency,
      forceHighAmount: customOptions.forceHighAmount
    });

    setSapStream(prev => [sapItem, ...prev.slice(0, 49)]);

    try {
      // Transform SAP -> Analytics Star Schema
      const starSchemaItem = transformSapToAnalyticsSchema(sapItem);
      setTransformedStream(prev => [starSchemaItem, ...prev.slice(0, 49)]);
      
      circuitBreaker.recordSuccess();
      const latency = Date.now() - startTime + (faults.latencyJitter ? 1500 : 0);

      setPipelineStats(prev => ({
        successCount: prev.successCount + 1,
        errorCount: prev.errorCount,
        avgLatencyMs: Math.round((prev.avgLatencyMs * 0.8) + (latency * 0.2))
      }));

      setScore(prev => prev + 10);
      return starSchemaItem;

    } catch (err) {
      circuitBreaker.recordFailure();
      const dlqItem = {
        dlqId: `DLQ_${Date.now()}_${Math.floor(Math.random()*1000)}`,
        id: sapItem.rawPayload.d.AccountingDocument,
        errorCategory: 'TRANSFORMATION_ERROR',
        errorReason: err.message,
        failedAt: new Date().toLocaleTimeString(),
        rawPayload: sapItem.rawPayload
      };
      setDlqQueue(prev => [dlqItem, ...prev]);
      setPipelineStats(prev => ({ ...prev, errorCount: prev.errorCount + 1 }));
      return null;
    }
  };

  // Streaming timer
  useEffect(() => {
    let timer = null;
    if (isStreaming) {
      timer = setInterval(() => {
        processPipelineItem();
      }, 1500);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [isStreaming, faults]);

  // Replay DLQ item after manual fix
  const handleReplayDlqItem = (repairedItem) => {
    try {
      const mockSapEnvelope = {
        id: repairedItem.id,
        rawPayload: repairedItem.rawPayload
      };
      const transformed = transformSapToAnalyticsSchema(mockSapEnvelope);
      setTransformedStream(prev => [transformed, ...prev]);
      setDlqQueue(prev => prev.filter(item => item.dlqId !== repairedItem.dlqId));
      setScore(prev => prev + 50);
      alert(`Record #${repairedItem.id} successfully repaired and ingested into Financial Star Schema!`);
    } catch (err) {
      alert(`Replay failed: ${err.message}`);
    }
  };

  const handleClearDlq = () => {
    setDlqQueue([]);
  };

  // Run scenario level task
  const handleRunLevelTask = (levelObj) => {
    setIsLevelRunning(true);
    let count = 0;
    setLevelProgress(0);

    const levelInterval = setInterval(() => {
      count += 1;
      processPipelineItem();
      setLevelProgress(count);

      if (count >= levelObj.targetCount) {
        clearInterval(levelInterval);
        setIsLevelRunning(false);
        setScore(prev => prev + levelObj.rewardXp);
        if (currentLevelIndex < 4) {
          setCurrentLevelIndex(prev => prev + 1);
        } else {
          setCertifiedModalOpen(true);
        }
      }
    }, 800);
  };

  const financialMetrics = aggregateFinancialMetrics(transformedStream);
  const reconciliationAudit = performReconciliationAudit(sapStream, transformedStream);

  const systemStatus = {
    circuitBreaker: circuitBreaker.state,
    tokenExpiresInSec: oauthManager.getValidToken().expiresInSec
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0B0F17] text-gray-100 font-sans selection:bg-cyan-500 selection:text-white">
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        systemStatus={systemStatus}
        score={score}
        dlqCount={dlqQueue.length}
      />

      <main className="flex-1 pb-12">
        {activeTab === 'workbench' && (
          <IntegrationWorkbench
            sapStream={sapStream}
            transformedStream={transformedStream}
            isStreaming={isStreaming}
            setIsStreaming={setIsStreaming}
            onGenerateSingle={() => processPipelineItem()}
            financialMetrics={financialMetrics}
            faults={faults}
            setFaults={setFaults}
            pipelineStats={pipelineStats}
          />
        )}

        {activeTab === 'reconciliation' && (
          <ReconciliationDLQ
            dlqQueue={dlqQueue}
            onReplayDlqItem={handleReplayDlqItem}
            onClearDlq={handleClearDlq}
            sapStream={sapStream}
            transformedStream={transformedStream}
            reconciliationAudit={reconciliationAudit}
          />
        )}

        {activeTab === 'simulator' && (
          <GamifiedSimulator
            currentLevelIndex={currentLevelIndex}
            setCurrentLevelIndex={setCurrentLevelIndex}
            score={score}
            setScore={setScore}
            onRunLevelTask={handleRunLevelTask}
            levelProgress={levelProgress}
            isLevelRunning={isLevelRunning}
            certifiedModalOpen={certifiedModalOpen}
            setCertifiedModalOpen={setCertifiedModalOpen}
          />
        )}

        {activeTab === 'curriculum' && (
          <CurriculumHub />
        )}
      </main>

      <footer className="border-t border-white/5 bg-[#070A10] py-4 text-center text-xs text-gray-500">
        Custom API Integration Framework (SAP S/4HANA ERP ➔ Financial Analytics Platform) • FDE AI-Accelerated Innovation Project
      </footer>
    </div>
  );
}
