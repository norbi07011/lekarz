// Cathinones & Amphetamines Database Integration
// Pełna baza syntetycznych katynonów, amfetamin i pochodnych

import cathinonesData from './cathinones_amphetamines_db.json';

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
    source?: string;
  };
  dosage?: {
    threshold?: string;
    light?: string;
    common?: string;
    strong?: string;
    heavy?: string;
    routes?: string[];
    WARNING?: string;
    dangerous?: string;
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

export interface CathinonesDatabase {
  metadata: {
    name: string;
    version: string;
    description: string;
    lastUpdated: string;
    categories: string[];
  };
  compounds: CathinoneCompound[];
}

// Export the database
export const cathinonesDatabase: CathinonesDatabase = cathinonesData as CathinonesDatabase;

// Helper functions
export function searchCathinoneByName(name: string): CathinoneCompound | undefined {
  const lowerName = name.toLowerCase();
  return cathinonesDatabase.compounds.find(c => 
    c.name.toLowerCase().includes(lowerName) ||
    c.nameEN.toLowerCase().includes(lowerName) ||
    c.synonyms?.some(s => s.toLowerCase().includes(lowerName))
  );
}

export function getCathinonesByCategory(category: string): CathinoneCompound[] {
  return cathinonesDatabase.compounds.filter(c => 
    c.category.toLowerCase().includes(category.toLowerCase())
  );
}

export function getCathinonesByClass(chemClass: string): CathinoneCompound[] {
  return cathinonesDatabase.compounds.filter(c => 
    c.class?.toLowerCase().includes(chemClass.toLowerCase())
  );
}

export function getAllCathinones(): CathinoneCompound[] {
  return cathinonesDatabase.compounds;
}

export function getCathinonesCount(): number {
  return cathinonesDatabase.compounds.length;
}

// Export compound families
export const CATHINONE_FAMILIES = {
  MMC: ['2-MMC', '3-MMC', '4-MMC'],
  CMC: ['2-CMC', '3-CMC', '4-CMC'],
  FMC: ['3-FMC', '4-FMC'],
  BMC: ['3-BMC', '4-BMC'],
  EMC: ['3-MEC', '4-EMC'],
  PVP: ['α-PPP', 'α-PBP', 'α-PVP', 'α-PHP', 'α-PiHP', '2-Me-PVP', '3-Me-α-PVP', '4-Me-α-PVP', 'MDPV', 'Pyrowalerone'],
  MDxx: ['MDA', 'MDMA', 'MDEA', 'MBDB'],
  bk_MDxx: ['Metylon', 'Butylon', 'Etylon', 'Pentylon', 'Eutylon', 'Dibutylon'],
  Pentedrones: ['Pentedron', '4-Metylopentedron', 'NEP', 'Heksedron'],
  Fluoroamphetamines: ['2-FA', '4-FA', '3-FMA'],
  Methoxyamphetamines: ['PMA', 'PMMA'],
  Benzofurans: ['5-APB', '6-APB', '5-MAPB']
};

// Pharmacology helpers
export function getCompoundsByMechanism(mechanism: 'SNDRI' | 'NDRI' | 'Releaser'): CathinoneCompound[] {
  return cathinonesDatabase.compounds.filter(c => {
    const mech = c.pharmacology?.mechanism?.toLowerCase() || '';
    switch(mechanism) {
      case 'SNDRI': return mech.includes('sndri');
      case 'NDRI': return mech.includes('ndri') && !mech.includes('sndri');
      case 'Releaser': return mech.includes('uwalniacz') || mech.includes('releaser');
      default: return false;
    }
  });
}

export function getDangerousCompounds(): CathinoneCompound[] {
  return cathinonesDatabase.compounds.filter(c => 
    c.toxicity?.WARNING || 
    c.dosage?.WARNING ||
    c.name.includes('PMA') ||
    c.name.includes('4-MTA')
  );
}

console.log(`[CathinonesDB] Załadowano ${getCathinonesCount()} związków z rodziny katynonów i amfetamin`);

export default cathinonesDatabase;
