/**
 * RDKit Service - PREMIUM EDITION
 * Komunikacja z serwerem Python RDKit + Kalkulator chemiczny
 */

export interface RDKitAnalysis {
  smiles: string;
  formula: string;
  molecularWeight: number;
  exactMass: number;
  logP: number;
  tpsa: number;
  hbdCount: number;
  hbaCount: number;
  rotatableBonds: number;
  rings: number;
  aromaticRings: number;
  heavyAtoms: number;
  atoms: number;
  bonds: number;
  fractionCSP3: number;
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

export interface MolarMassResult {
  formula: string;
  molarMass: number;
  unit: string;
  breakdown: Record<string, { count: number; mass: number }>;
}

export interface ConcentrationResult {
  type: string;
  molarity?: number;
  moles?: number;
  percent?: number;
  concentration?: number;
  unit: string;
  calculation: string;
}

export interface DilutionResult {
  c1: number;
  v1: number;
  c2: number;
  v2: number;
  calculated: string;
  formula: string;
  calculation: string;
}

export interface PhResult {
  type: string;
  pH: number;
  pOH: number;
  calculation: string;
}

export interface ValidationResult {
  aiResult: number;
  correctResult: number;
  difference: number;
  relativeError: number;
  tolerance: number;
  isValid: boolean;
  verdict: string;
}

export interface ChemistryTool {
  name: string;
  description: string;
  parameters: Record<string, string>;
}

export class RDKitService {
  private baseUrl: string = 'http://localhost:5003';
  private isAvailable: boolean = false;

