/**
 * SAP S/4HANA OData v4 API Engine Simulator
 * Simulates OData REST endpoints for SAP Universal Journal (ACDOCA table) and Financial Planning
 */

const COMPANY_CODES = [
  { code: '1010', name: 'SAP Germany GmbH', currency: 'EUR' },
  { code: '2010', name: 'SAP North America Corp', currency: 'USD' },
  { code: '3010', name: 'SAP UK Ltd', currency: 'GBP' },
  { code: '4010', name: 'SAP Japan KK', currency: 'JPY' }
];

const GL_ACCOUNTS = [
  { account: '400000', name: 'Product Revenue', category: 'REVENUE', defaultType: 'CREDIT' },
  { account: '410000', name: 'SaaS Subscription Revenue', category: 'REVENUE', defaultType: 'CREDIT' },
  { account: '500000', name: 'Cost of Goods Sold (COGS)', category: 'COGS', defaultType: 'DEBIT' },
  { account: '600000', name: 'R&D Operating Expense', category: 'OPEX', defaultType: 'DEBIT' },
  { account: '610000', name: 'Sales & Marketing OPEX', category: 'OPEX', defaultType: 'DEBIT' },
  { account: '620000', name: 'G&A Administrative Expense', category: 'OPEX', defaultType: 'DEBIT' },
  { account: '110000', name: 'Cash and Equivalents', category: 'ASSET', defaultType: 'DEBIT' },
  { account: '120000', name: 'Accounts Receivable', category: 'ASSET', defaultType: 'DEBIT' },
  { account: '210000', name: 'Accounts Payable', category: 'LIABILITY', defaultType: 'CREDIT' }
];

const COST_CENTERS = ['CC-100-MKT', 'CC-200-RND', 'CC-300-OPS', 'CC-400-EXEC'];
const SEGMENTS = ['SEG_CLOUD', 'SEG_ENTERPRISE', 'SEG_HARDWARE', 'SEG_SERVICES'];

let documentCounter = 10000500;

/**
 * Generate a realistic SAP S/4HANA ACDOCA Journal Entry Payload
 */
export function generateSapJournalEntry(options = {}) {
  const { injectCorruptField = false, customCurrency = null, forceHighAmount = false } = options;
  
  documentCounter += 1;
  const docNum = documentCounter.toString();
  const company = COMPANY_CODES[Math.floor(Math.random() * COMPANY_CODES.length)];
  const gl = GL_ACCOUNTS[Math.floor(Math.random() * GL_ACCOUNTS.length)];
  const costCenter = COST_CENTERS[Math.floor(Math.random() * COST_CENTERS.length)];
  const segment = SEGMENTS[Math.floor(Math.random() * SEGMENTS.length)];

  const baseAmount = forceHighAmount 
    ? (Math.random() * 500000 + 100000) 
    : (Math.random() * 25000 + 500);

  const amountInLocCurr = parseFloat(baseAmount.toFixed(2));
  const currency = customCurrency || company.currency;

  const now = new Date();
  const postingDate = now.toISOString();

  // Raw OData v4 JSON envelope matching SAP API_JOURNALENTRYITEMBASIC_SRV
  const rawPayload = {
    "d": {
      "__metadata": {
        "id": `https://s4hana.enterprise.sap:44300/sap/opu/odata/sap/API_JOURNALENTRYITEMBASIC_SRV/A_JournalEntryItem(CompanyCode='${company.code}',FiscalYear='2026',AccountingDocument='${docNum}',LedgerGLLineItem='000001')`,
        "uri": `https://s4hana.enterprise.sap:44300/sap/opu/odata/sap/API_JOURNALENTRYITEMBASIC_SRV/A_JournalEntryItem(CompanyCode='${company.code}',FiscalYear='2026',AccountingDocument='${docNum}',LedgerGLLineItem='000001')`,
        "type": "SAP__self.A_JournalEntryItemType"
      },
      "CompanyCode": company.code,
      "FiscalYear": "2026",
      "AccountingDocument": docNum,
      "LedgerGLLineItem": "000001",
      "GLAccount": gl.account,
      "GLAccountName": gl.name,
      "BusinessTransactionType": "RFBU",
      "PostingKey": gl.defaultType === 'DEBIT' ? "40" : "50",
      "DebitCreditCode": gl.defaultType === 'DEBIT' ? "S" : "H",
      "AmountInCompanyCodeCurrency": injectCorruptField ? "INVALID_DECIMAL" : amountInLocCurr,
      "CompanyCodeCurrency": currency,
      "CostCenter": costCenter,
      "Segment": segment,
      "PostingDate": postingDate,
      "DocumentDate": postingDate,
      "CreatedByUser": "FDE_INTEGRATION_SVC",
      "FinancialAccountType": gl.category
    }
  };

  return {
    id: docNum,
    timestamp: postingDate,
    endpoint: `/sap/opu/odata/sap/API_JOURNALENTRYITEMBASIC_SRV/A_JournalEntryItem`,
    status: 200,
    rawPayload
  };
}

/**
 * Fetch simulated OData metadata standard
 */
export function getSapODataMetadata() {
  return `<?xml version="1.0" encoding="utf-8"?>
<edmx:Edmx Version="4.0" xmlns:edmx="http://docs.oasis-open.org/odata/ns/edmx">
  <edmx:DataServices>
    <Schema Namespace="API_JOURNALENTRYITEMBASIC_SRV" xmlns="http://docs.oasis-open.org/odata/ns/edm">
      <EntityType Name="A_JournalEntryItemType">
        <Key>
          <PropertyRef Name="CompanyCode"/>
          <PropertyRef Name="FiscalYear"/>
          <PropertyRef Name="AccountingDocument"/>
          <PropertyRef Name="LedgerGLLineItem"/>
        </Key>
        <Property Name="CompanyCode" Type="Edm.String" Nullable="false" MaxLength="4"/>
        <Property Name="FiscalYear" Type="Edm.String" Nullable="false" MaxLength="4"/>
        <Property Name="AccountingDocument" Type="Edm.String" Nullable="false" MaxLength="10"/>
        <Property Name="GLAccount" Type="Edm.String" MaxLength="10"/>
        <Property Name="AmountInCompanyCodeCurrency" Type="Edm.Decimal" Precision="23" Scale="3"/>
        <Property Name="CompanyCodeCurrency" Type="Edm.String" MaxLength="3"/>
        <Property Name="CostCenter" Type="Edm.String" MaxLength="10"/>
        <Property Name="PostingDate" Type="Edm.DateTimeOffset"/>
      </EntityType>
    </Schema>
  </edmx:DataServices>
</edmx:Edmx>`;
}
