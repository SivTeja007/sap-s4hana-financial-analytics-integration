import React, { useState } from 'react';
import { 
  ShieldCheck, 
  AlertOctagon, 
  RotateCcw, 
  Edit3, 
  CheckCircle2, 
  Hash, 
  FileJson, 
  Database,
  ArrowRightLeft
} from 'lucide-react';

export default function ReconciliationDLQ({
  dlqQueue,
  onReplayDlqItem,
  onClearDlq,
  sapStream,
  transformedStream,
  reconciliationAudit
}) {
  const [selectedDlqItem, setSelectedDlqItem] = useState(null);
  const [editedPayloadText, setEditedPayloadText] = useState('');

  const handleSelectDlq = (item) => {
    setSelectedDlqItem(item);
    setEditedPayloadText(JSON.stringify(item.rawPayload, null, 2));
  };

  const handleSaveAndReplay = () => {
    if (!selectedDlqItem) return;
    try {
      const parsedPayload = JSON.parse(editedPayloadText);
      const repairedItem = {
        ...selectedDlqItem,
        rawPayload: parsedPayload
      };
      onReplayDlqItem(repairedItem);
      setSelectedDlqItem(null);
    } catch (err) {
      alert(`Invalid JSON format: ${err.message}`);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto p-6">
      
      {/* Header */}
      <div className="glass-card p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold font-['Outfit'] text-white">
              Data Reconciliation & Dead Letter Queue (DLQ) Engine
            </h1>
            <span className="badge badge-purple">Governance Console</span>
          </div>
          <p className="text-sm text-gray-400 mt-1">
            Audit checksum hashes between SAP S/4HANA source records and Financial Analytics target tables. Inspect and repair failed transactions.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={onClearDlq}
            disabled={dlqQueue.length === 0}
            className="btn-secondary disabled:opacity-40"
          >
            Clear All DLQ Records
          </button>
        </div>
      </div>

      {/* Reconciliation Audit Summary Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="glass-card p-4">
          <div className="flex items-center justify-between text-gray-400 mb-1">
            <span className="text-xs font-medium">SAP Source Records</span>
            <Database className="w-4 h-4 text-blue-400" />
          </div>
          <div className="text-2xl font-bold text-white font-mono">
            {reconciliationAudit.sourceCount}
          </div>
          <span className="text-[10px] text-gray-400">Extracted from ERP</span>
        </div>

        <div className="glass-card p-4">
          <div className="flex items-center justify-between text-gray-400 mb-1">
            <span className="text-xs font-medium">Ingested Analytics Records</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold text-emerald-400 font-mono">
            {reconciliationAudit.targetCount}
          </div>
          <span className="text-[10px] text-gray-400">Hash Check Verified</span>
        </div>

        <div className="glass-card p-4">
          <div className="flex items-center justify-between text-gray-400 mb-1">
            <span className="text-xs font-medium">Dead Letter Queue (DLQ)</span>
            <AlertOctagon className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-2xl font-bold text-rose-400 font-mono">
            {dlqQueue.length}
          </div>
          <span className="text-[10px] text-gray-400">Failed / Quarantined Records</span>
        </div>

        <div className="glass-card p-4">
          <div className="flex items-center justify-between text-gray-400 mb-1">
            <span className="text-xs font-medium">Audit Compliance Status</span>
            <ShieldCheck className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-lg font-bold font-mono">
            {reconciliationAudit.isReconciled ? (
              <span className="text-emerald-400 flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4" /> 100% RECONCILED
              </span>
            ) : (
              <span className="text-amber-400 flex items-center gap-1">
                <AlertOctagon className="w-4 h-4" /> DRIFT DETECTED
              </span>
            )}
          </div>
          <span className="text-[10px] text-gray-400">Checksum Hash Verification</span>
        </div>
      </div>

      {/* Main DLQ & Repair Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: DLQ Queue Table (5 cols) */}
        <div className="lg:col-span-5 glass-card p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center gap-2">
              <AlertOctagon className="w-4 h-4 text-rose-400" />
              <h3 className="text-sm font-semibold text-gray-200 font-['Outfit']">
                Quarantined DLQ Queue ({dlqQueue.length})
              </h3>
            </div>
            <span className="text-xs text-gray-400">Select to inspect & repair</span>
          </div>

          {dlqQueue.length > 0 ? (
            <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
              {dlqQueue.map((item, index) => (
                <div
                  key={item.dlqId || index}
                  onClick={() => handleSelectDlq(item)}
                  className={`p-3 rounded-lg border cursor-pointer transition-all ${
                    selectedDlqItem?.dlqId === item.dlqId
                      ? 'bg-rose-950/40 border-rose-500 shadow-md'
                      : 'bg-gray-900/60 border-white/5 hover:border-white/20'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-mono mb-1">
                    <span className="text-rose-300 font-bold">Doc #{item.id || 'N/A'}</span>
                    <span className="badge badge-rose text-[9px]">{item.errorCategory || 'ERROR'}</span>
                  </div>
                  <p className="text-xs text-gray-300 line-clamp-1">{item.errorReason}</p>
                  <span className="text-[10px] text-gray-500 block mt-1">Failed at: {item.failedAt}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-20 text-center text-gray-500 text-sm">
              <CheckCircle2 className="w-8 h-8 text-emerald-500/50 mx-auto mb-2" />
              Dead Letter Queue is empty. All SAP OData transactions processed cleanly.
            </div>
          )}
        </div>

        {/* Right Column: DLQ Payload Inspector & Repair Editor (7 cols) */}
        <div className="lg:col-span-7 glass-card p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center gap-2">
              <Edit3 className="w-4 h-4 text-cyan-400" />
              <h3 className="text-sm font-semibold text-gray-200 font-['Outfit']">
                JSON Payload Inspector & Repair Editor
              </h3>
            </div>
            {selectedDlqItem && (
              <span className="badge badge-amber text-[10px]">Manual Intervention Required</span>
            )}
          </div>

          {selectedDlqItem ? (
            <div className="space-y-4">
              <div className="p-3 bg-rose-950/20 border border-rose-900/40 rounded-lg text-xs space-y-1">
                <div className="text-rose-300 font-semibold font-mono">Failure Traceback:</div>
                <div className="text-rose-200">{selectedDlqItem.errorReason}</div>
              </div>

              <div>
                <label className="text-xs text-gray-400 font-medium block mb-1">
                  Editable Raw SAP OData Payload (Fix invalid fields e.g., Decimal values):
                </label>
                <textarea
                  value={editedPayloadText}
                  onChange={(e) => setEditedPayloadText(e.target.value)}
                  rows={12}
                  className="w-full font-mono text-xs p-3 bg-[#070A10] text-cyan-200 border border-white/10 rounded-lg focus:border-cyan-500 focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  onClick={() => setSelectedDlqItem(null)}
                  className="btn-secondary text-xs"
                >
                  Cancel
                </button>

                <button
                  onClick={handleSaveAndReplay}
                  className="btn-primary text-xs bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 shadow-emerald-600/30"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Save Fix & Replay to Pipeline
                </button>
              </div>
            </div>
          ) : (
            <div className="py-24 text-center text-gray-500 text-sm">
              <FileJson className="w-8 h-8 text-gray-600 mx-auto mb-2" />
              Select a quarantined transaction from the DLQ list on the left to inspect and repair JSON payload.
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
