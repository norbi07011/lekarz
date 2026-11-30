import React, { useState } from 'react';
import { rdkitService } from '../services/rdkitService';
import { pubchemService } from '../services/pubchemService';
import { MOLECULE_SMILES } from '../services/chemistryService';

interface ReactionLabProps {
  isOpen: boolean;
  onClose: () => void;
  onSendToChat: (message: string) => void;
}

interface Reagent {
  id: string;
  name: string;
  smiles: string;
  image?: string;
  formula?: string;
  description?: string;
  molarMass?: number;
}

interface ReactionProduct {
  name: string;
  formula: string;
  smiles: string;
  description: string;
  molarMass: number;
  state: 'solid' | 'liquid' | 'gas' | 'aqueous';
  image?: string;
}

interface ReactionInfo {
  products: ReactionProduct[];
  description: string;
  equation: string;
  type: string;
  conditions: string;
  energyChange: 'egzotermiczna' | 'endotermiczna' | 'neutralna';
  safetyLevel: 'bezpieczna' | 'ostrożność' | 'niebezpieczna';
  mechanism?: string;
  applications?: string[];
}

// Rozbudowana baza reakcji z pełnymi danymi
const KNOWN_REACTIONS: Record<string, ReactionInfo> = {
  // ===== REAKCJE KWAS-ZASADA =====
  'HCl+NaOH': {
    products: [
      { name: 'Chlorek sodu', formula: 'NaCl', smiles: '[Na+].[Cl-]', description: 'Sól kuchenna - biały krystaliczny proszek', molarMass: 58.44, state: 'aqueous' },
      { name: 'Woda', formula: 'H₂O', smiles: 'O', description: 'Tlenek wodoru - ciecz bezbarwna', molarMass: 18.02, state: 'liquid' }
    ],
    description: 'Reakcja neutralizacji mocnego kwasu (HCl) z mocną zasadą (NaOH). Powstaje sól i woda.',
    equation: 'HCl + NaOH → NaCl + H₂O',
    type: 'Neutralizacja (kwas-zasada)',
    conditions: 'Temperatura pokojowa, mieszanie',
    energyChange: 'egzotermiczna',
    safetyLevel: 'ostrożność',
    mechanism: 'H⁺ + OH⁻ → H₂O (reakcja jonowa)',
    applications: ['Produkcja soli kuchennej', 'Neutralizacja ścieków', 'Titrymetria']
  },
  'H2SO4+NaOH': {
    products: [
      { name: 'Siarczan sodu', formula: 'Na₂SO₄', smiles: '[Na+].[Na+].[O-]S([O-])(=O)=O', description: 'Sól bezbarwna, rozpuszczalna w wodzie', molarMass: 142.04, state: 'aqueous' },
      { name: 'Woda', formula: 'H₂O', smiles: 'O', description: 'Tlenek wodoru', molarMass: 18.02, state: 'liquid' }
    ],
    description: 'Neutralizacja kwasu siarkowego(VI) zasadą sodową. Powstaje siarczan sodu.',
    equation: 'H₂SO₄ + 2NaOH → Na₂SO₄ + 2H₂O',
    type: 'Neutralizacja',
    conditions: 'Temperatura pokojowa, powolne dodawanie kwasu',
    energyChange: 'egzotermiczna',
    safetyLevel: 'niebezpieczna',
    mechanism: '2H⁺ + SO₄²⁻ + 2Na⁺ + 2OH⁻ → 2Na⁺ + SO₄²⁻ + 2H₂O',
    applications: ['Produkcja detergenów', 'Przemysł papierniczy', 'Produkcja szkła']
  },
  'HNO3+NaOH': {
    products: [
      { name: 'Azotan sodu', formula: 'NaNO₃', smiles: '[Na+].[O-][N+]([O-])=O', description: 'Saletra chilijska - biały proszek', molarMass: 84.99, state: 'aqueous' },
      { name: 'Woda', formula: 'H₂O', smiles: 'O', description: 'Tlenek wodoru', molarMass: 18.02, state: 'liquid' }
    ],
    description: 'Neutralizacja kwasu azotowego(V) zasadą sodową.',
    equation: 'HNO₃ + NaOH → NaNO₃ + H₂O',
    type: 'Neutralizacja',
    conditions: 'Temperatura pokojowa',
    energyChange: 'egzotermiczna',
    safetyLevel: 'ostrożność',
    applications: ['Produkcja nawozów', 'Pirotechnika', 'Konserwacja żywności']
  },

  // ===== REAKCJE METALI Z KWASAMI =====
  'Zn+HCl': {
    products: [
      { name: 'Chlorek cynku', formula: 'ZnCl₂', smiles: '[Zn+2].[Cl-].[Cl-]', description: 'Biała sól, higroskopina', molarMass: 136.30, state: 'aqueous' },
      { name: 'Wodór', formula: 'H₂', smiles: '[H][H]', description: 'Gaz bezbarwny, najlżejszy pierwiastek ↑', molarMass: 2.02, state: 'gas' }
    ],
    description: 'Metal aktywny (Zn) reaguje z kwasem, wypierając wodór. Widoczne pęcherzyki gazu.',
    equation: 'Zn + 2HCl → ZnCl₂ + H₂↑',
    type: 'Wypieranie wodoru (redoks)',
    conditions: 'Temperatura pokojowa, rozdrobniony cynk przyspiesza reakcję',
    energyChange: 'egzotermiczna',
    safetyLevel: 'ostrożność',
    mechanism: 'Zn⁰ → Zn²⁺ + 2e⁻ (utlenianie)\n2H⁺ + 2e⁻ → H₂ (redukcja)',
    applications: ['Laboratoryjne otrzymywanie wodoru', 'Galwanizacja', 'Lutowanie']
  },
  'Fe+HCl': {
    products: [
      { name: 'Chlorek żelaza(II)', formula: 'FeCl₂', smiles: '[Fe+2].[Cl-].[Cl-]', description: 'Zielonkawy roztwór', molarMass: 126.75, state: 'aqueous' },
      { name: 'Wodór', formula: 'H₂', smiles: '[H][H]', description: 'Gaz bezbarwny ↑', molarMass: 2.02, state: 'gas' }
    ],
    description: 'Żelazo reaguje z kwasem solnym tworząc chlorek żelaza(II) i wodór.',
    equation: 'Fe + 2HCl → FeCl₂ + H₂↑',
    type: 'Wypieranie wodoru',
    conditions: 'Temperatura pokojowa, reakcja wolniejsza niż z cynkiem',
    energyChange: 'egzotermiczna',
    safetyLevel: 'ostrożność',
    mechanism: 'Fe⁰ → Fe²⁺ + 2e⁻',
    applications: ['Trawienie metali', 'Produkcja chlorku żelaza']
  },
  'Mg+HCl': {
    products: [
      { name: 'Chlorek magnezu', formula: 'MgCl₂', smiles: '[Mg+2].[Cl-].[Cl-]', description: 'Biała sól, silnie higroskopina', molarMass: 95.21, state: 'aqueous' },
      { name: 'Wodór', formula: 'H₂', smiles: '[H][H]', description: 'Gaz bezbarwny ↑', molarMass: 2.02, state: 'gas' }
    ],
    description: 'Magnez gwałtownie reaguje z kwasem solnym. Bardzo szybka reakcja!',
    equation: 'Mg + 2HCl → MgCl₂ + H₂↑',
    type: 'Wypieranie wodoru',
    conditions: 'Temperatura pokojowa, reakcja gwałtowna',
    energyChange: 'egzotermiczna',
    safetyLevel: 'ostrożność',
    applications: ['Demonstracje chemiczne', 'Ogniwa galwaniczne']
  },

  // ===== REAKCJE METALI ALKALICZNYCH Z WODĄ =====
  'Na+H2O': {
    products: [
      { name: 'Wodorotlenek sodu', formula: 'NaOH', smiles: '[Na+].[OH-]', description: 'Soda kaustyczna - silna zasada!', molarMass: 40.00, state: 'aqueous' },
      { name: 'Wodór', formula: 'H₂', smiles: '[H][H]', description: 'Gaz palny ↑ UWAGA: może się zapalić!', molarMass: 2.02, state: 'gas' }
    ],
    description: '⚠️ NIEBEZPIECZNA! Sód gwałtownie reaguje z wodą. Może nastąpić zapłon wodoru!',
    equation: '2Na + 2H₂O → 2NaOH + H₂↑ 🔥',
    type: 'Reakcja metalu z wodą (redoks)',
    conditions: 'Temperatura pokojowa, reakcja gwałtowna i egzotermiczna',
    energyChange: 'egzotermiczna',
    safetyLevel: 'niebezpieczna',
    mechanism: '2Na⁰ → 2Na⁺ + 2e⁻\n2H₂O + 2e⁻ → H₂ + 2OH⁻',
    applications: ['Demonstracja reaktywności metali alkalicznych']
  },
  'K+H2O': {
    products: [
      { name: 'Wodorotlenek potasu', formula: 'KOH', smiles: '[K+].[OH-]', description: 'Silna zasada, żrąca', molarMass: 56.11, state: 'aqueous' },
      { name: 'Wodór', formula: 'H₂', smiles: '[H][H]', description: 'Gaz palny ↑ ZAPALA SIĘ!', molarMass: 2.02, state: 'gas' }
    ],
    description: '⚠️ BARDZO NIEBEZPIECZNA! Potas reaguje gwałtowniej niż sód. Fioletowy płomień!',
    equation: '2K + 2H₂O → 2KOH + H₂↑ 🔥',
    type: 'Reakcja metalu z wodą',
    conditions: 'Reakcja gwałtowna, zapłon wodoru',
    energyChange: 'egzotermiczna',
    safetyLevel: 'niebezpieczna',
    applications: ['Demonstracja reaktywności metali']
  },

  // ===== REAKCJE SYNTEZY =====
  'H2+O2': {
    products: [
      { name: 'Woda', formula: 'H₂O', smiles: 'O', description: 'Tlenek wodoru - produkt syntezy', molarMass: 18.02, state: 'liquid' }
    ],
    description: '⚠️ WYBUCHOWA! Mieszanina wodoru z tlenem (gaz piorunujący) wybucha przy iskrze.',
    equation: '2H₂ + O₂ → 2H₂O 💥',
    type: 'Synteza (spalanie)',
    conditions: 'Wymagana inicjacja (iskra, płomień), reakcja wybuchowa',
    energyChange: 'egzotermiczna',
    safetyLevel: 'niebezpieczna',
    mechanism: 'Reakcja łańcuchowa rodnikowa',
    applications: ['Rakiety (paliwo), Ogniwa paliwowe', 'Palniki wodorowe']
  },
  'N2+H2': {
    products: [
      { name: 'Amoniak', formula: 'NH₃', smiles: 'N', description: 'Gaz o ostrym zapachu, zasadowy', molarMass: 17.03, state: 'gas' }
    ],
    description: 'Proces Habera-Boscha - przemysłowa synteza amoniaku. Wymaga katalizatora!',
    equation: 'N₂ + 3H₂ ⇌ 2NH₃',
    type: 'Synteza (równowaga chemiczna)',
    conditions: '400-500°C, 150-300 atm, katalizator Fe₃O₄',
    energyChange: 'egzotermiczna',
    safetyLevel: 'ostrożność',
    mechanism: 'Adsorpcja na katalizatorze → dysocjacja N₂ → reakcja z H',
    applications: ['Produkcja nawozów azotowych', 'Produkcja kwasu azotowego', 'Chłodnictwo']
  },

  // ===== REAKCJE ORGANICZNE =====
  'etanol+kwas_octowy': {
    products: [
      { name: 'Octan etylu', formula: 'CH₃COOC₂H₅', smiles: 'CCOC(C)=O', description: 'Ester o zapachu gruszkowym 🍐', molarMass: 88.11, state: 'liquid' },
      { name: 'Woda', formula: 'H₂O', smiles: 'O', description: 'Produkt uboczny', molarMass: 18.02, state: 'liquid' }
    ],
    description: 'Estryfikacja - alkohol + kwas karboksylowy → ester + woda. Zapach owoców!',
    equation: 'C₂H₅OH + CH₃COOH ⇌ CH₃COOC₂H₅ + H₂O',
    type: 'Estryfikacja (kondensacja)',
    conditions: 'Kat. H₂SO₄ (stężony), ogrzewanie, reakcja odwracalna',
    energyChange: 'endotermiczna',
    safetyLevel: 'ostrożność',
    mechanism: 'Atak nukleofilowy -OH na C=O, eliminacja H₂O',
    applications: ['Rozpuszczalniki', 'Aromaty spożywcze', 'Produkcja lakierów']
  },
  'metanol+kwas_octowy': {
    products: [
      { name: 'Octan metylu', formula: 'CH₃COOCH₃', smiles: 'COC(C)=O', description: 'Ester o zapachu jabłkowym 🍎', molarMass: 74.08, state: 'liquid' },
      { name: 'Woda', formula: 'H₂O', smiles: 'O', description: 'Produkt uboczny', molarMass: 18.02, state: 'liquid' }
    ],
    description: 'Estryfikacja metanolu z kwasem octowym.',
    equation: 'CH₃OH + CH₃COOH ⇌ CH₃COOCH₃ + H₂O',
    type: 'Estryfikacja',
    conditions: 'Kat. H₂SO₄, ogrzewanie',
    energyChange: 'endotermiczna',
    safetyLevel: 'ostrożność',
    applications: ['Rozpuszczalnik', 'Paliwo']
  },

  // ===== SPALANIE =====
  'glukoza+O2': {
    products: [
      { name: 'Dwutlenek węgla', formula: 'CO₂', smiles: 'O=C=O', description: 'Gaz bezbarwny, produkt oddychania', molarMass: 44.01, state: 'gas' },
      { name: 'Woda', formula: 'H₂O', smiles: 'O', description: 'Para wodna', molarMass: 18.02, state: 'gas' }
    ],
    description: 'Spalanie glukozy - podstawa oddychania komórkowego. Uwalnia energię (ATP)!',
    equation: 'C₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O + energia',
    type: 'Spalanie (utlenianie)',
    conditions: 'W organizmie: enzymy, 37°C; Spalanie: płomień',
    energyChange: 'egzotermiczna',
    safetyLevel: 'bezpieczna',
    mechanism: 'Glikoliza → Cykl Krebsa → Łańcuch oddechowy',
    applications: ['Oddychanie komórkowe', 'Fermentacja', 'Metabolizm']
  },
  'etanol+O2': {
    products: [
      { name: 'Dwutlenek węgla', formula: 'CO₂', smiles: 'O=C=O', description: 'Gaz bezbarwny', molarMass: 44.01, state: 'gas' },
      { name: 'Woda', formula: 'H₂O', smiles: 'O', description: 'Para wodna', molarMass: 18.02, state: 'gas' }
    ],
    description: 'Całkowite spalanie etanolu. Niebieski płomień.',
    equation: 'C₂H₅OH + 3O₂ → 2CO₂ + 3H₂O',
    type: 'Spalanie całkowite',
    conditions: 'Płomień, nadmiar tlenu',
    energyChange: 'egzotermiczna',
    safetyLevel: 'ostrożność',
    applications: ['Paliwo (bioetanol)', 'Dezynfekcja', 'Palniki spirytusowe']
  },

  // ===== HYDROLIZA =====
  'aspiryna+NaOH': {
    products: [
      { name: 'Salicylan sodu', formula: 'C₇H₅NaO₃', smiles: '[Na+].OC1=CC=CC=C1C([O-])=O', description: 'Sól kwasu salicylowego', molarMass: 160.10, state: 'aqueous' },
      { name: 'Octan sodu', formula: 'CH₃COONa', smiles: '[Na+].CC([O-])=O', description: 'Sól kwasu octowego', molarMass: 82.03, state: 'aqueous' },
      { name: 'Woda', formula: 'H₂O', smiles: 'O', description: 'Produkt hydrolizy', molarMass: 18.02, state: 'liquid' }
    ],
    description: 'Hydroliza zasadowa aspiryny - rozpad wiązania estrowego.',
    equation: 'C₉H₈O₄ + 2NaOH → C₇H₅NaO₃ + CH₃COONa + H₂O',
    type: 'Hydroliza zasadowa (zmydlanie)',
    conditions: 'Roztwór NaOH, ogrzewanie przyspiesza reakcję',
    energyChange: 'egzotermiczna',
    safetyLevel: 'ostrożność',
    mechanism: 'Atak OH⁻ na grupę estrową C=O',
    applications: ['Analiza leków', 'Rozkład aspiryny w organizmie']
  },

  // ===== REAKCJE STRĄCENIOWE =====
  'NaCl+AgNO3': {
    products: [
      { name: 'Chlorek srebra', formula: 'AgCl', smiles: '[Ag+].[Cl-]', description: 'Biały osad, nierozpuszczalny ↓', molarMass: 143.32, state: 'solid' },
      { name: 'Azotan sodu', formula: 'NaNO₃', smiles: '[Na+].[O-][N+]([O-])=O', description: 'Sól rozpuszczona', molarMass: 84.99, state: 'aqueous' }
    ],
    description: 'Reakcja strąceniowa - powstaje biały osad AgCl. Test na jony chlorkowe!',
    equation: 'NaCl + AgNO₃ → AgCl↓ + NaNO₃',
    type: 'Strącanie (wymiana jonów)',
    conditions: 'Temperatura pokojowa, mieszanie',
    energyChange: 'neutralna',
    safetyLevel: 'ostrożność',
    mechanism: 'Ag⁺(aq) + Cl⁻(aq) → AgCl(s)',
    applications: ['Test jakościowy na Cl⁻', 'Fotografia analogowa', 'Analityka']
  },
  'NaOH+CuSO4': {
    products: [
      { name: 'Wodorotlenek miedzi(II)', formula: 'Cu(OH)₂', smiles: '[Cu+2].[OH-].[OH-]', description: 'Niebieski galaretowaty osad ↓', molarMass: 97.56, state: 'solid' },
      { name: 'Siarczan sodu', formula: 'Na₂SO₄', smiles: '[Na+].[Na+].[O-]S([O-])(=O)=O', description: 'Sól rozpuszczona', molarMass: 142.04, state: 'aqueous' }
    ],
    description: 'Piękny niebieski osad wodorotlenku miedzi(II). Test na jony Cu²⁺!',
    equation: '2NaOH + CuSO₄ → Cu(OH)₂↓ + Na₂SO₄',
    type: 'Strącanie',
    conditions: 'Temperatura pokojowa',
    energyChange: 'neutralna',
    safetyLevel: 'ostrożność',
    mechanism: 'Cu²⁺(aq) + 2OH⁻(aq) → Cu(OH)₂(s)',
    applications: ['Test na jony miedzi', 'Produkcja tlenku miedzi']
  }
};

