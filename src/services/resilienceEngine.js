/**
 * Resilience, Security & Data Governance Engine
 * Implements OAuth2 Auth, Circuit Breaker, Rate Limiting, DLQ, and Hash Reconciliation
 */

export class CircuitBreaker {
  constructor(failureThreshold = 3, resetTimeoutMs = 5000) {
    this.failureThreshold = failureThreshold;
    this.resetTimeoutMs = resetTimeoutMs;
    this.state = 'CLOSED'; // CLOSED, OPEN, HALF-OPEN
    this.failureCount = 0;
    this.lastStateChange = Date.now();
  }

  recordSuccess() {
    this.failureCount = 0;
    this.state = 'CLOSED';
  }

  recordFailure() {
    this.failureCount += 1;
    if (this.failureCount >= this.failureThreshold) {
      this.state = 'OPEN';
      this.lastStateChange = Date.now();
    }
  }

  canExecute() {
    if (this.state === 'CLOSED') return true;
    if (this.state === 'OPEN') {
      const now = Date.now();
      if (now - this.lastStateChange > this.resetTimeoutMs) {
        this.state = 'HALF-OPEN';
        return true;
      }
      return false;
    }
    if (this.state === 'HALF-OPEN') return true;
    return false;
  }
}

export class RateLimiter {
  constructor(maxTokens = 10, refillRatePerSec = 2) {
    this.maxTokens = maxTokens;
    this.tokens = maxTokens;
    this.refillRatePerSec = refillRatePerSec;
    this.lastRefill = Date.now();
  }

  tryConsume() {
    const now = Date.now();
    const elapsedSec = (now - this.lastRefill) / 1000;
    this.tokens = Math.min(this.maxTokens, this.tokens + elapsedSec * this.refillRatePerSec);
    this.lastRefill = now;

    if (this.tokens >= 1) {
      this.tokens -= 1;
      return true;
    }
    return false;
  }
}

export class OAuth2TokenManager {
  constructor(expirySec = 30) {
    this.token = null;
    this.expiresAt = 0;
    this.expirySec = expirySec;
  }

  getValidToken() {
    const now = Date.now();
    if (!this.token || now >= this.expiresAt) {
      // Refresh token
      this.token = `sap_bearer_oauth_${Math.random().toString(36).substr(2, 16)}`;
      this.expiresAt = now + this.expirySec * 1000;
    }
    return {
      token: this.token,
      expiresInSec: Math.max(0, Math.ceil((this.expiresAt - now) / 1000))
    };
  }

  invalidateToken() {
    this.token = null;
    this.expiresAt = 0;
  }
}

/**
 * Executes a function with Exponential Backoff Retry logic
 */
export async function executeWithRetry(fn, maxRetries = 3, baseDelayMs = 200) {
  let lastError = null;
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      if (attempt === maxRetries) break;
      const delay = baseDelayMs * Math.pow(2, attempt - 1);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
  throw lastError;
}

/**
 * Reconciliation audit comparator
 */
export function performReconciliationAudit(sapSourceList, analyticsTargetList) {
  let sourceTotalUsd = 0;
  let targetTotalUsd = 0;
  const discrepancies = [];

  const targetMap = new Map();
  analyticsTargetList.forEach(t => targetMap.set(t.sap_document_id, t));

  sapSourceList.forEach(src => {
    const docId = src.rawPayload.d.AccountingDocument;
    const targetItem = targetMap.get(docId);

    if (!targetItem) {
      discrepancies.push({
        documentId: docId,
        issue: 'MISSING_IN_TARGET',
        details: 'Record exists in SAP ERP but failed to reach Analytics Platform.'
      });
    } else {
      if (src.rawPayload.d.AmountInCompanyCodeCurrency !== targetItem.source_amount) {
        discrepancies.push({
          documentId: docId,
          issue: 'AMOUNT_MISMATCH',
          details: `Source SAP amount ${src.rawPayload.d.AmountInCompanyCodeCurrency} != Target amount ${targetItem.source_amount}`
        });
      }
    }
  });

  return {
    sourceCount: sapSourceList.length,
    targetCount: analyticsTargetList.length,
    matchedCount: analyticsTargetList.length - discrepancies.length,
    discrepancyCount: discrepancies.length,
    discrepancies,
    isReconciled: discrepancies.length === 0
  };
}
