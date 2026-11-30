/**
 * BioLab Service - Integracja z nowym backendem Python
 * =====================================================
 * 
 * Ten serwis zastępuje ładowanie JSON w przeglądarce!
 * Zamiast tego odpytuje szybki backend DuckDB + RDKit.
 * 
 * Backend: python_server/biolab_server.py (port 5005)
 */

const BIOLAB_API = 'http://localhost:5005';

export interface CompoundResult {
  id: string;
  name: string;
  formula: string;
  smiles: string;
  molecularWeight: number;
  logP?: number;
  tpsa?: number;
  hbd?: number;
  hba?: number;
  source: string;
  category?: string;
  image?: string;
}

export interface SearchResponse {
  query: string;
  count: number;
  results: CompoundResult[];
  rag_context: string;  // Gotowy kontekst dla AI!
}

export interface AnalysisResult {
  smiles: string;
  formula: string;
  properties: {
    molecularWeight: number;
    exactMass: number;
    logP: number;
    tpsa: number;
    hbd: number;
    hba: number;
    rotatableBonds: number;
    rings: number;
    aromaticRings: number;
    heavyAtoms: number;
  };
  lipinski: {
    mw_ok: boolean;
    logp_ok: boolean;
    hbd_ok: boolean;
    hba_ok: boolean;
    violations: number;
    drugLike: boolean;
  };
  image?: string;
}

export interface RAGResponse {
  query: string;
  keywords_found: string[];
  compounds_found: number;
  context: string;
  results: CompoundResult[];
}

class BioLabService {
  private baseUrl: string;
  private isAvailable: boolean = false;

  constructor() {
    this.baseUrl = BIOLAB_API;
    this.checkHealth();
  }

