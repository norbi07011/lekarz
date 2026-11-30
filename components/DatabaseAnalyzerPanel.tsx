/**
 * ╔══════════════════════════════════════════════════════════════════════════════╗
 * ║                    DATABASE ANALYZER PANEL                                    ║
 * ║                    "Konserwator Bazy Danych" - UI                             ║
 * ╚══════════════════════════════════════════════════════════════════════════════╝
 */

import React, { useState, useEffect, useCallback } from 'react';
import { 
  databaseAnalyzerService, 
  CompoundSuggestion, 
  AnalyzerStatus 
} from '../services/databaseAnalyzerService';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export const DatabaseAnalyzerPanel: React.FC<Props> = ({ isOpen, onClose }) => {
  const [status, setStatus] = useState<AnalyzerStatus | null>(null);
  const [suggestions, setSuggestions] = useState<CompoundSuggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // Załaduj dane
  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [statusResult, suggestionsResult] = await Promise.all([
        databaseAnalyzerService.getStatus(),
        databaseAnalyzerService.getSuggestions()
      ]);
      
      setStatus(statusResult);
      setSuggestions(suggestionsResult.suggestions);
    } catch (error) {
      setMessage({ type: 'error', text: 'Błąd połączenia z serwerem Analyzer' });
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    if (isOpen) {
      loadData();
    }
  }, [isOpen, loadData]);

  // Uruchom analizę
  const handleRunAnalysis = async () => {
    setAnalyzing(true);
    setMessage({ type: 'info', text: '🔬 Analizuję bazę danych... (może potrwać do 2 minut)' });
    
    const result = await databaseAnalyzerService.runAnalysis();
    
    if (result) {
      setMessage({ 
        type: 'success', 
        text: `✅ Analiza zakończona! Znaleziono ${result.new_suggestions} nowych sugestii.` 
      });
      await loadData();
    } else {
      setMessage({ type: 'error', text: '❌ Błąd podczas analizy' });
    }
    
    setAnalyzing(false);
  };

  // Zatwierdź sugestię
  const handleApprove = async (id: string) => {
    const result = await databaseAnalyzerService.approve(id);
    if (result.success) {
      setSuggestions(prev => prev.filter(s => s.id !== id));
      setMessage({ type: 'success', text: result.message });
    }
  };

  // Odrzuć sugestię
  const handleReject = async (id: string) => {
    const result = await databaseAnalyzerService.reject(id);
    if (result.success) {
      setSuggestions(prev => prev.filter(s => s.id !== id));
    }
  };

  // Zatwierdź wszystkie wysokiego priorytetu
  const handleApproveAllHighPriority = async () => {
    const result = await databaseAnalyzerService.approveAllHighPriority(4);
    if (result.success) {
      setMessage({ type: 'success', text: `✅ Zatwierdzono ${result.approved_count} sugestii` });
      await loadData();
    }
  };

  // Pobierz zatwierdzone
  const handleFetchApproved = async () => {
    setFetching(true);
    setMessage({ type: 'info', text: '🌐 Pobieram dane z internetu...' });
    
    const result = await databaseAnalyzerService.fetchApproved();
    
    if (result) {
      setMessage({ 
        type: result.fetched_count > 0 ? 'success' : 'error', 
        text: `Pobrano: ${result.fetched_count}, Błędy: ${result.failed_count}` 
      });
      await loadData();
    } else {
      setMessage({ type: 'error', text: '❌ Błąd pobierania' });
    }
    
    setFetching(false);
  };

  // Toggle selection
  const toggleSelect = (id: string) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-cyan-500/30 rounded-xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        
        {/* Header */}
        <div className="p-4 border-b border-slate-700 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🔬</span>
            <div>
              <h2 className="text-xl font-bold text-cyan-400">Konserwator Bazy Danych</h2>
              <p className="text-xs text-slate-400">
                Analiza braków i sugestie nowych związków
              </p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="text-slate-400 hover:text-white text-2xl"
          >
            ×
          </button>
        </div>

        {/* Status bar */}
        {status && (
          <div className="px-4 py-2 bg-slate-800/50 border-b border-slate-700 flex items-center gap-4 text-sm">
            <span className="text-slate-400">
              ⏰ Następna analiza: <span className="text-cyan-400">{status.next_analysis}</span>
            </span>
            <span className="text-slate-400">
              📋 Oczekujące: <span className="text-yellow-400">{status.pending_suggestions}</span>
            </span>
            <span className="text-slate-400">
              ✅ Zatwierdzone: <span className="text-green-400">{status.approved_suggestions}</span>
            </span>
            {status.last_analysis && (
              <span className="text-slate-400">
                🕐 Ostatnia: <span className="text-slate-300">{new Date(status.last_analysis).toLocaleString('pl-PL')}</span>
              </span>
            )}
          </div>
        )}

        {/* Message */}
        {message && (
          <div className={`px-4 py-2 text-sm ${
            message.type === 'success' ? 'bg-green-500/20 text-green-400' :
            message.type === 'error' ? 'bg-red-500/20 text-red-400' :
            'bg-blue-500/20 text-blue-400'
          }`}>
            {message.text}
          </div>
        )}

        {/* Actions */}
        <div className="p-4 border-b border-slate-700 flex gap-2 flex-wrap">
          <button
            onClick={handleRunAnalysis}
            disabled={analyzing}
            className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-600 rounded-lg text-white text-sm font-medium flex items-center gap-2"
          >
            {analyzing ? '⏳ Analizuję...' : '🔬 Uruchom analizę TERAZ'}
          </button>
          
          <button
            onClick={handleApproveAllHighPriority}
            disabled={suggestions.length === 0}
            className="px-4 py-2 bg-green-600 hover:bg-green-500 disabled:bg-slate-600 rounded-lg text-white text-sm font-medium"
          >
            ✅ Zatwierdź wszystkie ⭐⭐⭐⭐+
          </button>
          
          <button
            onClick={handleFetchApproved}
            disabled={fetching || (status?.approved_suggestions ?? 0) === 0}
            className="px-4 py-2 bg-purple-600 hover:bg-purple-500 disabled:bg-slate-600 rounded-lg text-white text-sm font-medium"
          >
            {fetching ? '⏳ Pobieram...' : '🌐 Pobierz zatwierdzone'}
          </button>
          
          <button
            onClick={loadData}
            disabled={loading}
            className="px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg text-white text-sm"
          >
            🔄 Odśwież
          </button>
        </div>

        {/* Suggestions list */}
        <div className="flex-1 overflow-auto p-4">
          {loading ? (
            <div className="text-center py-8 text-slate-400">
              ⏳ Ładowanie...
            </div>
          ) : suggestions.length === 0 ? (
            <div className="text-center py-8 text-slate-400">
              <span className="text-4xl block mb-2">✨</span>
              Brak oczekujących sugestii.<br/>
              Uruchom analizę aby znaleźć braki w bazie.
            </div>
          ) : (
            <div className="space-y-2">
              {suggestions.map(suggestion => (
                <div 
                  key={suggestion.id}
                  className={`bg-slate-800/50 border rounded-lg p-3 flex items-start gap-3 ${
                    selectedIds.has(suggestion.id) ? 'border-cyan-500' : 'border-slate-700'
                  }`}
                >
                  {/* Priority indicator */}
                  <div className="flex flex-col items-center">
                    <span className="text-lg">
                      {databaseAnalyzerService.getPriorityEmoji(suggestion.priority)}
                    </span>
                    <span className={`text-xs ${databaseAnalyzerService.getPriorityColor(suggestion.priority)}`}>
                      {suggestion.priority}⭐
                    </span>
                  </div>
                  
                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium text-white truncate">
                        {suggestion.name}
                      </span>
                      <span className="text-xs px-2 py-0.5 bg-slate-700 rounded text-slate-300">
                        {databaseAnalyzerService.formatType(suggestion.type)}
                      </span>
                    </div>
                    <p className="text-sm text-slate-400 mb-1">
                      {suggestion.reason}
                    </p>
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      {suggestion.related_to && (
                        <span>🔗 {suggestion.related_to}</span>
                      )}
                      <span>📚 {suggestion.sources.join(', ')}</span>
                    </div>
                  </div>
                  
                  {/* Actions */}
                  <div className="flex gap-1">
                    <button
                      onClick={() => handleApprove(suggestion.id)}
                      className="p-2 text-green-400 hover:bg-green-400/20 rounded"
                      title="Zatwierdź"
                    >
                      ✅
                    </button>
                    <button
                      onClick={() => handleReject(suggestion.id)}
                      className="p-2 text-red-400 hover:bg-red-400/20 rounded"
                      title="Odrzuć"
                    >
                      ❌
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer info */}
        <div className="p-3 border-t border-slate-700 text-xs text-slate-500 text-center">
          💡 Agent automatycznie analizuje bazę codziennie o {status?.config?.analysis_time || '03:00'}.
          Zatwierdzone sugestie zostaną pobrane z internetu.
        </div>
      </div>
    </div>
  );
};

export default DatabaseAnalyzerPanel;
