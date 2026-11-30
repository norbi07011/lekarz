/**
 * ╔══════════════════════════════════════════════════════════════════════════════╗
 * ║                    CONSCIOUS AGENT SERVICE                                    ║
 * ║                    Komunikacja z "Świadomym" Agentem                          ║
 * ╚══════════════════════════════════════════════════════════════════════════════╝
 * 
 * Agent który:
 * - NIE ZMYŚLA - mówi "nie wiem" jeśli nie znajdzie
 * - PYTA o pozwolenie przed akcjami
 * - MELDUJE co robi, gdzie był, co zapisał
 */

const AGENT_URL = 'http://localhost:5006';

export interface AgentSearchResult {
  query: string;
  results: Array<{
    found: boolean;
    source: string;
    speed: string;
    data: any;
    confidence: number;
    time_taken: number;
    message: string;
  }>;
  sources_checked: Array<[string, string, number]>; // [name, speed, time]
  total_time: number;
  suggestions?: Array<{
    action_type: string;
    description: string;
    estimated_time: string;
    requires_permission: boolean;
  }>;
  message: string;
}

export interface AgentStats {
  total_facts: number;
  total_searches: number;
  disease_compound_links: number;
  safe_substitutes: number;
  categories: Record<string, number>;
  session_id: string;
  session_duration: string;
}

export interface PermissionRequest {
  action: string;
  question: string;
  data_preview: string;
}

class ConsciousAgentService {
  private baseUrl: string;

  constructor() {
    this.baseUrl = AGENT_URL;
  }

  /**
   * Sprawdza czy agent jest dostępny
   */
  async isAvailable(): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseUrl}/api/agent/health`, {
        method: 'GET',
        signal: AbortSignal.timeout(3000)
      });
      return response.ok;
    } catch {
      return false;
    }
  }

  /**
   * Główne wyszukiwanie przez agenta
   * Agent sprawdzi lokalne źródła i zasugeruje akcje internetowe
   */
  async search(query: string): Promise<AgentSearchResult> {
    try {
      const response = await fetch(`${this.baseUrl}/api/agent/search`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query })
      });

      if (!response.ok) {
        throw new Error(`Agent error: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('[ConsciousAgent] Search error:', error);
      throw error;
    }
  }

  /**
   * Wykonuje akcję po uzyskaniu pozwolenia
   * @param actionType - typ akcji (search_pubchem, search_wikipedia, etc.)
   * @param query - zapytanie
   */
  async executeWithPermission(actionType: string, query: string): Promise<any> {
    try {
      const response = await fetch(`${this.baseUrl}/api/agent/execute`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: actionType, query })
      });

      if (!response.ok) {
        throw new Error(`Agent execute error: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('[ConsciousAgent] Execute error:', error);
      throw error;
    }
  }

  /**
   * Zapisuje fakt do pamięci agenta
   */
  async saveFact(
    fact: string, 
    category: string, 
    source: string, 
    url?: string, 
    confidence?: number
  ): Promise<{ success: boolean; message: string }> {
    try {
      const response = await fetch(`${this.baseUrl}/api/agent/save`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          fact, 
          category, 
          source, 
          url: url || '', 
          confidence: confidence || 0.8 
        })
      });

      return await response.json();
    } catch (error) {
      console.error('[ConsciousAgent] Save error:', error);
      return { success: false, message: String(error) };
    }
  }

  /**
   * Pobiera statystyki agenta
   */
  async getStats(): Promise<AgentStats | null> {
    try {
      const response = await fetch(`${this.baseUrl}/api/agent/stats`);
      if (!response.ok) return null;
      return await response.json();
    } catch {
      return null;
    }
  }

  /**
   * Pobiera pełny raport sesji
   */
  async getSessionReport(): Promise<string> {
    try {
      const response = await fetch(`${this.baseUrl}/api/agent/report`);
      if (!response.ok) return 'Agent niedostępny';
      return await response.text();
    } catch {
      return 'Błąd połączenia z agentem';
    }
  }

  /**
   * Formatuje sugestie agenta do wyświetlenia
   */
  formatSuggestions(suggestions: AgentSearchResult['suggestions']): string {
    if (!suggestions || suggestions.length === 0) return '';

    let text = '\n\n🤖 **Mogę poszukać więcej informacji:**\n';
    
    suggestions.forEach((s, i) => {
      const icon = s.action_type.includes('browser') ? '🦊' : 
                   s.action_type.includes('pubchem') ? '🧪' :
                   s.action_type.includes('wiki') ? '📚' : '🌐';
      text += `\n${i + 1}. ${icon} ${s.description}\n   ⏱️ Szacowany czas: ${s.estimated_time}\n`;
    });

    text += '\n**Czy chcesz żebym poszukał?** (odpowiedz numerem lub "tak/nie")';
    
    return text;
  }

  /**
   * Formatuje wyniki wyszukiwania do wyświetlenia w chacie
   */
  formatSearchResults(result: AgentSearchResult): string {
    let text = `🔍 **Szukam: "${result.query}"**\n\n`;

    // Sprawdzone źródła
    text += '📂 **Sprawdzone źródła:**\n';
    result.sources_checked.forEach(([name, speed, time]) => {
      text += `  ${speed} ${name} (${time.toFixed(2)}s)\n`;
    });

    // Wyniki
    if (result.results.length > 0) {
      text += '\n✅ **Znalezione dane:**\n';
      
      result.results.forEach(r => {
        text += `\n**[${r.source}]** (pewność: ${(r.confidence * 100).toFixed(0)}%)\n`;
        
        if (r.data.results) {
          // BioLab results
          r.data.results.slice(0, 3).forEach((item: any) => {
            text += `  • ${item.name || item.compound_name}\n`;
            if (item.description) text += `    ${item.description.slice(0, 100)}...\n`;
          });
        }
        
        if (r.data.facts) {
          // Memory facts
          r.data.facts.slice(0, 3).forEach((fact: any) => {
            text += `  • ${fact.text.slice(0, 150)}...\n`;
          });
        }
      });
    } else {
      text += '\n❌ **Brak wyników w lokalnych źródłach**\n';
    }

    // Sugestie
    if (result.suggestions) {
      text += this.formatSuggestions(result.suggestions);
    }

    text += `\n\n⏱️ Całkowity czas: ${result.total_time.toFixed(2)}s`;

    return text;
  }
}

// Singleton
export const consciousAgentService = new ConsciousAgentService();

// Eksport klasy dla testów
export { ConsciousAgentService };
