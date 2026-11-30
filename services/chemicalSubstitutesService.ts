/**
 * 🔄 CHEMICAL SUBSTITUTES SERVICE
 * Serwis do wyszukiwania zamienników chemicznych
 * + Baza katynonów i amfetamin
 */

import substitutesData from '../databases/chemical_substitutes.json';
import cathinonesData from '../databases/cathinones_amphetamines_db.json';

// Import typów dla katynonów
export interface CathinoneCompound {
  name: string;
  nameEN: string;
  synonyms?: string[];
  formula: string;
  molarMass: number;
  CAS: string;
  SMILES?: string;
  category: string;
  class?: string;
  pharmacology?: {
    mechanism: string;
    receptors?: string[];
    IC50_DAT?: string;
    IC50_NET?: string;
    IC50_SERT?: string;
    EC50_DA?: string;
    EC50_NE?: string;
    EC50_5HT?: string;
    ratioDA_5HT?: string;
    notes?: string;
  };
  properties?: {
    appearance?: string;
    taste?: string;
    odor?: string;
    solubility?: string;
    meltingPoint?: string;
    boilingPoint?: string;
    pKa?: string;
  };
  dosage?: {
    threshold?: string;
    light?: string;
    common?: string;
    strong?: string;
    heavy?: string;
    routes?: string[];
    WARNING?: string;
    notes?: string;
  };
  effects?: {
    onset?: string;
    peak?: string;
    duration?: string;
    aftereffects?: string;
    positive?: string[];
    negative?: string[];
    character?: string;
  };
  toxicity?: {
    LD50?: string;
    risks?: string[];
    notes?: string;
    WARNING?: string;
  };
  legality: string;
}

export interface Substitute {
  name: string;
  nameEN: string;
  formula: string;
  molarMass: number;
  CAS: string;
  availability: string;
  legality: string;
  matchEffect: number;
  matchTaste: number;
  matchAppearance: number;
  ratio: string;
  ratioExplanation?: string;
  notes: string;
}

export interface BlendComponent {
  name: string;
  weight: number;
  function: string;
}

export interface Blend {
  name: string;
  targetWeight: number;
  components: BlendComponent[];
  matchOverall: number;
  procedure: string;
}

export interface OriginalCompound {
  name: string;
  nameEN: string;
  formula: string;
  molarMass: number;
  CAS: string;
  category: string;
  properties: {
    effect: string;
    taste: string;
    appearance: string;
  };
}

export interface SubstituteEntry {
  original: OriginalCompound;
  substitutes: Substitute[];
  blends?: Blend[];
}

class ChemicalSubstitutesService {
  private data: SubstituteEntry[] = [];
  private cathinones: CathinoneCompound[] = [];

  constructor() {
    this.loadData();
    this.loadCathinones();
  }

  private loadData() {
    try {
      this.data = (substitutesData as any).substitutes || [];
      console.log(`✅ Załadowano bazę zamienników: ${this.data.length} związków`);
    } catch (error) {
      console.error('❌ Błąd ładowania bazy zamienników:', error);
      this.data = [];
    }
  }

  private loadCathinones() {
    try {
      this.cathinones = (cathinonesData as any).compounds || [];
      console.log(`✅ Załadowano bazę katynonów/amfetamin: ${this.cathinones.length} związków`);
    } catch (error) {
      console.error('❌ Błąd ładowania bazy katynonów:', error);
      this.cathinones = [];
    }
  }

  /**
   * Znajdź katynon/amfetaminę po nazwie
   */
  findCathinone(name: string): CathinoneCompound | null {
    const lowerName = name.toLowerCase().trim();
    
    const compound = this.cathinones.find(c => 
      c.name.toLowerCase() === lowerName ||
      c.nameEN.toLowerCase() === lowerName ||
      c.name.toLowerCase().includes(lowerName) ||
      c.nameEN.toLowerCase().includes(lowerName) ||
      c.synonyms?.some(s => s.toLowerCase() === lowerName || s.toLowerCase().includes(lowerName))
    );

    if (compound) {
      console.log(`🧪 Znaleziono katynon: ${compound.name}`);
      return compound;
    }
    return null;
  }

