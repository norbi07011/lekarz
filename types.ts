
export type ChemistryField = 'ORGANICZNA' | 'NIEORGANICZNA' | 'BIOCHEMIA' | 'ANALITYCZNA' | 'FIZYCZNA' | 'KWANTOWA';
export type SafetyLevel = 'BEZPIECZNE' | 'LEVEL-1' | 'LEVEL-2' | 'LEVEL-3' | 'ZAGROŻENIE';
export type ReportType = 'EKSPERYMENT' | 'TEORIA' | 'ANALIZA-MS' | 'PUBLIKACJA';
export type Methodology = 'Deskryptywna' | 'Teoretyczna' | 'Eksperymentalna' | 'Obliczeniowa';

// ===== MEDYCYNA NATURALNA =====
export type NaturalMedicineCategory = 'ZIOŁA' | 'OWOCE' | 'WARZYWA' | 'GRZYBY' | 'PRZYPRAWY' | 'NASIONA' | 'KORZENIE';
export type TherapeuticEffect = 
  | 'antybakteryjne' | 'przeciwwirusowe' | 'przeciwgrzybicze' 
  | 'przeciwzapalne' | 'przeciwbólowe' | 'przeciwgorączkowe'
  | 'uspokajające' | 'nasenne' | 'antydepresyjne'
  | 'immunostymulujące' | 'antyoksydacyjne' | 'przeciwnowotworowe'
  | 'kardioprotekcyjne' | 'hipotensyjne' | 'hipoglikemiczne'
  | 'hepatoprotekcyjne' | 'nefprotekcyjne' | 'gastroprotekcyjne'
  | 'wykrztuśne' | 'rozkurczowe' | 'moczopędne' | 'żółciopędne'
  | 'inne';

export interface ActiveCompound {
  id: string;
  name: string;
  nameEN?: string;
  formula: string;
  smiles: string;
  molarMass: number;
  effects: TherapeuticEffect[];
  description: string;
  mechanism?: string;
  sources: string[];
  concentration?: string;
  toxicity?: string;
}

export interface MedicinalPlant {
  id: string;
  namePL: string;
  nameEN: string;
  nameLatin: string;
  category: NaturalMedicineCategory;
  family: string;
  image?: string;
  compounds: ActiveCompound[];
  therapeuticUses: string[];
  traditionalUses: string[];
  dosage?: {
    form: string;
    amount: string;
    frequency: string;
  }[];
  contraindications: string[];
  interactions: string[];
  safetyNotes: string[];
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

// ===== SYSTEM ROZMÓW =====
export interface Conversation {
  id: string;
  title: string;
  messages: Message[];
  createdAt: Date;
  updatedAt: Date;
  model?: string;
}

export interface ResearchSection {
  id: string;
  title: string;
  content: string;
}

export interface Source {
  id: string;
  title: string;
  content: string;
}

export interface ResearchJournal {
  title: string;
  scientist: string;
  visualAid?: string;
  sections: ResearchSection[];
  abstract: string;
}

export interface ScienceConfig {
  field: ChemistryField;
  safety: SafetyLevel;
  type: ReportType;
  methodology: Methodology;
  precision: string;
  nomenclature: string;
  authorStyle?: string;
  sources: Source[];
}
