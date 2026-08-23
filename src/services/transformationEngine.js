/**
 * Data Transformation & Mapping Engine
 * Transforms SAP S/4HANA OData payloads into Financial Analytics Platform Unified Star Schema
 */

const EXCHANGE_RATES_TO_USD = {
  USD: 1.0,
  EUR: 1.08,
  GBP: 1.28,
  JPY: 0.0067
};

/**
 * Generate checksum hash for data integrity reconciliation
 */
export function calculateChecksum(docId, amount, currency, glAccount, postingDate) {
  const str = `${docId}:${amount}:${currency}:${glAccount}:${postingDate}`;
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash |= 0; // Convert to 32bit integer
  }
  return '0x' + Math.abs(hash).toString(16).padStart(8, '0').toUpperCase();
}

/**
 * Maps raw SAP ACDOCA record to Target Financial Analytics Star Schema
 */
export function transformSapToAnalyticsSchema(sapItem, mappingRules = {}) {
  const d = sapItem.rawPayload.d;

  // Validation
  const rawAmount = d.AmountInCompanyCodeCurrency;
  const numAmount = parseFloat(rawAmount);

  if (isNaN(numAmount)) {
    throw new Error(`Data Transformation Error: Amount '${rawAmount}' is not a valid numeric decimal.`);
  }

  const srcCurrency = d.CompanyCodeCurrency || 'USD';
  const rate = EXCHANGE_RATES_TO_USD[srcCurrency] || 1.0;
  const amountUsd = parseFloat((numAmount * rate).toFixed(2));

  // Determine standard metric classification
  let metricCategory = 'OTHER';
  if (d.FinancialAccountType === 'REVENUE') metricCategory = 'REVENUE';
  else if (d.FinancialAccountType === 'COGS') metricCategory = 'COGS';
  else if (d.FinancialAccountType === 'OPEX') metricCategory = 'OPEX';
  else if (d.FinancialAccountType === 'ASSET') metricCategory = 'WORKING_CAPITAL_ASSET';
  else if (d.FinancialAccountType === 'LIABILITY') metricCategory = 'WORKING_CAPITAL_LIABILITY';

  const postingDate = d.PostingDate || new Date().toISOString();
  const checksumHash = calculateChecksum(
    d.AccountingDocument,
    numAmount,
    srcCurrency,
    d.GLAccount,
    postingDate
  );

  // Analytics Star Schema Object (Fact Table format)
  const starSchemaRecord = {
    fact_id: `FACT_${d.AccountingDocument}_${d.LedgerGLLineItem}`,
    sap_document_id: d.AccountingDocument,
    company_code: d.CompanyCode,
    fiscal_year: parseInt(d.FiscalYear, 10),
    gl_account_id: d.GLAccount,
    gl_account_name: d.GLAccountName,
    metric_category: metricCategory,
    source_amount: numAmount,
    source_currency: srcCurrency,
    normalized_amount_usd: amountUsd,
    exchange_rate_applied: rate,
    cost_center_id: d.CostCenter,
    business_segment: d.Segment,
    posting_timestamp: postingDate,
    reconciliation_checksum: checksumHash,
    ingestion_timestamp: new Date().toISOString()
  };

  return starSchemaRecord;
}

/**
 * Aggregates financial analytics metrics from transformed records
 */
export function aggregateFinancialMetrics(records) {
  let totalRevenueUsd = 0;
  let totalCogsUsd = 0;
  let totalOpexUsd = 0;
  let totalAssetUsd = 0;
  let totalLiabilityUsd = 0;

  records.forEach(r => {
    if (r.metric_category === 'REVENUE') totalRevenueUsd += r.normalized_amount_usd;
    else if (r.metric_category === 'COGS') totalCogsUsd += r.normalized_amount_usd;
    else if (r.metric_category === 'OPEX') totalOpexUsd += r.normalized_amount_usd;
    else if (r.metric_category === 'WORKING_CAPITAL_ASSET') totalAssetUsd += r.normalized_amount_usd;
    else if (r.metric_category === 'WORKING_CAPITAL_LIABILITY') totalLiabilityUsd += r.normalized_amount_usd;
  });

  const grossProfitUsd = totalRevenueUsd - totalCogsUsd;
  const ebitdaUsd = grossProfitUsd - totalOpexUsd;
  const grossMarginPercent = totalRevenueUsd > 0 ? (grossProfitUsd / totalRevenueUsd) * 100 : 0;
  const workingCapitalUsd = totalAssetUsd - totalLiabilityUsd;

  return {
    totalRevenueUsd: parseFloat(totalRevenueUsd.toFixed(2)),
    totalCogsUsd: parseFloat(totalCogsUsd.toFixed(2)),
    totalOpexUsd: parseFloat(totalOpexUsd.toFixed(2)),
    grossProfitUsd: parseFloat(grossProfitUsd.toFixed(2)),
    ebitdaUsd: parseFloat(ebitdaUsd.toFixed(2)),
    grossMarginPercent: parseFloat(grossMarginPercent.toFixed(1)),
    workingCapitalUsd: parseFloat(workingCapitalUsd.toFixed(2)),
    totalProcessedCount: records.length
  };
}
