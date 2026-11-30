/**
 * ╔══════════════════════════════════════════════════════════════════════════════╗
 * ║                    AGENT APPROVAL PANEL                                       ║
 * ║        Panel akceptacji - Agent melduje co zrobił i czeka na OK              ║
 * ╚══════════════════════════════════════════════════════════════════════════════╝
 */

import React, { useState } from 'react';

export interface AgentWorkItem {
  id: string;
  type: 'calculation' | 'search' | 'modification' | 'creation' | 'analysis';
  tool: string;           // Które narzędzie użył
  description: string;    // Co zrobił
  details: string;        // Szczegóły
  data?: any;            // Dane które utworzył/zmodyfikował
  timestamp: Date;
  status: 'pending' | 'approved' | 'rejected' | 'modified';
}

interface AgentApprovalPanelProps {
  isOpen: boolean;
  onClose: () => void;
  workItems: AgentWorkItem[];
  onApprove: (itemId: string) => void;
  onReject: (itemId: string, reason: string) => void;
  onApproveAll: () => void;
  onModify: (itemId: string, newData: any) => void;
}

export const AgentApprovalPanel: React.FC<AgentApprovalPanelProps> = ({
  isOpen,
  onClose,
  workItems,
  onApprove,
  onReject,
  onApproveAll,
  onModify
}) => {
  const [rejectReason, setRejectReason] = useState<string>('');
  const [selectedItem, setSelectedItem] = useState<string | null>(null);
  const [showRejectDialog, setShowRejectDialog] = useState(false);

  if (!isOpen) return null;

  const pendingItems = workItems.filter(w => w.status === 'pending');
  const approvedItems = workItems.filter(w => w.status === 'approved');
  const rejectedItems = workItems.filter(w => w.status === 'rejected');

  const getTypeIcon = (type: AgentWorkItem['type']) => {
    switch (type) {
      case 'calculation': return 'fa-calculator';
      case 'search': return 'fa-search';
      case 'modification': return 'fa-edit';
      case 'creation': return 'fa-plus-circle';
      case 'analysis': return 'fa-chart-bar';
      default: return 'fa-cog';
    }
  };

  const getTypeColor = (type: AgentWorkItem['type']) => {
    switch (type) {
      case 'calculation': return 'text-cyan-400';
      case 'search': return 'text-blue-400';
      case 'modification': return 'text-yellow-400';
      case 'creation': return 'text-green-400';
      case 'analysis': return 'text-purple-400';
      default: return 'text-slate-400';
    }
  };

  const handleReject = (itemId: string) => {
    setSelectedItem(itemId);
    setShowRejectDialog(true);
  };

  const confirmReject = () => {
    if (selectedItem) {
      onReject(selectedItem, rejectReason);
      setShowRejectDialog(false);
      setRejectReason('');
      setSelectedItem(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
      <div className="bg-gradient-to-br from-slate-900 to-slate-800 border border-amber-500/50 rounded-2xl w-[800px] max-h-[90vh] overflow-hidden shadow-2xl shadow-amber-500/20">
        
        {/* Header */}
        <div className="p-4 border-b border-slate-700 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-amber-500/20 rounded-xl flex items-center justify-center">
              <i className="fa-solid fa-clipboard-check text-amber-400 text-xl"></i>
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Raport Agenta - Do Akceptacji</h2>
              <p className="text-xs text-slate-400">
                Agent wykonał {workItems.length} akcji • {pendingItems.length} oczekuje na akceptację
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            title="Zamknij"
            className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-400 hover:text-white"
          >
            <i className="fa-solid fa-times"></i>
          </button>
        </div>

        {/* Content */}
        <div className="p-4 max-h-[60vh] overflow-y-auto space-y-4">
          
          {/* Pending Items */}
          {pendingItems.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-amber-400 flex items-center gap-2">
                  <i className="fa-solid fa-clock"></i> Oczekujące na akceptację ({pendingItems.length})
                </h3>
                {pendingItems.length > 1 && (
                  <button
                    onClick={onApproveAll}
                    className="px-3 py-1 bg-green-600/20 hover:bg-green-600/30 text-green-400 text-xs font-bold rounded-lg flex items-center gap-1"
                  >
                    <i className="fa-solid fa-check-double"></i> Zatwierdź wszystko
                  </button>
                )}
              </div>

              {pendingItems.map(item => (
                <div 
                  key={item.id}
                  className="bg-slate-800/50 border border-amber-500/30 rounded-xl p-4 space-y-3"
                >
                  {/* Item Header */}
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 bg-slate-900 rounded-lg flex items-center justify-center ${getTypeColor(item.type)}`}>
                        <i className={`fa-solid ${getTypeIcon(item.type)}`}></i>
                      </div>
                      <div>
                        <div className="font-bold text-white">{item.description}</div>
                        <div className="text-xs text-slate-400">
                          Narzędzie: <span className="text-cyan-400">{item.tool}</span> •{' '}
                          {item.timestamp.toLocaleTimeString()}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Details */}
                  <div className="bg-slate-900/50 rounded-lg p-3 text-sm text-slate-300 font-mono whitespace-pre-wrap">
                    {item.details}
                  </div>

                  {/* Data preview */}
                  {item.data && (
                    <div className="bg-slate-900/50 rounded-lg p-3">
                      <div className="text-xs text-slate-500 mb-2">Dane:</div>
                      <pre className="text-xs text-cyan-300 overflow-x-auto">
                        {JSON.stringify(item.data, null, 2)}
                      </pre>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex items-center gap-2 pt-2 border-t border-slate-700">
                    <button
                      onClick={() => onApprove(item.id)}
                      className="flex-1 py-2 bg-green-600/20 hover:bg-green-600/30 text-green-400 font-bold rounded-lg flex items-center justify-center gap-2"
                    >
                      <i className="fa-solid fa-check"></i> Zatwierdź
                    </button>
                    <button
                      onClick={() => handleReject(item.id)}
                      className="flex-1 py-2 bg-red-600/20 hover:bg-red-600/30 text-red-400 font-bold rounded-lg flex items-center justify-center gap-2"
                    >
                      <i className="fa-solid fa-times"></i> Odrzuć
                    </button>
                    <button
                      onClick={() => onModify(item.id, item.data)}
                      className="px-4 py-2 bg-yellow-600/20 hover:bg-yellow-600/30 text-yellow-400 font-bold rounded-lg flex items-center justify-center gap-2"
                    >
                      <i className="fa-solid fa-edit"></i> Edytuj
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Approved Items */}
          {approvedItems.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-sm font-bold text-green-400 flex items-center gap-2">
                <i className="fa-solid fa-check-circle"></i> Zatwierdzone ({approvedItems.length})
              </h3>
              {approvedItems.map(item => (
                <div 
                  key={item.id}
                  className="bg-green-900/20 border border-green-500/30 rounded-lg p-3 flex items-center gap-3"
                >
                  <i className={`fa-solid ${getTypeIcon(item.type)} ${getTypeColor(item.type)}`}></i>
                  <span className="text-sm text-slate-300">{item.description}</span>
                  <span className="ml-auto text-xs text-green-400">✓ Zatwierdzone</span>
                </div>
              ))}
            </div>
          )}

          {/* Rejected Items */}
          {rejectedItems.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-sm font-bold text-red-400 flex items-center gap-2">
                <i className="fa-solid fa-times-circle"></i> Odrzucone ({rejectedItems.length})
              </h3>
              {rejectedItems.map(item => (
                <div 
                  key={item.id}
                  className="bg-red-900/20 border border-red-500/30 rounded-lg p-3 flex items-center gap-3"
                >
                  <i className={`fa-solid ${getTypeIcon(item.type)} ${getTypeColor(item.type)}`}></i>
                  <span className="text-sm text-slate-300 line-through">{item.description}</span>
                  <span className="ml-auto text-xs text-red-400">✗ Odrzucone</span>
                </div>
              ))}
            </div>
          )}

          {/* Empty state */}
          {workItems.length === 0 && (
            <div className="text-center py-12 text-slate-500">
              <i className="fa-solid fa-inbox text-4xl mb-4"></i>
              <p>Agent nie wykonał jeszcze żadnych akcji</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-700 flex items-center justify-between">
          <div className="text-xs text-slate-500">
            <i className="fa-solid fa-info-circle mr-1"></i>
            Przejrzyj i zatwierdź akcje wykonane przez agenta
          </div>
          <button
            onClick={onClose}
            className="px-6 py-2 bg-slate-700 hover:bg-slate-600 text-white font-bold rounded-lg"
          >
            Zamknij
          </button>
        </div>
      </div>

      {/* Reject Dialog */}
      {showRejectDialog && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/50">
          <div className="bg-slate-800 border border-red-500/50 rounded-xl p-6 w-96 space-y-4">
            <h3 className="text-lg font-bold text-red-400">Powód odrzucenia</h3>
            <textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="Dlaczego odrzucasz tę akcję? (opcjonalne)"
              className="w-full h-24 bg-slate-900 border border-slate-700 rounded-lg p-3 text-white text-sm resize-none"
            />
            <div className="flex gap-2">
              <button
                onClick={() => setShowRejectDialog(false)}
                className="flex-1 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg"
              >
                Anuluj
              </button>
              <button
                onClick={confirmReject}
                className="flex-1 py-2 bg-red-600 hover:bg-red-500 text-white rounded-lg"
              >
                Odrzuć
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AgentApprovalPanel;