  /**
   * Formatuj dane katynonu dla AI
   */
  formatCathinoneForAI(name: string): string {
    const compound = this.findCathinone(name);
    
    if (!compound) {
      return `\n⚠️ Brak danych o "${name}" w bazie katynonów/amfetamin.\n`;
    }

    let result = `
═══════════════════════════════════════════════════════════════
🧪 DANE Z BAZY KATYNONÓW/AMFETAMIN (ZWERYFIKOWANE):
═══════════════════════════════════════════════════════════════

📊 ZWIĄZEK: ${compound.name} (${compound.nameEN})
${compound.synonyms ? `- Synonimy: ${compound.synonyms.join(', ')}` : ''}
- Wzór: ${compound.formula}
- Masa molowa: ${compound.molarMass} g/mol
- CAS: ${compound.CAS}
${compound.SMILES ? `- SMILES: ${compound.SMILES}` : ''}
- Kategoria: ${compound.category}
${compound.class ? `- Klasa: ${compound.class}` : ''}
- Legalność: ${compound.legality}
`;

    if (compound.pharmacology) {
      result += `
🔬 FARMAKOLOGIA:
- Mechanizm: ${compound.pharmacology.mechanism}
${compound.pharmacology.receptors ? `- Receptory: ${compound.pharmacology.receptors.join(', ')}` : ''}
${compound.pharmacology.IC50_DAT ? `- IC50 DAT: ${compound.pharmacology.IC50_DAT}` : ''}
${compound.pharmacology.IC50_NET ? `- IC50 NET: ${compound.pharmacology.IC50_NET}` : ''}
${compound.pharmacology.IC50_SERT ? `- IC50 SERT: ${compound.pharmacology.IC50_SERT}` : ''}
${compound.pharmacology.EC50_DA ? `- EC50 DA: ${compound.pharmacology.EC50_DA}` : ''}
${compound.pharmacology.EC50_5HT ? `- EC50 5-HT: ${compound.pharmacology.EC50_5HT}` : ''}
${compound.pharmacology.ratioDA_5HT ? `- Ratio DA/5-HT: ${compound.pharmacology.ratioDA_5HT}` : ''}
${compound.pharmacology.notes ? `- Uwagi: ${compound.pharmacology.notes}` : ''}
`;
    }

    if (compound.properties) {
      result += `
📋 WŁAŚCIWOŚCI:
${compound.properties.appearance ? `- Wygląd: ${compound.properties.appearance}` : ''}
${compound.properties.taste ? `- Smak: ${compound.properties.taste}` : ''}
${compound.properties.odor ? `- Zapach: ${compound.properties.odor}` : ''}
${compound.properties.meltingPoint ? `- Temp. topnienia: ${compound.properties.meltingPoint}` : ''}
${compound.properties.pKa ? `- pKa: ${compound.properties.pKa}` : ''}
`;
    }

    if (compound.dosage) {
      result += `
💊 DAWKOWANIE:
${compound.dosage.WARNING ? `⚠️ OSTRZEŻENIE: ${compound.dosage.WARNING}` : ''}
${compound.dosage.threshold ? `- Próg: ${compound.dosage.threshold}` : ''}
${compound.dosage.light ? `- Lekka: ${compound.dosage.light}` : ''}
${compound.dosage.common ? `- Typowa: ${compound.dosage.common}` : ''}
${compound.dosage.strong ? `- Silna: ${compound.dosage.strong}` : ''}
${compound.dosage.heavy ? `- Bardzo silna: ${compound.dosage.heavy}` : ''}
${compound.dosage.routes ? `- Drogi podania: ${compound.dosage.routes.join(', ')}` : ''}
`;
    }

    if (compound.effects) {
      result += `
⏱️ EFEKTY:
${compound.effects.onset ? `- Początek: ${compound.effects.onset}` : ''}
${compound.effects.peak ? `- Szczyt: ${compound.effects.peak}` : ''}
${compound.effects.duration ? `- Czas działania: ${compound.effects.duration}` : ''}
${compound.effects.character ? `- Charakter: ${compound.effects.character}` : ''}
${compound.effects.positive ? `- Pozytywne: ${compound.effects.positive.join(', ')}` : ''}
${compound.effects.negative ? `- Negatywne: ${compound.effects.negative.join(', ')}` : ''}
`;
    }

    if (compound.toxicity) {
      result += `
☠️ TOKSYCZNOŚĆ:
${compound.toxicity.WARNING ? `⚠️ ${compound.toxicity.WARNING}` : ''}
${compound.toxicity.risks ? `- Ryzyka: ${compound.toxicity.risks.join(', ')}` : ''}
${compound.toxicity.notes ? `- Uwagi: ${compound.toxicity.notes}` : ''}
`;
    }

    result += `═══════════════════════════════════════════════════════════════\n`;

    return result;
  }