// Dostępne odczynniki z opisami
const AVAILABLE_REAGENTS: Record<string, { smiles: string; formula: string; description: string; category: string }> = {
  // ===== KWASY =====
  'HCl': { smiles: 'Cl', formula: 'HCl', description: 'Kwas solny (chlorowodorowy)', category: 'Kwasy' },
  'H2SO4': { smiles: 'OS(=O)(=O)O', formula: 'H₂SO₄', description: 'Kwas siarkowy(VI) - stężony żrący!', category: 'Kwasy' },
  'HNO3': { smiles: 'O=[N+]([O-])O', formula: 'HNO₃', description: 'Kwas azotowy(V) - utleniający', category: 'Kwasy' },
  'kwas_octowy': { smiles: 'CC(=O)O', formula: 'CH₃COOH', description: 'Kwas octowy (etanowy)', category: 'Kwasy' },
  'H3PO4': { smiles: 'OP(=O)(O)O', formula: 'H₃PO₄', description: 'Kwas fosforowy(V)', category: 'Kwasy' },
  
  // ===== ZASADY =====
  'NaOH': { smiles: '[Na+].[OH-]', formula: 'NaOH', description: 'Wodorotlenek sodu (soda kaustyczna)', category: 'Zasady' },
  'KOH': { smiles: '[K+].[OH-]', formula: 'KOH', description: 'Wodorotlenek potasu', category: 'Zasady' },
  'NH3': { smiles: 'N', formula: 'NH₃', description: 'Amoniak - gaz o ostrym zapachu', category: 'Zasady' },
  'Ca(OH)2': { smiles: '[Ca+2].[OH-].[OH-]', formula: 'Ca(OH)₂', description: 'Wodorotlenek wapnia (wapno gaszone)', category: 'Zasady' },
  
  // ===== METALE =====
  'Na': { smiles: '[Na]', formula: 'Na', description: 'Sód - metal alkaliczny, reaktywny!', category: 'Metale' },
  'K': { smiles: '[K]', formula: 'K', description: 'Potas - bardzo reaktywny!', category: 'Metale' },
  'Mg': { smiles: '[Mg]', formula: 'Mg', description: 'Magnez - lekki metal', category: 'Metale' },
  'Zn': { smiles: '[Zn]', formula: 'Zn', description: 'Cynk - metal przejściowy', category: 'Metale' },
  'Fe': { smiles: '[Fe]', formula: 'Fe', description: 'Żelazo', category: 'Metale' },
  'Cu': { smiles: '[Cu]', formula: 'Cu', description: 'Miedź - czerwonawy metal', category: 'Metale' },
  'Al': { smiles: '[Al]', formula: 'Al', description: 'Glin - lekki metal', category: 'Metale' },
  
  // ===== SOLE =====
  'NaCl': { smiles: '[Na+].[Cl-]', formula: 'NaCl', description: 'Chlorek sodu (sól kuchenna)', category: 'Sole' },
  'CuSO4': { smiles: '[Cu+2].[O-]S([O-])(=O)=O', formula: 'CuSO₄', description: 'Siarczan miedzi(II) - niebieski', category: 'Sole' },
  'AgNO3': { smiles: '[Ag+].[O-][N+]([O-])=O', formula: 'AgNO₃', description: 'Azotan srebra - barwi skórę!', category: 'Sole' },
  'FeCl3': { smiles: '[Fe+3].[Cl-].[Cl-].[Cl-]', formula: 'FeCl₃', description: 'Chlorek żelaza(III)', category: 'Sole' },
  
  // ===== GAZY =====
  'H2O': { smiles: 'O', formula: 'H₂O', description: 'Woda - tlenek wodoru', category: 'Rozpuszczalniki' },
  'H2': { smiles: '[H][H]', formula: 'H₂', description: 'Wodór - gaz palny!', category: 'Gazy' },
  'O2': { smiles: 'O=O', formula: 'O₂', description: 'Tlen - podtrzymuje spalanie', category: 'Gazy' },
  'N2': { smiles: 'N#N', formula: 'N₂', description: 'Azot - gaz obojętny', category: 'Gazy' },
  'CO2': { smiles: 'O=C=O', formula: 'CO₂', description: 'Dwutlenek węgla', category: 'Gazy' },
  'Cl2': { smiles: 'ClCl', formula: 'Cl₂', description: 'Chlor - gaz trujący!', category: 'Gazy' },
  
  // ===== ZWIĄZKI ORGANICZNE =====
  'etanol': { smiles: 'CCO', formula: 'C₂H₅OH', description: 'Alkohol etylowy', category: 'Organiczne' },
  'metanol': { smiles: 'CO', formula: 'CH₃OH', description: 'Alkohol metylowy - trujący!', category: 'Organiczne' },
  'glukoza': { smiles: 'OC[C@H]1OC(O)[C@H](O)[C@@H](O)[C@@H]1O', formula: 'C₆H₁₂O₆', description: 'Cukier gronowy', category: 'Organiczne' },
  'kofeina': { smiles: 'CN1C=NC2=C1C(=O)N(C(=O)N2C)C', formula: 'C₈H₁₀N₄O₂', description: 'Alkaloid z kawy', category: 'Organiczne' },
  'aspiryna': { smiles: 'CC(=O)OC1=CC=CC=C1C(=O)O', formula: 'C₉H₈O₄', description: 'Kwas acetylosalicylowy', category: 'Organiczne' },
  'paracetamol': { smiles: 'CC(=O)NC1=CC=C(O)C=C1', formula: 'C₈H₉NO₂', description: 'Lek przeciwbólowy', category: 'Organiczne' },
  'aceton': { smiles: 'CC(=O)C', formula: 'CH₃COCH₃', description: 'Rozpuszczalnik organiczny', category: 'Organiczne' },
  'benzen': { smiles: 'c1ccccc1', formula: 'C₆H₆', description: 'Węglowodór aromatyczny', category: 'Organiczne' },
};