  /**
   * Sprawdź czy backend działa
   */
  async checkHealth(): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseUrl}/health`, {
        method: 'GET',
        signal: AbortSignal.timeout(3000)
      });
      
      if (response.ok) {
        const data = await response.json();
        console.log('🧬 BioLab Server:', data);
        this.isAvailable = true;
        return true;
      }
    } catch (error) {
      console.warn('⚠️ BioLab Server niedostępny. Uruchom: python python_server/biolab_server.py');
      this.isAvailable = false;
    }
    return false;
  }

  /**
   * Wyszukaj związki chemiczne w bazie
   * Używaj tego zamiast przeszukiwania JSON w przeglądarce!
   */
  async search(query: string, options?: {
    limit?: number;
    category?: string;
    source?: string;
  }): Promise<SearchResponse | null> {
    if (!this.isAvailable) {
      await this.checkHealth();
      if (!this.isAvailable) return null;
    }

    try {
      const params = new URLSearchParams({
        q: query,
        limit: String(options?.limit || 10)
      });
      
      if (options?.category) params.append('category', options.category);
      if (options?.source) params.append('source', options.source);

      const response = await fetch(`${this.baseUrl}/api/search?${params}`);
      
      if (response.ok) {
        return await response.json();
      }
    } catch (error) {
      console.error('Błąd wyszukiwania:', error);
    }
    return null;
  }

  /**
   * Pełna analiza molekuły przez RDKit
   * Precyzyjne obliczenia (masy izotopowe, Lipiński, etc.)
   */
  async analyzeMolecule(smiles: string): Promise<AnalysisResult | null> {
    try {
      const response = await fetch(`${this.baseUrl}/api/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ smiles })
      });

      if (response.ok) {
        return await response.json();
      }
    } catch (error) {
      console.error('Błąd analizy:', error);
    }
    return null;
  }

  /**
   * Oblicz masę molową ze wzoru/SMILES
   */
  async calculateMolarMass(formula: string): Promise<{
    formula: string;
    molarMass: number;
    unit: string;
  } | null> {
    try {
      const response = await fetch(`${this.baseUrl}/api/calculate/molar-mass`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ formula })
      });

      if (response.ok) {
        return await response.json();
      }
    } catch (error) {
      console.error('Błąd obliczeń:', error);
    }
    return null;
  }

  /**
   * 🧠 RAG Query - Pobierz kontekst dla Agenta AI
   * 
   * Użycie:
   * 1. Agent wykrywa pytanie o chemię
   * 2. Wywołuje tę funkcję
   * 3. Otrzymuje kontekst do wstrzyknięcia w prompt
   */
  async getRAGContext(userQuery: string, maxResults: number = 5): Promise<RAGResponse | null> {
    try {
      const response = await fetch(`${this.baseUrl}/api/rag/query`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          query: userQuery,
          max_results: maxResults 
        })
      });

      if (response.ok) {
        return await response.json();
      }
    } catch (error) {
      console.error('Błąd RAG:', error);
    }
    return null;
  }

  /**
   * Znajdź podobne molekuły
   */
  async findSimilar(smiles: string, limit: number = 5): Promise<{
    reference: any;
    similar: CompoundResult[];
  } | null> {
    try {
      const response = await fetch(`${this.baseUrl}/api/similar`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ smiles, limit })
      });

      if (response.ok) {
        return await response.json();
      }
    } catch (error) {
      console.error('Błąd wyszukiwania podobnych:', error);
    }
    return null;
  }

  /**
   * Pobierz statystyki bazy
   */
  async getStats(): Promise<{
    total_compounds: number;
    by_source: { source: string; count: number }[];
  } | null> {
    try {
      const response = await fetch(`${this.baseUrl}/api/stats`);
      if (response.ok) {
        return await response.json();
      }
    } catch (error) {
      console.error('Błąd statystyk:', error);
    }
    return null;
  }

  // ========================
  // 🆕 MISSING COMPOUNDS TRACKING
  // ========================

  /**
   * Pobierz liczbę brakujących związków (do wyświetlenia w badge)
   */
  async getMissingCount(): Promise<number> {
    try {
      const response = await fetch(`${this.baseUrl}/api/compounds/missing`);
      if (response.ok) {
        const data = await response.json();
        return data.count || 0;
      }
    } catch (error) {
      console.error('Błąd pobierania brakujących:', error);
    }
    return 0;
  }

  /**
   * Zgłoś brakujący związek (gdy RAG nie znajdzie)
   */
  async reportMissing(query: string): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseUrl}/api/compounds/missing/add`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query })
      });
      
      if (response.ok) {
        const data = await response.json();
        return data.success;
      }
    } catch (error) {
      console.error('Błąd zgłaszania brakującego:', error);
    }
    return false;
  }

  /**
   * 🧠 RAG Query z automatycznym śledzeniem brakujących
   * Jeśli nie znajdzie wyników - zgłasza jako brakujący
   */
  async getRAGContextWithTracking(userQuery: string, maxResults: number = 5): Promise<RAGResponse & { dataMissing: boolean } | null> {
    const result = await this.getRAGContext(userQuery, maxResults);
    
    if (result) {
      const dataMissing = (result.compounds_found || 0) === 0 && 
                          (!result.medical_found || result.medical_found === 0);
      
      // Jeśli nic nie znaleziono i zapytanie wygląda na chemiczne - zgłoś
      if (dataMissing && this.looksLikeChemicalQuery(userQuery)) {
        await this.reportMissing(this.extractChemicalName(userQuery));
      }
      
      return { ...result, dataMissing };
    }
    
    return null;
  }

  /**
   * Sprawdź czy zapytanie wygląda na chemiczne
   */
  private looksLikeChemicalQuery(query: string): boolean {
    const chemicalPatterns = [
      /\b[A-Z][a-z]?\d*(?:[A-Z][a-z]?\d*)+\b/,  // Wzory jak H2SO4
      /\b(?:co to|czym jest|opowiedz o|jaki|jaka|jakie)\b/i,  // Pytania
      /\b(?:lek|substancja|związek|molekuła|cząsteczka)\b/i,  // Słowa kluczowe
    ];
    
    return chemicalPatterns.some(pattern => pattern.test(query));
  }

  /**
   * Wyciągnij nazwę chemiczną z zapytania
   */
  private extractChemicalName(query: string): string {
    // Usuń popularne frazy pytające
    const cleaned = query
      .replace(/\b(?:co to jest|czym jest|opowiedz o|opisz|wyjaśnij|podaj informacje o)\b/gi, '')
      .replace(/[?!.,]/g, '')
      .trim();
    
    // Zwróć pierwsze 2-3 słowa jako potencjalną nazwę
    return cleaned.split(/\s+/).slice(0, 3).join(' ');
  }

  /**
   * Czy serwer jest dostępny?
   */
  get available(): boolean {
    return this.isAvailable;
  }
}

// Singleton
export const biolabService = new BioLabService();