  /**
   * Sprawdź czy serwer RDKit działa
   */
  async checkHealth(): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseUrl}/health`, {
        signal: AbortSignal.timeout(2000)
      });
      this.isAvailable = response.ok;
      return this.isAvailable;
    } catch {
      this.isAvailable = false;
      return false;
    }
  }

  /**
   * Generuj obraz 2D molekuły (PNG)
   */
  async generateImage(smiles: string, width: number = 400, height: number = 300): Promise<string | null> {
    try {
      const response = await fetch(`${this.baseUrl}/api/molecule/image`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ smiles, width, height })
      });

      if (!response.ok) return null;
      const data = await response.json();
      return data.image || null;
    } catch {
      return null;
    }
  }

  /**
   * Generuj SVG molekuły (lepsza jakość)
   */
  async generateSVG(smiles: string, width: number = 400, height: number = 300): Promise<string | null> {
    try {
      const response = await fetch(`${this.baseUrl}/api/molecule/image/svg`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ smiles, width, height })
      });

      if (!response.ok) return null;
      const data = await response.json();
      return data.svg || null;
    } catch {
      return null;
    }
  }

  /**
   * Pełna analiza molekuły
   */
  async analyze(smiles: string): Promise<RDKitAnalysis | null> {
    try {
      const response = await fetch(`${this.baseUrl}/api/molecule/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ smiles })
      });

      if (!response.ok) return null;
      return await response.json();
    } catch {
      return null;
    }
  }

  /**
   * Generuj strukturę 3D (MOL block)
   */
  async generate3D(smiles: string): Promise<string | null> {
    try {
      const response = await fetch(`${this.baseUrl}/api/molecule/3d`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ smiles })
      });

      if (!response.ok) return null;
      const data = await response.json();
      return data.molBlock || null;
    } catch {
      return null;
    }
  }

  /**
   * Konwertuj między formatami
   */
  async convert(
    input: string, 
    inputFormat: 'smiles' | 'inchi' | 'mol', 
    outputFormat: 'smiles' | 'inchi' | 'inchikey' | 'mol'
  ): Promise<string | null> {
    try {
      const response = await fetch(`${this.baseUrl}/api/convert`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ input, inputFormat, outputFormat })
      });

      if (!response.ok) return null;
      const data = await response.json();
      return data.result || null;
    } catch {
      return null;
    }
  }

  /**
   * Porównaj wiele molekuł
   */
  async compare(smilesList: string[]): Promise<any[]> {
    try {
      const response = await fetch(`${this.baseUrl}/api/molecule/compare`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ smiles: smilesList })
      });

      if (!response.ok) return [];
      const data = await response.json();
      return data.molecules || [];
    } catch {
      return [];
    }
  }

  // ==========================================
  // KALKULATOR CHEMICZNY
  // ==========================================

  /**
   * Oblicz masę molową ze wzoru chemicznego
   */
  async calculateMolarMass(formula: string): Promise<MolarMassResult | null> {
    try {
      const response = await fetch(`${this.baseUrl}/api/calculator/molar-mass`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ formula })
      });

      if (!response.ok) return null;
      return await response.json();
    } catch {
      return null;
    }
  }

  /**
   * Oblicz stężenie molowe
   */
  async calculateMolarity(mass: number, molarMass: number, volume: number): Promise<ConcentrationResult | null> {
    try {
      const response = await fetch(`${this.baseUrl}/api/calculator/concentration`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'molarity', mass, molarMass, volume })
      });

      if (!response.ok) return null;
      return await response.json();
    } catch {
      return null;
    }
  }

  /**
   * Oblicz stężenie procentowe
   */
  async calculatePercentConcentration(soluteMass: number, solutionMass: number): Promise<ConcentrationResult | null> {
    try {
      const response = await fetch(`${this.baseUrl}/api/calculator/concentration`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'percent', soluteMass, solutionMass })
      });

      if (!response.ok) return null;
      return await response.json();
    } catch {
      return null;
    }
  }

  /**
   * Oblicz rozcieńczenie C1*V1 = C2*V2
   */
  async calculateDilution(c1?: number, v1?: number, c2?: number, v2?: number): Promise<DilutionResult | null> {
    try {
      const response = await fetch(`${this.baseUrl}/api/calculator/dilution`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ c1, v1, c2, v2 })
      });

      if (!response.ok) return null;
      return await response.json();
    } catch {
      return null;
    }
  }

  /**
   * Oblicz pH mocnego kwasu
   */
  async calculatePhStrongAcid(concentration: number): Promise<PhResult | null> {
    try {
      const response = await fetch(`${this.baseUrl}/api/calculator/ph`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'strong_acid', concentration })
      });

      if (!response.ok) return null;
      return await response.json();
    } catch {
      return null;
    }
  }

  /**
   * Oblicz pH słabego kwasu
   */
  async calculatePhWeakAcid(concentration: number, pKa: number): Promise<PhResult | null> {
    try {
      const response = await fetch(`${this.baseUrl}/api/calculator/ph`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'weak_acid', concentration, pKa })
      });

      if (!response.ok) return null;
      return await response.json();
    } catch {
      return null;
    }
  }

  /**
   * Oblicz pH buforu (Henderson-Hasselbalch)
   */
  async calculatePhBuffer(pKa: number, concAcid: number, concBase: number): Promise<PhResult | null> {
    try {
      const response = await fetch(`${this.baseUrl}/api/calculator/ph`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'buffer', pKa, concAcid, concBase })
      });

      if (!response.ok) return null;
      return await response.json();
    } catch {
      return null;
    }
  }

  /**
   * Prawo gazów doskonałych PV=nRT
   */
  async calculateIdealGas(pressure?: number, volume?: number, moles?: number, temperature?: number): Promise<any> {
    try {
      const response = await fetch(`${this.baseUrl}/api/calculator/ideal-gas`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pressure, volume, moles, temperature })
      });

      if (!response.ok) return null;
      return await response.json();
    } catch {
      return null;
    }
  }

  /**
   * Obliczenia stechiometryczne
   */
  async calculateStoichiometry(massA: number, molarMassA: number, molarMassProduct: number, ratioA: number = 1, ratioProduct: number = 1): Promise<any> {
    try {
      const response = await fetch(`${this.baseUrl}/api/calculator/stoichiometry`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ massA, molarMassA, molarMassProduct, ratioA, ratioProduct })
      });

      if (!response.ok) return null;
      return await response.json();
    } catch {
      return null;
    }
  }

  // ==========================================
  // WALIDACJA OBLICZEŃ AI
  // ==========================================

  /**
   * Waliduj obliczenie AI
   */
  async validateCalculation(type: string, aiResult: number, params: Record<string, any>, tolerance: number = 0.01): Promise<ValidationResult | null> {
    try {
      const response = await fetch(`${this.baseUrl}/api/calculator/validate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type, aiResult, tolerance, ...params })
      });

      if (!response.ok) return null;
      return await response.json();
    } catch {
      return null;
    }
  }

  // ==========================================
  // FUNCTION CALLING
  // ==========================================

  /**
   * Pobierz listę dostępnych narzędzi
   */
  async getAvailableTools(): Promise<ChemistryTool[]> {
    try {
      const response = await fetch(`${this.baseUrl}/api/tools`, {
        method: 'GET'
      });

      if (!response.ok) return [];
      const data = await response.json();
      return data.tools || [];
    } catch {
      return [];
    }
  }

  /**
   * Wykonaj narzędzie (function calling)
   */
  async executeTool(toolName: string, parameters: Record<string, any>): Promise<any> {
    try {
      const response = await fetch(`${this.baseUrl}/api/tools/execute`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tool: toolName, parameters })
      });

      if (!response.ok) {
        const error = await response.json();
        return { error: error.error || 'Błąd wykonania narzędzia' };
      }
      return await response.json();
    } catch (e) {
      return { error: 'Brak połączenia z serwerem RDKit' };
    }
  }

  isServerAvailable(): boolean {
    return this.isAvailable;
  }
}

// Singleton instance
export const rdkitService = new RDKitService();