export const ReactionLab: React.FC<ReactionLabProps> = ({ isOpen, onClose, onSendToChat }) => {
  const [reagents, setReagents] = useState<Reagent[]>([]);
  const [reactionInfo, setReactionInfo] = useState<ReactionInfo | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [customSmiles, setCustomSmiles] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const categories = ['all', ...new Set(Object.values(AVAILABLE_REAGENTS).map(r => r.category))];

  const addReagent = async (name: string, info: { smiles: string; formula: string; description: string }) => {
    if (reagents.length >= 4) return;
    
    setIsLoading(true);
    let image: string | undefined;

    const rdkitOk = await rdkitService.checkHealth();
    if (rdkitOk) {
      const analysis = await rdkitService.analyze(info.smiles);
      if (analysis) {
        image = analysis.image;
      }
    } else {
      image = pubchemService.getStructureImageUrl(name, 150);
    }

    const newReagent: Reagent = {
      id: Date.now().toString(),
      name,
      smiles: info.smiles,
      formula: info.formula,
      description: info.description,
      image
    };

    const newReagents = [...reagents, newReagent];
    setReagents(newReagents);
    setIsLoading(false);
    
    checkReaction(newReagents);
  };

  const removeReagent = (id: string) => {
    const newReagents = reagents.filter(r => r.id !== id);
    setReagents(newReagents);
    checkReaction(newReagents);
  };

  const checkReaction = async (currentReagents: Reagent[]) => {
    if (currentReagents.length < 2) {
      setReactionInfo(null);
      return;
    }

    const reagentNames = currentReagents.map(r => r.name).sort();
    const reactionKey1 = reagentNames.join('+');
    const reactionKey2 = reagentNames.reverse().join('+');

    const knownReaction = KNOWN_REACTIONS[reactionKey1] || KNOWN_REACTIONS[reactionKey2];

    if (knownReaction) {
      setIsLoading(true);
      
      // Generuj obrazy produktów przez RDKit
      const rdkitOk = await rdkitService.checkHealth();
      const productsWithImages = await Promise.all(
        knownReaction.products.map(async (product) => {
          let image: string | undefined;
          if (rdkitOk) {
            const img = await rdkitService.generateImage(product.smiles, 120, 100);
            if (img) image = img;
          }
          return { ...product, image };
        })
      );

      setReactionInfo({
        ...knownReaction,
        products: productsWithImages
      });
      setIsLoading(false);
    } else {
      setReactionInfo(null);
    }
  };

  const askAIAboutReaction = () => {
    const reagentList = reagents.map(r => `${r.name} (${r.formula})`).join(' + ');
    const message = `🧪 Przeanalizuj szczegółowo reakcję chemiczną:

**Substraty:** ${reagentList}

Podaj:
1. **Produkty reakcji** z wzorami sumarycznymi i strukturalnymi
2. **Zbilansowane równanie reakcji**
3. **Typ reakcji** (np. redoks, neutralizacja, substytucja)
4. **Warunki reakcji** (temperatura, katalizator, ciśnienie)
5. **Czy reakcja jest egzo- czy endotermiczna?**
6. **Mechanizm reakcji** (krok po kroku)
7. **Bezpieczeństwo** - czy jest niebezpieczna?
8. **Zastosowania praktyczne** tej reakcji`;
    
    onSendToChat(message);
    onClose();
  };

  const clearAll = () => {
    setReagents([]);
    setReactionInfo(null);
  };

  const filteredReagents = Object.entries(AVAILABLE_REAGENTS).filter(([name, info]) => {
    const matchesSearch = name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         info.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || info.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const getSafetyColor = (level: string) => {
    switch (level) {
      case 'bezpieczna': return 'bg-green-100 text-green-800';
      case 'ostrożność': return 'bg-yellow-100 text-yellow-800';
      case 'niebezpieczna': return 'bg-red-100 text-red-800';
      default: return 'bg-slate-100 text-slate-800';
    }
  };

  const getEnergyIcon = (energy: string) => {
    switch (energy) {
      case 'egzotermiczna': return '🔥';
      case 'endotermiczna': return '❄️';
      default: return '⚖️';
    }
  };

  const getStateIcon = (state: string) => {
    switch (state) {
      case 'solid': return '�ite';
      case 'liquid': return '💧';
      case 'gas': return '💨↑';
      case 'aqueous': return '(aq)';
      default: return '';
    }
  };

  const getStateLabel = (state: string) => {
    switch (state) {
      case 'solid': return 'stały (osad)';
      case 'liquid': return 'ciekły';
      case 'gas': return 'gazowy';
      case 'aqueous': return 'roztwór wodny';
      default: return '';
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-6xl max-h-[95vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-200 bg-gradient-to-r from-emerald-600 via-blue-600 to-purple-600 text-white">
          <div className="flex items-center gap-3">
            <i className="fa-solid fa-flask-vial text-2xl"></i>
            <div>
              <h2 className="text-lg font-bold">🔬 Profesjonalne Laboratorium Reakcji</h2>
              <p className="text-xs opacity-80">Mieszaj substancje i obserwuj szczegółowe reakcje chemiczne</p>
            </div>
          </div>
          <button onClick={onClose} className="text-white/80 hover:text-white text-xl" title="Zamknij">
            <i className="fa-solid fa-xmark"></i>
          </button>
        </div>

        <div className="flex-1 overflow-auto p-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Panel wyboru odczynników */}
            <div className="space-y-3">
              <h3 className="font-bold text-slate-700 flex items-center gap-2">
                <i className="fa-solid fa-vials text-blue-500"></i>
                Odczynniki ({Object.keys(AVAILABLE_REAGENTS).length})
              </h3>
              
              {/* Filtr kategorii */}
              <div className="flex flex-wrap gap-1">
                {categories.map(cat => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-2 py-1 text-xs rounded-full transition-colors ${
                      selectedCategory === cat 
                        ? 'bg-blue-600 text-white' 
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {cat === 'all' ? '🧪 Wszystkie' : cat}
                  </button>
                ))}
              </div>
              
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="🔍 Szukaj odczynnika..."
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />

              <div className="h-56 overflow-y-auto space-y-1 border border-slate-200 rounded-lg p-2 bg-slate-50">
                {filteredReagents.map(([name, info]) => (
                  <button
                    key={name}
                    onClick={() => addReagent(name, info)}
                    disabled={reagents.length >= 4 || reagents.some(r => r.name === name)}
                    className="w-full text-left px-3 py-2 text-sm rounded-lg hover:bg-blue-100 disabled:opacity-40 disabled:cursor-not-allowed bg-white border border-slate-100 mb-1 transition-all"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="font-bold text-slate-800">{info.formula}</span>
                        <span className="text-slate-500 ml-2 text-xs">{name}</span>
                      </div>
                      <i className="fa-solid fa-plus text-blue-500 text-xs"></i>
                    </div>
                    <div className="text-[10px] text-slate-400 mt-0.5">{info.description}</div>
                  </button>
                ))}
              </div>

              {/* Custom SMILES */}
              <div className="space-y-2 pt-2 border-t border-slate-200">
                <label className="text-xs font-medium text-slate-500">Własny SMILES:</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={customSmiles}
                    onChange={(e) => setCustomSmiles(e.target.value)}
                    placeholder="np. CCO"
                    className="flex-1 px-2 py-1 border border-slate-300 rounded text-sm font-mono"
                  />
                  <button
                    onClick={() => {
                      if (customSmiles) {
                        addReagent(`SMILES`, { smiles: customSmiles, formula: customSmiles, description: 'Własna cząsteczka' });
                        setCustomSmiles('');
                      }
                    }}
                    className="px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700"
                  >
                    Dodaj
                  </button>
                </div>
              </div>
            </div>

            {/* Strefa reakcji */}
            <div className="lg:col-span-2 space-y-4">
              {/* Substraty */}
              <div className="bg-gradient-to-br from-blue-50 to-slate-50 rounded-xl p-4 border border-blue-100">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-bold text-slate-700">
                    <i className="fa-solid fa-arrow-right-to-bracket text-blue-500 mr-2"></i>
                    Substraty (max 4)
                  </h3>
                  <button onClick={clearAll} className="text-xs text-red-500 hover:text-red-700 flex items-center gap-1">
                    <i className="fa-solid fa-trash"></i> Wyczyść
                  </button>
                </div>

                <div className="flex flex-wrap gap-3 min-h-[100px] items-center">
                  {reagents.length === 0 ? (
                    <div className="w-full flex items-center justify-center text-slate-400 text-sm py-6">
                      <i className="fa-solid fa-arrow-left mr-2"></i>
                      Dodaj odczynniki z listy po lewej
                    </div>
                  ) : (
                    reagents.map((reagent, index) => (
                      <React.Fragment key={reagent.id}>
                        <div className="relative bg-white rounded-xl shadow-md p-3 w-36 border border-slate-200">
                          <button
                            onClick={() => removeReagent(reagent.id)}
                            className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full text-xs hover:bg-red-600 shadow"
                            title="Usuń"
                          >
                            ×
                          </button>
                          {reagent.image && (
                            <img src={reagent.image} alt={reagent.name} className="w-full h-20 object-contain bg-slate-50 rounded" />
                          )}
                          <div className="text-center mt-2">
                            <div className="font-bold text-sm text-slate-800">{reagent.formula}</div>
                            <div className="text-[10px] text-slate-500">{reagent.name}</div>
                          </div>
                        </div>
                        {index < reagents.length - 1 && (
                          <div className="flex items-center text-3xl font-bold text-blue-400">+</div>
                        )}
                      </React.Fragment>
                    ))
                  )}
                </div>
              </div>

              {/* Strzałka reakcji */}
              {reagents.length >= 2 && (
                <div className="flex justify-center">
                  <div className="flex flex-col items-center gap-1 text-slate-400">
                    <div className="flex items-center gap-2">
                      <div className="h-px w-20 bg-gradient-to-r from-transparent via-slate-300 to-transparent"></div>
                      <i className="fa-solid fa-arrow-down text-3xl text-green-500"></i>
                      <div className="h-px w-20 bg-gradient-to-r from-transparent via-slate-300 to-transparent"></div>
                    </div>
                    {reactionInfo && (
                      <span className="text-xs text-slate-500">{reactionInfo.conditions}</span>
                    )}
                  </div>
                </div>
              )}

              {/* Produkty i szczegóły reakcji */}
              {reagents.length >= 2 && (
                <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-4 border border-green-200">
                  <h3 className="font-bold text-slate-700 mb-3">
                    <i className="fa-solid fa-arrow-right-from-bracket text-green-600 mr-2"></i>
                    Produkty Reakcji
                  </h3>

                  {isLoading ? (
                    <div className="flex items-center justify-center py-8 text-slate-400">
                      <i className="fa-solid fa-spinner fa-spin text-2xl mr-2"></i>
                      Analizuję reakcję...
                    </div>
                  ) : reactionInfo ? (
                    <>
                      {/* Równanie reakcji - główna sekcja */}
                      <div className="bg-white rounded-xl p-4 mb-4 border border-green-200 shadow-sm">
                        <div className="text-center mb-3">
                          <div className="font-mono text-xl font-bold text-slate-800 tracking-wide">
                            {reactionInfo.equation}
                          </div>
                        </div>
                        
                        {/* Badges z informacjami */}
                        <div className="flex flex-wrap justify-center gap-2 text-xs">
                          <span className={`px-3 py-1 rounded-full font-medium ${getSafetyColor(reactionInfo.safetyLevel)}`}>
                            🛡️ {reactionInfo.safetyLevel}
                          </span>
                          <span className="px-3 py-1 rounded-full bg-blue-100 text-blue-800 font-medium">
                            📋 {reactionInfo.type}
                          </span>
                          <span className="px-3 py-1 rounded-full bg-orange-100 text-orange-800 font-medium">
                            {getEnergyIcon(reactionInfo.energyChange)} {reactionInfo.energyChange}
                          </span>
                        </div>
                      </div>

                      {/* Wizualizacja produktów */}
                      <div className="flex flex-wrap gap-3 mb-4 justify-center">
                        {reactionInfo.products.map((product, index) => (
                          <React.Fragment key={index}>
                            <div className="bg-white rounded-xl shadow-md p-3 w-32 border border-green-200">
                              {product.image && (
                                <img src={product.image} alt={product.name} className="w-full h-16 object-contain bg-slate-50 rounded" />
                              )}
                              <div className="text-center mt-2">
                                <div className="font-bold text-sm text-green-700">{product.formula}</div>
                                <div className="text-[10px] text-slate-600">{product.name}</div>
                                <div className="text-[9px] text-slate-400 mt-0.5">
                                  {getStateIcon(product.state)} {product.molarMass} g/mol
                                </div>
                              </div>
                            </div>
                            {index < reactionInfo.products.length - 1 && (
                              <div className="flex items-center text-2xl font-bold text-green-400">+</div>
                            )}
                          </React.Fragment>
                        ))}
                      </div>

                      {/* TABELKA Z PRODUKTAMI - szczegółowe wyjaśnienia */}
                      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden mb-4">
                        <div className="bg-slate-100 px-4 py-2 border-b border-slate-200">
                          <h4 className="font-bold text-slate-700 text-sm">
                            📊 Tabela Produktów - Szczegółowe Wyjaśnienie
                          </h4>
                        </div>
                        <table className="w-full text-sm">
                          <thead className="bg-slate-50">
                            <tr>
                              <th className="px-3 py-2 text-left text-slate-600 font-semibold">Wzór</th>
                              <th className="px-3 py-2 text-left text-slate-600 font-semibold">Nazwa</th>
                              <th className="px-3 py-2 text-left text-slate-600 font-semibold">Co to jest?</th>
                              <th className="px-3 py-2 text-center text-slate-600 font-semibold">Stan</th>
                              <th className="px-3 py-2 text-right text-slate-600 font-semibold">Masa mol.</th>
                            </tr>
                          </thead>
                          <tbody>
                            {reactionInfo.products.map((product, idx) => (
                              <tr key={idx} className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50'}>
                                <td className="px-3 py-2 font-mono font-bold text-green-700">{product.formula}</td>
                                <td className="px-3 py-2 font-medium text-slate-700">{product.name}</td>
                                <td className="px-3 py-2 text-slate-600 text-xs">{product.description}</td>
                                <td className="px-3 py-2 text-center">
                                  <span className={`px-2 py-0.5 rounded text-xs ${
                                    product.state === 'solid' ? 'bg-amber-100 text-amber-800' :
                                    product.state === 'gas' ? 'bg-sky-100 text-sky-800' :
                                    product.state === 'liquid' ? 'bg-blue-100 text-blue-800' :
                                    'bg-cyan-100 text-cyan-800'
                                  }`}>
                                    {getStateIcon(product.state)} {getStateLabel(product.state)}
                                  </span>
                                </td>
                                <td className="px-3 py-2 text-right font-mono text-slate-500">{product.molarMass} g/mol</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      {/* Opis reakcji */}
                      <div className="bg-blue-50 rounded-xl p-4 border border-blue-200 mb-4">
                        <h4 className="font-bold text-blue-800 text-sm mb-2">
                          <i className="fa-solid fa-info-circle mr-2"></i>
                          Co się dzieje w tej reakcji?
                        </h4>
                        <p className="text-slate-700 text-sm leading-relaxed">
                          {reactionInfo.description}
                        </p>
                      </div>

                      {/* Mechanizm reakcji */}
                      {reactionInfo.mechanism && (
                        <div className="bg-purple-50 rounded-xl p-4 border border-purple-200 mb-4">
                          <h4 className="font-bold text-purple-800 text-sm mb-2">
                            <i className="fa-solid fa-cogs mr-2"></i>
                            Mechanizm (uproszczony)
                          </h4>
                          <p className="text-slate-700 text-sm font-mono">
                            {reactionInfo.mechanism}
                          </p>
                        </div>
                      )}

                      {/* Zastosowania */}
                      {reactionInfo.applications && reactionInfo.applications.length > 0 && (
                        <div className="bg-amber-50 rounded-xl p-4 border border-amber-200">
                          <h4 className="font-bold text-amber-800 text-sm mb-2">
                            <i className="fa-solid fa-lightbulb mr-2"></i>
                            Zastosowania praktyczne
                          </h4>
                          <div className="flex flex-wrap gap-2">
                            {reactionInfo.applications.map((app, i) => (
                              <span key={i} className="px-2 py-1 bg-white rounded-lg text-xs text-slate-700 border border-amber-200">
                                ✓ {app}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="text-center py-8">
                      <div className="text-slate-500 mb-4">
                        <i className="fa-solid fa-question-circle text-4xl mb-3 text-slate-300"></i>
                        <p className="font-medium">Nieznana reakcja</p>
                        <p className="text-xs text-slate-400 mt-1">Ta kombinacja nie jest w naszej bazie danych</p>
                      </div>
                      <button
                        onClick={askAIAboutReaction}
                        className="px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl hover:opacity-90 transition-all shadow-lg"
                      >
                        <i className="fa-solid fa-robot mr-2"></i>
                        Zapytaj AI o tę reakcję
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-3 bg-slate-100 border-t border-slate-200 flex justify-between items-center">
          <div className="text-xs text-slate-500">
            <i className="fa-solid fa-database text-blue-500 mr-1"></i>
            Baza: {Object.keys(KNOWN_REACTIONS).length} znanych reakcji | 
            <i className="fa-solid fa-flask text-green-500 ml-2 mr-1"></i>
            {Object.keys(AVAILABLE_REAGENTS).length} odczynników
          </div>
          <button
            onClick={askAIAboutReaction}
            disabled={reagents.length < 2}
            className="px-4 py-2 bg-gradient-to-r from-slate-700 to-slate-800 text-white rounded-lg hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed text-sm shadow"
          >
            <i className="fa-solid fa-paper-plane mr-2"></i>
            Szczegółowa analiza AI
          </button>
        </div>
      </div>
    </div>
  );
};
