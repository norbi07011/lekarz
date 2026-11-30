/**
 * ╔══════════════════════════════════════════════════════════════════════════════╗
 * ║                    DATABASE ANALYZER SERVICE                                  ║
 * ║                    Komunikacja z "Konserwatorem Bazy Danych"                  ║
 * ╚══════════════════════════════════════════════════════════════════════════════╝
 * 
 * Agent który:
 * - Analizuje bazę i znajduje BRAKI
 * - Sugeruje nowe związki do dodania
 * - Czeka na zatwierdzenie przed pobieraniem
 * - Uruchamia się raz dziennie automatycznie
 */

const ANALYZER_URL = 'http://localhost:5007';

export interface CompoundSuggestion {
  id: string;
  name: string;
  type: string;  // 'pochodna', 'spokrewniony', 'metabolit', etc.
  reason: string;
  related_to: string | null;
  priority: number;  // 1-5
  sources: string[];
  created_at: string;
}

export interface AnalyzerStatus {
  agent: string;
  status: string;
  last_analysis: string | null;
  next_analysis: string;
  pending_suggestions: number;
  approved_suggestions: number;
  config: {
    analysis_time: string;
    max_suggestions_per_day: number;
    min_priority: number;
    auto_fetch_priority_5: boolean;
    sources_priority: string[];
    enabled: boolean;
  };
}

export interface AnalysisResult {
  analysis_time: string;
  elapsed_seconds: number;
  new_suggestions: number;
  total_pending: number;
  suggestions: CompoundSuggestion[];
}

export interface FetchResult {
  success: boolean;
  fetched_count: number;
  failed_count: number;
  results: Array<{
    name: string;
    success: boolean;
    data?: any;
    error?: string;
  }>;
}

class DatabaseAnalyzerService {
  private baseUrl: string;

  constructor() {
    this.baseUrl = ANALYZER_URL;
  }

  /**
   * Sprawdza czy serwer analyzer jest dostępny
   */
  async isAvailable(): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseUrl}/health`, {
        method: 'GET',
        signal: AbortSignal.timeout(3000)
      });
      return response.ok;
    } catch {
      return false;
    }
  }

  /**
   * Pobiera status agenta
   */
  async getStatus(): Promise<AnalyzerStatus | null> {
    try {
      const response = await fetch(`${this.baseUrl}/api/analyzer/status`);
      if (!response.ok) throw new Error('Failed to get status');
      return await response.json();
    } catch (error) {
      console.error('[DatabaseAnalyzer] Status error:', error);
      return null;
    }
  }

  /**
   * Pobiera listę oczekujących sugestii
   */
  async getSuggestions(): Promise<{ count: number; suggestions: CompoundSuggestion[] }> {
    try {
      const response = await fetch(`${this.baseUrl}/api/analyzer/suggestions`);
      if (!response.ok) throw new Error('Failed to get suggestions');
      return await response.json();
    } catch (error) {
      console.error('[DatabaseAnalyzer] Suggestions error:', error);
      return { count: 0, suggestions: [] };
    }
  }

  /**
   * Uruchamia analizę bazy TERAZ
   */
  async runAnalysis(): Promise<AnalysisResult | null> {
    try {
      const response = await fetch(`${this.baseUrl}/api/analyzer/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      if (!response.ok) throw new Error('Failed to run analysis');
      return await response.json();
    } catch (error) {
      console.error('[DatabaseAnalyzer] Analysis error:', error);
      return null;
    }
  }

  /**
   * Zatwierdza pojedynczą sugestię
   */
  async approve(suggestionId: string): Promise<{ success: boolean; message: string }> {
    try {
      const response = await fetch(`${this.baseUrl}/api/analyzer/approve/${suggestionId}`, {
        method: 'POST'
      });
      return await response.json();
    } catch (error) {
      console.error('[DatabaseAnalyzer] Approve error:', error);
      return { success: false, message: 'Błąd połączenia' };
    }
  }

  /**
   * Odrzuca sugestię
   */
  async reject(suggestionId: string): Promise<{ success: boolean; message: string }> {
    try {
      const response = await fetch(`${this.baseUrl}/api/analyzer/reject/${suggestionId}`, {
        method: 'POST'
      });
      return await response.json();
    } catch (error) {
      console.error('[DatabaseAnalyzer] Reject error:', error);
      return { success: false, message: 'Błąd połączenia' };
    }
  }

  /**
   * Zatwierdza wszystkie sugestie o priorytecie >= minPriority
   */
  async approveAllHighPriority(minPriority: number = 4): Promise<{ success: boolean; approved_count: number }> {
    try {
      const response = await fetch(`${this.baseUrl}/api/analyzer/approve-all`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ min_priority: minPriority })
      });
      return await response.json();
    } catch (error) {
      console.error('[DatabaseAnalyzer] Approve all error:', error);
      return { success: false, approved_count: 0 };
    }
  }

  /**
   * Pobiera dane dla zatwierdzonych sugestii z internetu
   */
  async fetchApproved(): Promise<FetchResult | null> {
    try {
      const response = await fetch(`${this.baseUrl}/api/analyzer/fetch`, {
        method: 'POST'
      });
      if (!response.ok) throw new Error('Failed to fetch');
      return await response.json();
    } catch (error) {
      console.error('[DatabaseAnalyzer] Fetch error:', error);
      return null;
    }
  }

  /**
   * Zwraca emoji dla priorytetu
   */
  getPriorityEmoji(priority: number): string {
    const emojis: Record<number, string> = {
      1: '⬜',
      2: '🟦',
      3: '🟨',
      4: '🟧',
      5: '🟥'
    };
    return emojis[priority] || '⬜';
  }

  /**
   * Zwraca kolor dla priorytetu (Tailwind)
   */
  getPriorityColor(priority: number): string {
    const colors: Record<number, string> = {
      1: 'text-slate-400',
      2: 'text-blue-400',
      3: 'text-yellow-400',
      4: 'text-orange-400',
      5: 'text-red-400'
    };
    return colors[priority] || 'text-slate-400';
  }

  /**
   * Formatuje typ sugestii po polsku
   */
  formatType(type: string): string {
    const types: Record<string, string> = {
      'pochodna': '🧬 Pochodna',
      'spokrewniony': '🔗 Spokrewniony',
      'metabolit': '⚗️ Metabolit',
      'prolek': '💊 Prolek',
      'analog': '📐 Analog',
      'brakujące_dane': '📝 Uzupełnij dane',
      'luka_kategorii': '📁 Luka kategorii',
      'szukany': '🔍 Szukany'
    };
    return types[type] || type;
  }
}

// Singleton export
export const databaseAnalyzerService = new DatabaseAnalyzerService();
