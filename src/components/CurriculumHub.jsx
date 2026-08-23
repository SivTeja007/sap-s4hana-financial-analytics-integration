import React, { useState } from 'react';
import { 
  BookOpen, 
  Layers, 
  Briefcase, 
  Calendar, 
  Wrench, 
  Send, 
  Copy, 
  Check, 
  Download, 
  Code, 
  Database,
  ShieldCheck,
  Zap,
  Globe,
  FileText
} from 'lucide-react';
import { getSapODataMetadata } from '../services/sapApiEngine';

export default function CurriculumHub() {
  const [activePart, setActivePart] = useState('PART_A');
  const [copiedOpenApi, setCopiedOpenApi] = useState(false);

  const openApiSpecYaml = `openapi: 3.0.3
info:
  title: SAP S/4HANA to Financial Analytics Platform API
  description: Custom API integration contract connecting SAP Universal Journal (ACDOCA) to Financial Analytics Star Schema.
  version: 1.0.0
servers:
  - url: https://api.enterprise.analytics.com/v1
    description: Production Financial Analytics Gateway
paths:
  /sap/journal-entries/extract:
    post:
      summary: Extract SAP S/4HANA Journal Entries (API_JOURNALENTRYITEMBASIC_SRV)
      security:
        - OAuth2Bearer: []
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/SapODataPayload'
      responses:
        '200':
          description: Successfully transformed and ingested into Financial Star Schema
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/AnalyticsStarSchemaFact'
        '429':
          description: Rate limit exceeded (Token Bucket trigger)
        '500':
          description: Transformation error (Payload quarantined in DLQ)

components:
  securitySchemes:
    OAuth2Bearer:
      type: http
      scheme: bearer
      bearerFormat: JWT
  schemas:
    SapODataPayload:
      type: object
      required:
        - CompanyCode
        - FiscalYear
        - AccountingDocument
        - GLAccount
        - AmountInCompanyCodeCurrency
      properties:
        CompanyCode:
          type: string
          example: "1010"
        FiscalYear:
          type: string
          example: "2026"
        AccountingDocument:
          type: string
          example: "100005001"
        GLAccount:
          type: string
          example: "400000"
        AmountInCompanyCodeCurrency:
          type: number
          example: 45000.50
        CompanyCodeCurrency:
          type: string
          example: "EUR"
    AnalyticsStarSchemaFact:
      type: object
      properties:
        fact_id:
          type: string
          example: "FACT_100005001_000001"
        normalized_amount_usd:
          type: number
          example: 48600.54
        metric_category:
          type: string
          example: "REVENUE"
        reconciliation_checksum:
          type: string
          example: "0xA3B9F102"`;

  const handleCopyOpenApi = () => {
    navigator.clipboard.writeText(openApiSpecYaml);
    setCopiedOpenApi(true);
    setTimeout(() => setCopiedOpenApi(false), 2000);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto p-6">
      
      {/* Curriculum Banner */}
      <div className="glass-card p-6 bg-gradient-to-r from-emerald-950/40 via-teal-950/40 to-gray-900 border-emerald-500/30 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-emerald-400" />
            <h1 className="text-2xl font-bold font-['Outfit'] text-white">
              15-Day AI-Accelerated Project Curriculum & Learning Hub
            </h1>
            <span className="badge badge-emerald">Parts A through F</span>
          </div>
          <p className="text-sm text-gray-300 mt-1">
            Complete training material, business conceptual framework, real-world case studies, day-by-day deliverables, tools guide, and submission protocol.
          </p>
        </div>
      </div>

      {/* Parts A - F Navigation Tabs */}
      <div className="grid grid-cols-2 md:grid-cols-6 gap-2">
        <button
          onClick={() => setActivePart('PART_A')}
          className={`p-3 rounded-xl border text-left transition-all ${
            activePart === 'PART_A'
              ? 'bg-emerald-900/40 border-emerald-400 text-white font-bold shadow-md shadow-emerald-500/20'
              : 'bg-gray-900/60 border-white/5 text-gray-400 hover:text-white'
          }`}
        >
          <span className="text-[10px] font-mono block text-emerald-400">PART A</span>
          <span className="text-xs font-semibold block line-clamp-1">Training Material</span>
        </button>

        <button
          onClick={() => setActivePart('PART_B')}
          className={`p-3 rounded-xl border text-left transition-all ${
            activePart === 'PART_B'
              ? 'bg-emerald-900/40 border-emerald-400 text-white font-bold shadow-md shadow-emerald-500/20'
              : 'bg-gray-900/60 border-white/5 text-gray-400 hover:text-white'
          }`}
        >
          <span className="text-[10px] font-mono block text-emerald-400">PART B</span>
          <span className="text-xs font-semibold block line-clamp-1">Gamified Concept</span>
        </button>

        <button
          onClick={() => setActivePart('PART_C')}
          className={`p-3 rounded-xl border text-left transition-all ${
            activePart === 'PART_C'
              ? 'bg-emerald-900/40 border-emerald-400 text-white font-bold shadow-md shadow-emerald-500/20'
              : 'bg-gray-900/60 border-white/5 text-gray-400 hover:text-white'
          }`}
        >
          <span className="text-[10px] font-mono block text-emerald-400">PART C</span>
          <span className="text-xs font-semibold block line-clamp-1">Case Studies</span>
        </button>

        <button
          onClick={() => setActivePart('PART_D')}
          className={`p-3 rounded-xl border text-left transition-all ${
            activePart === 'PART_D'
              ? 'bg-emerald-900/40 border-emerald-400 text-white font-bold shadow-md shadow-emerald-500/20'
              : 'bg-gray-900/60 border-white/5 text-gray-400 hover:text-white'
          }`}
        >
          <span className="text-[10px] font-mono block text-emerald-400">PART D</span>
          <span className="text-xs font-semibold block line-clamp-1">15-Day Methodology</span>
        </button>

        <button
          onClick={() => setActivePart('PART_E')}
          className={`p-3 rounded-xl border text-left transition-all ${
            activePart === 'PART_E'
              ? 'bg-emerald-900/40 border-emerald-400 text-white font-bold shadow-md shadow-emerald-500/20'
              : 'bg-gray-900/60 border-white/5 text-gray-400 hover:text-white'
          }`}
        >
          <span className="text-[10px] font-mono block text-emerald-400">PART E</span>
          <span className="text-xs font-semibold block line-clamp-1">No-Code Tools</span>
        </button>

        <button
          onClick={() => setActivePart('PART_F')}
          className={`p-3 rounded-xl border text-left transition-all ${
            activePart === 'PART_F'
              ? 'bg-emerald-900/40 border-emerald-400 text-white font-bold shadow-md shadow-emerald-500/20'
              : 'bg-gray-900/60 border-white/5 text-gray-400 hover:text-white'
          }`}
        >
          <span className="text-[10px] font-mono block text-emerald-400">PART F</span>
          <span className="text-xs font-semibold block line-clamp-1">Submission Protocol</span>
        </button>
      </div>

      {/* Part Content Display */}
      <div className="glass-card p-6 space-y-6">
        
        {/* PART A */}
        {activePart === 'PART_A' && (
          <div className="space-y-6 animate-fade-in">
            <div className="border-b border-white/10 pb-4">
              <span className="badge badge-emerald mb-1">PART A: TRAINING MATERIAL & LEARNING RESOURCES</span>
              <h2 className="text-xl font-bold text-white font-['Outfit']">SAP S/4HANA OData v4 Architecture & Data Models</h2>
              <p className="text-sm text-gray-400">Technical reference guide for enterprise RESTful OData integration and ACDOCA Universal Ledger schemas.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-emerald-300 flex items-center gap-2">
                  <Database className="w-4 h-4" /> SAP ACDOCA Universal Journal Table Structure
                </h3>
                <p className="text-xs text-gray-300 leading-relaxed">
                  In SAP S/4HANA, financial transactions are consolidated into the single <strong>ACDOCA (Universal Journal)</strong> table. This replaces legacy split tables (BSEG, BKPF, FAGLFLEXA) into one line-item table containing general ledger, controlling, asset accounting, and material ledger data.
                </p>
                <div className="p-3 bg-gray-900/80 rounded-xl border border-white/10 space-y-1 text-xs font-mono">
                  <div className="text-cyan-400">Key Schema Fields:</div>
                  <div className="text-gray-300">• CompanyCode (BUKRS): 4-char entity key</div>
                  <div className="text-gray-300">• AccountingDocument (BELNR): 10-char document number</div>
                  <div className="text-gray-300">• FiscalYear (GJAHR): Reporting year</div>
                  <div className="text-gray-300">• GLAccount (RACCT): General Ledger Account</div>
                  <div className="text-gray-300">• AmountInCompanyCodeCurrency (HSL): Local amount</div>
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-emerald-300 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4" /> OAuth 2.0 Security & OData Protocol Specs
                </h3>
                <p className="text-xs text-gray-300 leading-relaxed">
                  Integration with SAP S/4HANA Cloud / Gateway uses standard <strong>OAuth 2.0 Client Credentials Grant Flow</strong>. Access tokens are requested from SAP Business Technology Platform (BTP) XSUAA service.
                </p>
                <div className="p-3 bg-gray-900/80 rounded-xl border border-white/10 space-y-1 text-xs font-mono">
                  <div className="text-cyan-400">Protocol Specs:</div>
                  <div className="text-gray-300">• OData Version: v4.0 / OData v2 REST</div>
                  <div className="text-gray-300">• Service Name: API_JOURNALENTRYITEMBASIC_SRV</div>
                  <div className="text-gray-300">• Auth Type: Bearer JWT Token</div>
                  <div className="text-gray-300">• Rate Limiting Header: Retry-After, X-RateLimit-Limit</div>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-emerald-300 mb-2">Simulated OData $metadata XML Definition</h3>
              <pre className="code-block text-[11px] max-h-48">
                {getSapODataMetadata()}
              </pre>
            </div>
          </div>
        )}

        {/* PART B */}
        {activePart === 'PART_B' && (
          <div className="space-y-6 animate-fade-in">
            <div className="border-b border-white/10 pb-4">
              <span className="badge badge-emerald mb-1">PART B: GAMIFIED SIMULATION BUSINESS CONCEPT</span>
              <h2 className="text-xl font-bold text-white font-['Outfit'] font-['Outfit']">Forward Deployed Engineer (FDE) Role & Business Rationale</h2>
              <p className="text-sm text-gray-400">Understanding why enterprise clients require robust ERP-to-Analytics API integration solutions.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 bg-gray-900/60 border border-white/10 rounded-xl space-y-2">
                <div className="w-8 h-8 rounded-lg bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold">1</div>
                <h3 className="text-sm font-bold text-white font-['Outfit']">Eliminating Financial Data Silos</h3>
                <p className="text-xs text-gray-400 leading-relaxed">
                  Legacy ERP batch exports leave CFOs working with stale month-end figures. Continuous API extraction delivers real-time EBITDA and cash flow visibility.
                </p>
              </div>

              <div className="p-4 bg-gray-900/60 border border-white/10 rounded-xl space-y-2">
                <div className="w-8 h-8 rounded-lg bg-purple-500/20 text-purple-400 flex items-center justify-center font-bold">2</div>
                <h3 className="text-sm font-bold text-white font-['Outfit']">The FDE Mission</h3>
                <p className="text-xs text-gray-400 leading-relaxed">
                  Forward Deployed Engineers work directly at the client interface, architecting production integrations, building custom ETL mapping, and ensuring zero data loss.
                </p>
              </div>

              <div className="p-4 bg-gray-900/60 border border-white/10 rounded-xl space-y-2">
                <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">3</div>
                <h3 className="text-sm font-bold text-white font-['Outfit']">Resilience as First Principle</h3>
                <p className="text-xs text-gray-400 leading-relaxed">
                  Systems must withstand network spikes, token timeouts, and corrupt payloads using Circuit Breakers, Exponential Backoffs, and DLQ quarantine queues.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* PART C */}
        {activePart === 'PART_C' && (
          <div className="space-y-6 animate-fade-in">
            <div className="border-b border-white/10 pb-4">
              <span className="badge badge-emerald mb-1">PART C: CASE STUDIES & REAL-WORLD APPLICATIONS</span>
              <h2 className="text-xl font-bold text-white font-['Outfit']">Enterprise Case Studies in ERP Integration</h2>
              <p className="text-sm text-gray-400">Examining how leading enterprises connect SAP S/4HANA with cloud financial analytics platforms.</p>
            </div>

            <div className="space-y-4">
              <div className="p-5 bg-gray-900/60 border border-white/10 rounded-xl space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-emerald-300 font-['Outfit']">Case Study 1: Global Manufacturing Conglomerate</h3>
                  <span className="badge badge-blue">Manufacturing & Logistics</span>
                </div>
                <p className="text-xs text-gray-300 leading-relaxed">
                  <strong>Challenge:</strong> Operating across 12 SAP S/4HANA instances globally, the client struggled with 5-day delays in calculating unified EBITDA across plants.
                  <br />
                  <strong>Solution:</strong> Implemented a central OData v4 pipeline transforming raw `ACDOCA` journal items into a unified Star Schema Snowflake warehouse. Reduced closing lag from 5 days to 15 minutes.
                </p>
              </div>

              <div className="p-5 bg-gray-900/60 border border-white/10 rounded-xl space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-emerald-300 font-['Outfit']">Case Study 2: Retail Chain Black Friday Ingestion Surge</h3>
                  <span className="badge badge-amber">Retail & E-Commerce</span>
                </div>
                <p className="text-xs text-gray-300 leading-relaxed">
                  <strong>Challenge:</strong> During peak sales events, point-of-sale journal entries overwhelmed SAP API limits, causing rate-limiting (429) drops.
                  <br />
                  <strong>Solution:</strong> Integrated a Token Bucket Rate Limiter with Exponential Backoff Retries and Dead Letter Queue recovery, ensuring 100% financial transaction reconciliation during 50,000 req/min spikes.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* PART D */}
        {activePart === 'PART_D' && (
          <div className="space-y-6 animate-fade-in">
            <div className="border-b border-white/10 pb-4">
              <span className="badge badge-emerald mb-1">PART D: 15-DAY PROJECT METHODOLOGY & DELIVERABLES</span>
              <h2 className="text-xl font-bold text-white font-['Outfit']">Day-by-Day Implementation Sprint Roadmap</h2>
              <p className="text-sm text-gray-400">Structured 15-day AI-accelerated methodology for FDE candidates.</p>
            </div>

            <div className="space-y-3">
              <div className="p-3 bg-gray-900/60 border border-white/10 rounded-xl flex items-center justify-between text-xs">
                <span className="font-bold text-emerald-400 font-mono w-24">Days 1 – 3</span>
                <span className="text-gray-200 flex-1 font-semibold">Requirements Gathering & Architecture Design</span>
                <span className="text-gray-400">OpenAPI Spec & Data Model Definition</span>
              </div>

              <div className="p-3 bg-gray-900/60 border border-white/10 rounded-xl flex items-center justify-between text-xs">
                <span className="font-bold text-emerald-400 font-mono w-24">Days 4 – 6</span>
                <span className="text-gray-200 flex-1 font-semibold">SAP S/4HANA OData Extraction Layer</span>
                <span className="text-gray-400">OAuth 2.0 Auth & API Client Engine</span>
              </div>

              <div className="p-3 bg-gray-900/60 border border-white/10 rounded-xl flex items-center justify-between text-xs">
                <span className="font-bold text-emerald-400 font-mono w-24">Days 7 – 9</span>
                <span className="text-gray-200 flex-1 font-semibold">ETL Transformation & Analytics Star Schema</span>
                <span className="text-gray-400">Currency Conversion & Field Mapping</span>
              </div>

              <div className="p-3 bg-gray-900/60 border border-white/10 rounded-xl flex items-center justify-between text-xs">
                <span className="font-bold text-emerald-400 font-mono w-24">Days 10 – 12</span>
                <span className="text-gray-200 flex-1 font-semibold">Resilience, Rate Limiting & DLQ Replay</span>
                <span className="text-gray-400">Circuit Breaker & Checksum Audit</span>
              </div>

              <div className="p-3 bg-gray-900/60 border border-white/10 rounded-xl flex items-center justify-between text-xs">
                <span className="font-bold text-emerald-400 font-mono w-24">Days 13 – 15</span>
                <span className="text-gray-200 flex-1 font-semibold">Testing, Documentation & Executive Deck</span>
                <span className="text-gray-400">Final Verification & Submission</span>
              </div>
            </div>
          </div>
        )}

        {/* PART E */}
        {activePart === 'PART_E' && (
          <div className="space-y-6 animate-fade-in">
            <div className="border-b border-white/10 pb-4">
              <span className="badge badge-emerald mb-1">PART E: NO-CODE & ENTERPRISE TOOLS GUIDE</span>
              <h2 className="text-xl font-bold text-white font-['Outfit']">Integration Platforms & No-Code Tool Matrix</h2>
              <p className="text-sm text-gray-400">Comparative breakdown of enterprise iPaaS solutions vs custom code frameworks.</p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left text-gray-300">
                <thead className="text-xs text-gray-400 uppercase bg-gray-900/80 border-b border-white/10">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Platform / Tool</th>
                    <th className="px-4 py-3 font-semibold">Primary Focus</th>
                    <th className="px-4 py-3 font-semibold">SAP S/4HANA Connector</th>
                    <th className="px-4 py-3 font-semibold">DLQ & Resilience</th>
                    <th className="px-4 py-3 font-semibold">Best Suited For</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  <tr>
                    <td className="px-4 py-3 font-bold text-emerald-300">SAP Integration Suite (CPI)</td>
                    <td className="px-4 py-3">Native SAP iPaaS</td>
                    <td className="px-4 py-3 text-emerald-400">Native OData / IDoc</td>
                    <td className="px-4 py-3 text-emerald-400">Built-in Queue</td>
                    <td className="px-4 py-3">Enterprise SAP Core Systems</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-bold text-blue-300">MuleSoft Anypoint</td>
                    <td className="px-4 py-3">API-Led Connectivity</td>
                    <td className="px-4 py-3 text-emerald-400">Certified SAP ERP Adapter</td>
                    <td className="px-4 py-3 text-emerald-400">Anypoint MQ & Circuit Breaker</td>
                    <td className="px-4 py-3">Complex Multi-Cloud Architectures</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-bold text-purple-300">Dell Boomi</td>
                    <td className="px-4 py-3">Low-Code Cloud iPaaS</td>
                    <td className="px-4 py-3 text-blue-400">Standard Connector</td>
                    <td className="px-4 py-3 text-amber-400">Atom Queue</td>
                    <td className="px-4 py-3">Mid-Market Enterprise Apps</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-bold text-yellow-300">Make.com / Zapier</td>
                    <td className="px-4 py-3">No-Code Automation</td>
                    <td className="px-4 py-3 text-amber-400">Generic REST Webhook</td>
                    <td className="px-4 py-3 text-rose-400">Basic Error Retries</td>
                    <td className="px-4 py-3">Rapid Prototypes & Lightweight Flows</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* PART F */}
        {activePart === 'PART_F' && (
          <div className="space-y-6 animate-fade-in">
            <div className="border-b border-white/10 pb-4">
              <span className="badge badge-emerald mb-1">PART F: SUBMISSION PROTOCOL & ARTIFACT GENERATOR</span>
              <h2 className="text-xl font-bold text-white font-['Outfit']">Project Artifact Exporter & Submission Verification</h2>
              <p className="text-sm text-gray-400">Export OpenAPI 3.0 specification contract and review final project submission checklist.</p>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-emerald-300 flex items-center gap-2">
                  <FileText className="w-4 h-4" /> OpenAPI 3.0 Integration Specification (YAML)
                </h3>
                <button
                  onClick={handleCopyOpenApi}
                  className="btn-secondary text-xs py-1 px-3"
                >
                  {copiedOpenApi ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" /> Copied to Clipboard!
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" /> Copy OpenAPI YAML
                    </>
                  )}
                </button>
              </div>

              <pre className="code-block text-[11px] max-h-64 text-cyan-200">
                {openApiSpecYaml}
              </pre>
            </div>

            <div className="p-4 bg-gray-900/60 border border-white/10 rounded-xl space-y-2">
              <h3 className="text-sm font-bold text-white font-['Outfit']">FDE Final Submission Protocol Checklist</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs text-gray-300 font-mono">
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-400" /> 1. Functional SAP OData Mock Pipeline
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-400" /> 2. Unified Analytics Star Schema Transformation
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-400" /> 3. Circuit Breaker & DLQ Repair Mechanism
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-400" /> 4. Data Hash Checksum Reconciliation Engine
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-400" /> 5. 5-Level FDE Gamified Simulation Verification
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-400" /> 6. OpenAPI 3.0 Contract & 15-Day Methodology
                </div>
              </div>
            </div>
          </div>
        )}

      </div>

    </div>
  );
}