  /**
   * Pobierz wszystkie katynony z danej rodziny
   */
  getCathinoneFamily(family: string): CathinoneCompound[] {
    const families: Record<string, string[]> = {
      'MMC': ['2-MMC', '3-MMC', '4-MMC', 'Mefedron'],
      'CMC': ['2-CMC', '3-CMC', '4-CMC'],
      'FMC': ['3-FMC', '4-FMC', 'Flephedrone'],
      'BMC': ['3-BMC', '4-BMC'],
      'PVP': ['α-PVP', 'α-PHP', 'α-PiHP', 'MDPV', '2-Me-PVP', 'Pyrowalerone'],
      'MDxx': ['MDA', 'MDMA', 'MDEA', 'MBDB'],
      'bk-MDxx': ['Metylon', 'Butylon', 'Etylon', 'Pentylon'],
      'Pentedrones': ['Pentedron', 'Heksedron', 'NEP', '4-Metylopentedron']
    };

    const familyNames = families[family.toUpperCase()] || [];
    return this.cathinones.filter(c => 
      familyNames.some(fn => 
        c.name.toLowerCase().includes(fn.toLowerCase()) ||
        c.nameEN.toLowerCase().includes(fn.toLowerCase())
      )
    );
  }

  /**
   * Uniwersalne wyszukiwanie - najpierw zamienniki, potem katynony
   */
  findAny(name: string): { type: 'substitute' | 'cathinone' | 'none'; data: any } {
    // Najpierw szukaj w zamiennikach
    const substitute = this.findSubstitutes(name);
    if (substitute) {
      return { type: 'substitute', data: substitute };
    }
    
    // Potem w katynonach
    const cathinone = this.findCathinone(name);
    if (cathinone) {
      return { type: 'cathinone', data: cathinone };
    }
    
    return { type: 'none', data: null };
  }

  /**
   * Formatuj uniwersalnie dla AI
   */
  formatAnyForAI(name: string): string {
    const result = this.findAny(name);
    
    switch (result.type) {
      case 'substitute':
        return this.formatSubstitutesForAI(name);
      case 'cathinone':
        return this.formatCathinoneForAI(name);
      default:
        return `\n⚠️ Brak danych o "${name}" w żadnej z baz.\n`;
    }
  }

  /**
   * Znajdź zamienniki dla substancji
   */
  findSubstitutes(name: string): SubstituteEntry | null {
    const lowerName = name.toLowerCase().trim();
    
    // Szukaj po nazwie polskiej lub angielskiej
    const entry = this.data.find(e => 
      e.original.name.toLowerCase() === lowerName ||
      e.original.nameEN.toLowerCase() === lowerName ||
      e.original.name.toLowerCase().includes(lowerName) ||
      e.original.nameEN.toLowerCase().includes(lowerName)
    );

    if (entry) {
      console.log(`🔄 Znaleziono zamienniki dla: ${entry.original.name}`);
      return entry;
    }

    console.log(`⚠️ Nie znaleziono zamienników dla: ${name}`);
    return null;
  }

  /**
   * Formatuj zamienniki jako tekst dla AI
   */
  formatSubstitutesForAI(name: string): string {
    const entry = this.findSubstitutes(name);
    
    if (!entry) {
      return `\n⚠️ Brak danych o zamiennikach dla "${name}" w bazie.\n`;
    }

    let result = `
═══════════════════════════════════════════════════════════════
🔄 DANE O ZAMIENNIKACH Z BAZY (ZWERYFIKOWANE):
═══════════════════════════════════════════════════════════════

📊 ORYGINAŁ: ${entry.original.name} (${entry.original.nameEN})
- Wzór: ${entry.original.formula}
- Masa molowa: ${entry.original.molarMass} g/mol
- CAS: ${entry.original.CAS}
- Kategoria: ${entry.original.category}
- Efekt: ${entry.original.properties.effect}
- Smak: ${entry.original.properties.taste}
- Wygląd: ${entry.original.properties.appearance}

📋 ZAMIENNIKI:
| Nazwa | Wzór | M [g/mol] | Efekt % | Smak % | Proporcja | Dostępność |
|-------|------|-----------|---------|--------|-----------|------------|
`;

    for (const sub of entry.substitutes) {
      result += `| ${sub.name} | ${sub.formula} | ${sub.molarMass} | ${sub.matchEffect}% | ${sub.matchTaste}% | ${sub.ratio} | ${sub.availability} |\n`;
    }

    // Szczegóły każdego zamiennika
    result += `\n📝 SZCZEGÓŁY ZAMIENNIKÓW:\n`;
    for (const sub of entry.substitutes) {
      result += `
**${sub.name}** (${sub.nameEN}):
- CAS: ${sub.CAS}
- Proporcja: ${sub.ratio} ${sub.ratioExplanation ? `(${sub.ratioExplanation})` : ''}
- Legalność: ${sub.legality}
- Uwagi: ${sub.notes}
`;
    }

    // Mieszanki jeśli istnieją
    if (entry.blends && entry.blends.length > 0) {
      result += `\n⚗️ GOTOWE RECEPTURY MIESZANEK:\n`;
      for (const blend of entry.blends) {
        result += `
**${blend.name}** (na ${blend.targetWeight}g):
| Składnik | Ilość [g] | Funkcja |
|----------|-----------|---------|
`;
        for (const comp of blend.components) {
          result += `| ${comp.name} | ${comp.weight.toFixed(2)} | ${comp.function} |\n`;
        }
        result += `
- Zgodność ogólna: ${blend.matchOverall}%
- Procedura: ${blend.procedure}
`;
      }
    }

    result += `═══════════════════════════════════════════════════════════════\n`;

    return result;
  }

  /**
   * Pobierz wszystkie nazwy z bazy
   */
  getAllCompoundNames(): string[] {
    return this.data.map(e => e.original.name);
  }

  /**
   * Sprawdź czy substancja ma zamienniki w bazie
   */
  hasSubstitutes(name: string): boolean {
    return this.findSubstitutes(name) !== null;
  }

  /**
   * Znajdź wszystkie substancje w danej kategorii
   */
  findByCategory(category: string): SubstituteEntry[] {
    return this.data.filter(e => 
      e.original.category.toLowerCase() === category.toLowerCase()
    );
  }

  /**
   * Wyszukaj substancje po efekcie
   */
  searchByEffect(effectKeyword: string): SubstituteEntry[] {
    const lower = effectKeyword.toLowerCase();
    return this.data.filter(e => 
      e.original.properties.effect.toLowerCase().includes(lower)
    );
  }

  /**
   * Statystyki bazy
   */
  getStats(): { compounds: number; substitutes: number; blends: number; cathinones: number } {
    let substitutesCount = 0;
    let blendsCount = 0;

    for (const entry of this.data) {
      substitutesCount += entry.substitutes.length;
      blendsCount += entry.blends?.length || 0;
    }

    return {
      compounds: this.data.length,
      substitutes: substitutesCount,
      blends: blendsCount,
      cathinones: this.cathinones.length
    };
  }

  /**
   * Pobierz wszystkie nazwy katynonów
   */
  getAllCathinoneNames(): string[] {
    return this.cathinones.map(c => c.name);
  }

  /**
   * Szukaj katynonów po kategorii
   */
  findCathinonesByCategory(category: string): CathinoneCompound[] {
    return this.cathinones.filter(c => 
      c.category.toLowerCase().includes(category.toLowerCase())
    );
  }

  /**
   * Szukaj katynonów po mechanizmie działania
   */
  findCathinonesByMechanism(mechanism: string): CathinoneCompound[] {
    return this.cathinones.filter(c => 
      c.pharmacology?.mechanism?.toLowerCase().includes(mechanism.toLowerCase())
    );
  }
}

// Singleton instance
export const chemicalSubstitutesService = new ChemicalSubstitutesService();

// Export dla użycia w innych modułach
export default chemicalSubstitutesService;
