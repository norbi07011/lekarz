// ===== PANEL MEDYCYNY NATURALNEJ =====
import React, { useState, useMemo } from 'react';
import { MedicinalPlant, ActiveCompound, NaturalMedicineCategory, TherapeuticEffect } from '../types';
import { MEDICINAL_PLANTS, ACTIVE_COMPOUNDS, searchPlants, getPlantsByCategory, getPlantsByEffect } from '../data/naturalMedicineDB';
import { NATURAL_MEDICINE_CATEGORIES, THERAPEUTIC_EFFECTS } from '../constants';
import { rdkitService } from '../services/rdkitService';

interface NaturalMedicinePanelProps {
  isOpen: boolean;
  onClose: () => void;
  onSendToChat: (message: string) => void;
}

export const NaturalMedicinePanel: React.FC<NaturalMedicinePanelProps> = ({ isOpen, onClose, onSendToChat }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedEffect, setSelectedEffect] = useState<string>('all');
  const [selectedPlant, setSelectedPlant] = useState<MedicinalPlant | null>(null);
  const [selectedCompound, setSelectedCompound] = useState<ActiveCompound | null>(null);
  const [compoundImages, setCompoundImages] = useState<Record<string, string>>({});
  const [isLoadingImages, setIsLoadingImages] = useState(false);
  const [viewMode, setViewMode] = useState<'plants' | 'compounds'>('plants');

  // Filtrowane rośliny
  const filteredPlants = useMemo(() => {
    let plants = MEDICINAL_PLANTS;
    
    if (searchTerm) {
      plants = searchPlants(searchTerm);
    }
    
    if (selectedCategory !== 'all') {
      plants = plants.filter(p => p.category === selectedCategory);
    }
    
    if (selectedEffect !== 'all') {
      plants = plants.filter(p => 
        p.compounds.some(c => c.effects.includes(selectedEffect as TherapeuticEffect))
      );
    }
    
    return plants;
  }, [searchTerm, selectedCategory, selectedEffect]);

  // Filtrowane związki
  const filteredCompounds = useMemo(() => {
    let compounds = Object.values(ACTIVE_COMPOUNDS);
    
    if (searchTerm) {
      const q = searchTerm.toLowerCase();
      compounds = compounds.filter(c => 
        c.name.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.sources.some(s => s.toLowerCase().includes(q))
      );
    }
    
    if (selectedEffect !== 'all') {
      compounds = compounds.filter(c => c.effects.includes(selectedEffect as TherapeuticEffect));
    }
    
    return compounds;
  }, [searchTerm, selectedEffect]);

  // Generuj obrazy molekuł
  const loadCompoundImage = async (compound: ActiveCompound) => {
    if (compoundImages[compound.id]) return;
    
    setIsLoadingImages(true);
    const rdkitOk = await rdkitService.checkHealth();
    if (rdkitOk) {
      const img = await rdkitService.generateImage(compound.smiles, 200, 150);
      if (img) {
        setCompoundImages(prev => ({ ...prev, [compound.id]: img }));
      }
    }
    setIsLoadingImages(false);
  };

  // Otwórz szczegóły rośliny
  const openPlantDetails = async (plant: MedicinalPlant) => {
    setSelectedPlant(plant);
    setSelectedCompound(null);
    
    // Załaduj obrazy wszystkich związków
    for (const compound of plant.compounds) {
      await loadCompoundImage(compound);
    }
  };

  // Otwórz szczegóły związku
  const openCompoundDetails = async (compound: ActiveCompound) => {
    setSelectedCompound(compound);
    setSelectedPlant(null);
    await loadCompoundImage(compound);
  };

  // Zapytaj AI o roślinę
  const askAIAboutPlant = (plant: MedicinalPlant) => {
    const message = `🌿 Przeanalizuj szczegółowo roślinę leczniczą:

**${plant.namePL}** (${plant.nameLatin})

Podaj:
1. **Pełny skład chemiczny** - wszystkie znane związki aktywne ze wzorami
2. **Mechanizmy działania** - jak działają na poziomie molekularnym?
3. **Badania kliniczne** - co mówi nauka o skuteczności?
4. **Dawkowanie terapeutyczne** - dla różnych wskazań
5. **Interakcje z lekami** - szczegółowo
6. **Przeciwwskazania** - kto nie powinien stosować?
7. **Porównanie z lekami syntetycznymi** o podobnym działaniu

Użyj formatu tabelarycznego gdzie to możliwe.`;
    
    onSendToChat(message);
    onClose();
  };

  // Zapytaj AI o związek
  const askAIAboutCompound = (compound: ActiveCompound) => {
    const message = `🔬 Przeanalizuj szczegółowo związek bioaktywny:

**${compound.name}** (${compound.nameEN})
Wzór: ${compound.formula}
SMILES: ${compound.smiles}

Podaj:
1. **Strukturę chemiczną** - grupy funkcyjne, stereochemia
2. **Właściwości fizykochemiczne** - rozpuszczalność, stabilność, pKa
3. **Farmakokinetyka** - wchłanianie, dystrybucja, metabolizm, wydalanie
4. **Mechanizm działania** - receptory, enzymy, szlaki sygnałowe
5. **Działania terapeutyczne** - potwierdzone naukowo
6. **Toksykologia** - LD50, działania niepożądane
7. **Źródła naturalne** - w jakich roślinach występuje?
8. **Syntetyczne analogi** - czy istnieją leki oparte na tym związku?`;
    
    onSendToChat(message);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-7xl max-h-[95vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-200 bg-gradient-to-r from-green-600 via-emerald-600 to-teal-600 text-white">
          <div className="flex items-center gap-3">
            <i className="fa-solid fa-leaf text-2xl"></i>
            <div>
              <h2 className="text-lg font-bold">🌿 Dr. Natura - Panel Medycyny Naturalnej</h2>
              <p className="text-xs opacity-80">Fitoterapia • Zioła lecznicze • Składniki aktywne • Interakcje</p>
            </div>
          </div>
          <button onClick={onClose} className="text-white/80 hover:text-white text-xl" title="Zamknij">
            <i className="fa-solid fa-xmark"></i>
          </button>
        </div>

        <div className="flex-1 overflow-hidden flex">
          {/* Lewa kolumna - filtry i lista */}
          <div className="w-80 border-r border-slate-200 flex flex-col bg-slate-50">
            {/* Przełącznik widoku */}
            <div className="p-3 border-b border-slate-200 flex gap-2">
              <button
                onClick={() => setViewMode('plants')}
                className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-all ${
                  viewMode === 'plants' 
                    ? 'bg-green-600 text-white' 
                    : 'bg-white text-slate-600 hover:bg-slate-100'
                }`}
              >
                <i className="fa-solid fa-seedling mr-2"></i>
                Rośliny ({MEDICINAL_PLANTS.length})
              </button>
              <button
                onClick={() => setViewMode('compounds')}
                className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-all ${
                  viewMode === 'compounds' 
                    ? 'bg-emerald-600 text-white' 
                    : 'bg-white text-slate-600 hover:bg-slate-100'
                }`}
              >
                <i className="fa-solid fa-atom mr-2"></i>
                Związki ({Object.keys(ACTIVE_COMPOUNDS).length})
              </button>
            </div>

            {/* Wyszukiwarka */}
            <div className="p-3 border-b border-slate-200">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="🔍 Szukaj rośliny, związku, działania..."
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>

            {/* Filtry kategorii (tylko dla roślin) */}
            {viewMode === 'plants' && (
              <div className="p-3 border-b border-slate-200">
                <label className="text-xs font-bold text-slate-500 uppercase mb-2 block">Kategoria</label>
                <div className="flex flex-wrap gap-1">
                  <button
                    onClick={() => setSelectedCategory('all')}
                    className={`px-2 py-1 text-xs rounded-full transition-colors ${
                      selectedCategory === 'all' 
                        ? 'bg-green-600 text-white' 
                        : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                    }`}
                  >
                    Wszystkie
                  </button>
                  {NATURAL_MEDICINE_CATEGORIES.map(cat => (
                    <button
                      key={cat.id}
                      onClick={() => setSelectedCategory(cat.id)}
                      className={`px-2 py-1 text-xs rounded-full transition-colors ${
                        selectedCategory === cat.id 
                          ? 'bg-green-600 text-white' 
                          : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Filtry działania */}
            <div className="p-3 border-b border-slate-200">
              <label htmlFor="effect-filter" className="text-xs font-bold text-slate-500 uppercase mb-2 block">Działanie terapeutyczne</label>
              <select
                id="effect-filter"
                title="Filtruj po działaniu terapeutycznym"
                value={selectedEffect}
                onChange={(e) => setSelectedEffect(e.target.value)}
                className="w-full px-2 py-1.5 border border-slate-300 rounded-lg text-sm"
              >
                <option value="all">Wszystkie działania</option>
                {THERAPEUTIC_EFFECTS.map(eff => (
                  <option key={eff.id} value={eff.id}>{eff.icon} {eff.label}</option>
                ))}
              </select>
            </div>

            {/* Lista roślin/związków */}
            <div className="flex-1 overflow-y-auto p-2">
              {viewMode === 'plants' ? (
                filteredPlants.length > 0 ? (
                  <div className="space-y-2">
                    {filteredPlants.map(plant => (
                      <button
                        key={plant.id}
                        onClick={() => openPlantDetails(plant)}
                        className={`w-full text-left p-3 rounded-lg transition-all ${
                          selectedPlant?.id === plant.id 
                            ? 'bg-green-100 border-2 border-green-500' 
                            : 'bg-white border border-slate-200 hover:border-green-300 hover:shadow'
                        }`}
                      >
                        <div className="font-bold text-slate-800">{plant.namePL}</div>
                        <div className="text-xs text-slate-500 italic">{plant.nameLatin}</div>
                        <div className="flex flex-wrap gap-1 mt-2">
                          {plant.compounds.slice(0, 3).map(c => (
                            <span key={c.id} className="px-1.5 py-0.5 bg-emerald-100 text-emerald-700 text-[9px] rounded">
                              {c.name}
                            </span>
                          ))}
                          {plant.compounds.length > 3 && (
                            <span className="px-1.5 py-0.5 bg-slate-100 text-slate-500 text-[9px] rounded">
                              +{plant.compounds.length - 3}
                            </span>
                          )}
                        </div>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="text-center text-slate-400 py-8">
                    <i className="fa-solid fa-search text-3xl mb-2"></i>
                    <p>Nie znaleziono roślin</p>
                  </div>
                )
              ) : (
                filteredCompounds.length > 0 ? (
                  <div className="space-y-2">
                    {filteredCompounds.map(compound => (
                      <button
                        key={compound.id}
                        onClick={() => openCompoundDetails(compound)}
                        className={`w-full text-left p-3 rounded-lg transition-all ${
                          selectedCompound?.id === compound.id 
                            ? 'bg-emerald-100 border-2 border-emerald-500' 
                            : 'bg-white border border-slate-200 hover:border-emerald-300 hover:shadow'
                        }`}
                      >
                        <div className="font-bold text-slate-800">{compound.name}</div>
                        <div className="text-xs text-slate-500 font-mono">{compound.formula}</div>
                        <div className="flex flex-wrap gap-1 mt-2">
                          {compound.effects.slice(0, 2).map(eff => (
                            <span key={eff} className="px-1.5 py-0.5 bg-blue-100 text-blue-700 text-[9px] rounded">
                              {eff}
                            </span>
                          ))}
                        </div>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="text-center text-slate-400 py-8">
                    <i className="fa-solid fa-atom text-3xl mb-2"></i>
                    <p>Nie znaleziono związków</p>
                  </div>
                )
              )}
            </div>
          </div>

          {/* Prawa kolumna - szczegóły */}
          <div className="flex-1 overflow-y-auto p-6 bg-white">
            {selectedPlant ? (
              <PlantDetails 
                plant={selectedPlant} 
                compoundImages={compoundImages}
                onAskAI={() => askAIAboutPlant(selectedPlant)}
                onSelectCompound={openCompoundDetails}
              />
            ) : selectedCompound ? (
              <CompoundDetails 
                compound={selectedCompound}
                image={compoundImages[selectedCompound.id]}
                onAskAI={() => askAIAboutCompound(selectedCompound)}
              />
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-slate-400">
                <i className="fa-solid fa-leaf text-6xl mb-4"></i>
                <p className="text-lg">Wybierz roślinę lub związek z listy</p>
                <p className="text-sm mt-2">aby zobaczyć szczegółowe informacje</p>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-3 bg-slate-100 border-t border-slate-200 flex justify-between items-center">
          <div className="text-xs text-slate-500">
            <i className="fa-solid fa-database text-green-500 mr-1"></i>
            Baza: {MEDICINAL_PLANTS.length} roślin | {Object.keys(ACTIVE_COMPOUNDS).length} związków aktywnych
          </div>
          <div className="text-xs text-slate-400">
            <i className="fa-solid fa-triangle-exclamation text-yellow-500 mr-1"></i>
            Informacje edukacyjne - nie zastępują porady lekarskiej
          </div>
        </div>
      </div>
    </div>
  );
};

// ===== KOMPONENT SZCZEGÓŁÓW ROŚLINY =====
interface PlantDetailsProps {
  plant: MedicinalPlant;
  compoundImages: Record<string, string>;
  onAskAI: () => void;
  onSelectCompound: (compound: ActiveCompound) => void;
}

const PlantDetails: React.FC<PlantDetailsProps> = ({ plant, compoundImages, onAskAI, onSelectCompound }) => {
  return (
    <div className="space-y-6">
      {/* Nagłówek */}
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">{plant.namePL}</h2>
          <p className="text-lg text-slate-500 italic">{plant.nameLatin}</p>
          <p className="text-sm text-slate-400">{plant.nameEN} • {plant.family}</p>
        </div>
        <button
          onClick={onAskAI}
          className="px-4 py-2 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg hover:opacity-90 transition-all shadow"
        >
          <i className="fa-solid fa-robot mr-2"></i>
          Szczegółowa analiza AI
        </button>
      </div>

      {/* Składniki aktywne - TABELA */}
      <div className="bg-emerald-50 rounded-xl p-4 border border-emerald-200">
        <h3 className="font-bold text-emerald-800 mb-4 flex items-center gap-2">
          <i className="fa-solid fa-atom"></i>
          Składniki Aktywne ({plant.compounds.length})
        </h3>
        
        <div className="bg-white rounded-lg border border-emerald-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-emerald-100">
              <tr>
                <th className="px-3 py-2 text-left text-emerald-800">Struktura</th>
                <th className="px-3 py-2 text-left text-emerald-800">Nazwa</th>
                <th className="px-3 py-2 text-left text-emerald-800">Wzór</th>
                <th className="px-3 py-2 text-left text-emerald-800">Działanie</th>
                <th className="px-3 py-2 text-right text-emerald-800">Masa mol.</th>
              </tr>
            </thead>
            <tbody>
              {plant.compounds.map((compound, idx) => (
                <tr 
                  key={compound.id} 
                  className={`${idx % 2 === 0 ? 'bg-white' : 'bg-emerald-50/50'} hover:bg-emerald-100 cursor-pointer transition-colors`}
                  onClick={() => onSelectCompound(compound)}
                >
                  <td className="px-3 py-2">
                    {compoundImages[compound.id] ? (
                      <img 
                        src={compoundImages[compound.id]} 
                        alt={compound.name} 
                        className="w-16 h-12 object-contain bg-white rounded border"
                      />
                    ) : (
                      <div className="w-16 h-12 bg-slate-100 rounded flex items-center justify-center">
                        <i className="fa-solid fa-spinner fa-spin text-slate-400"></i>
                      </div>
                    )}
                  </td>
                  <td className="px-3 py-2">
                    <div className="font-medium text-slate-800">{compound.name}</div>
                    <div className="text-xs text-slate-400">{compound.nameEN}</div>
                  </td>
                  <td className="px-3 py-2 font-mono text-emerald-700">{compound.formula}</td>
                  <td className="px-3 py-2">
                    <div className="flex flex-wrap gap-1">
                      {compound.effects.slice(0, 3).map(eff => (
                        <span key={eff} className="px-1.5 py-0.5 bg-blue-100 text-blue-700 text-[10px] rounded">
                          {eff}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-3 py-2 text-right font-mono text-slate-500">
                    {compound.molarMass} g/mol
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Właściwości lecznicze */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-blue-50 rounded-xl p-4 border border-blue-200">
          <h3 className="font-bold text-blue-800 mb-3 flex items-center gap-2">
            <i className="fa-solid fa-stethoscope"></i>
            Zastosowania terapeutyczne
          </h3>
          <ul className="space-y-1">
            {plant.therapeuticUses.map((use, i) => (
              <li key={i} className="text-sm text-slate-700 flex items-start gap-2">
                <i className="fa-solid fa-check text-blue-500 mt-1"></i>
                {use}
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-amber-50 rounded-xl p-4 border border-amber-200">
          <h3 className="font-bold text-amber-800 mb-3 flex items-center gap-2">
            <i className="fa-solid fa-book"></i>
            Tradycyjne zastosowania
          </h3>
          <ul className="space-y-1">
            {plant.traditionalUses.map((use, i) => (
              <li key={i} className="text-sm text-slate-700 flex items-start gap-2">
                <i className="fa-solid fa-leaf text-amber-500 mt-1"></i>
                {use}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Dawkowanie */}
      {plant.dosage && plant.dosage.length > 0 && (
        <div className="bg-purple-50 rounded-xl p-4 border border-purple-200">
          <h3 className="font-bold text-purple-800 mb-3 flex items-center gap-2">
            <i className="fa-solid fa-pills"></i>
            Dawkowanie
          </h3>
          <div className="grid grid-cols-3 gap-3">
            {plant.dosage.map((dose, i) => (
              <div key={i} className="bg-white rounded-lg p-3 border border-purple-100">
                <div className="font-medium text-slate-800">{dose.form}</div>
                <div className="text-lg font-bold text-purple-700">{dose.amount}</div>
                <div className="text-xs text-slate-500">{dose.frequency}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Ostrzeżenia */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-red-50 rounded-xl p-4 border border-red-200">
          <h3 className="font-bold text-red-800 mb-3 flex items-center gap-2">
            <i className="fa-solid fa-ban"></i>
            Przeciwwskazania
          </h3>
          <ul className="space-y-1">
            {plant.contraindications.map((contra, i) => (
              <li key={i} className="text-sm text-slate-700 flex items-start gap-2">
                <i className="fa-solid fa-xmark text-red-500 mt-1"></i>
                {contra}
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-orange-50 rounded-xl p-4 border border-orange-200">
          <h3 className="font-bold text-orange-800 mb-3 flex items-center gap-2">
            <i className="fa-solid fa-pills"></i>
            Interakcje z lekami
          </h3>
          <ul className="space-y-1">
            {plant.interactions.map((inter, i) => (
              <li key={i} className="text-sm text-slate-700 flex items-start gap-2">
                <i className="fa-solid fa-triangle-exclamation text-orange-500 mt-1"></i>
                {inter}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Uwagi bezpieczeństwa */}
      <div className="bg-slate-100 rounded-xl p-4 border border-slate-200">
        <h3 className="font-bold text-slate-700 mb-3 flex items-center gap-2">
          <i className="fa-solid fa-shield-halved"></i>
          Uwagi dotyczące bezpieczeństwa
        </h3>
        <div className="grid grid-cols-2 gap-2">
          {plant.safetyNotes.map((note, i) => (
            <div key={i} className="text-sm text-slate-700 bg-white rounded-lg p-2 border border-slate-200">
              {note}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// ===== KOMPONENT SZCZEGÓŁÓW ZWIĄZKU =====
interface CompoundDetailsProps {
  compound: ActiveCompound;
  image?: string;
  onAskAI: () => void;
}

const CompoundDetails: React.FC<CompoundDetailsProps> = ({ compound, image, onAskAI }) => {
  return (
    <div className="space-y-6">
      {/* Nagłówek */}
      <div className="flex items-start gap-6">
        {/* Struktura molekuły */}
        <div className="w-48 h-36 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-center">
          {image ? (
            <img src={image} alt={compound.name} className="max-w-full max-h-full object-contain" />
          ) : (
            <div className="text-center text-slate-400">
              <i className="fa-solid fa-spinner fa-spin text-2xl mb-2"></i>
              <p className="text-xs">Ładowanie struktury...</p>
            </div>
          )}
        </div>
        
        <div className="flex-1">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-2xl font-bold text-slate-800">{compound.name}</h2>
              <p className="text-lg text-slate-500">{compound.nameEN}</p>
            </div>
            <button
              onClick={onAskAI}
              className="px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-lg hover:opacity-90 transition-all shadow"
            >
              <i className="fa-solid fa-robot mr-2"></i>
              Pełna analiza AI
            </button>
          </div>
          
          <div className="mt-4 grid grid-cols-2 gap-4">
            <div className="bg-slate-50 rounded-lg p-3 border border-slate-200">
              <div className="text-xs text-slate-500 uppercase font-bold">Wzór sumaryczny</div>
              <div className="text-xl font-mono font-bold text-emerald-700">{compound.formula}</div>
            </div>
            <div className="bg-slate-50 rounded-lg p-3 border border-slate-200">
              <div className="text-xs text-slate-500 uppercase font-bold">Masa molowa</div>
              <div className="text-xl font-mono font-bold text-slate-700">{compound.molarMass} g/mol</div>
            </div>
          </div>
        </div>
      </div>

      {/* SMILES */}
      <div className="bg-slate-800 rounded-xl p-4 text-white">
        <div className="text-xs text-slate-400 uppercase font-bold mb-2">SMILES (notacja chemiczna)</div>
        <code className="text-sm font-mono text-green-400 break-all">{compound.smiles}</code>
      </div>

      {/* Opis */}
      <div className="bg-blue-50 rounded-xl p-4 border border-blue-200">
        <h3 className="font-bold text-blue-800 mb-2 flex items-center gap-2">
          <i className="fa-solid fa-info-circle"></i>
          Opis
        </h3>
        <p className="text-slate-700">{compound.description}</p>
      </div>

      {/* Działanie terapeutyczne */}
      <div className="bg-green-50 rounded-xl p-4 border border-green-200">
        <h3 className="font-bold text-green-800 mb-3 flex items-center gap-2">
          <i className="fa-solid fa-heart-pulse"></i>
          Działanie terapeutyczne
        </h3>
        <div className="flex flex-wrap gap-2">
          {compound.effects.map(eff => (
            <span key={eff} className="px-3 py-1.5 bg-white border border-green-200 rounded-full text-sm text-green-700 font-medium">
              {THERAPEUTIC_EFFECTS.find(e => e.id === eff)?.icon} {eff}
            </span>
          ))}
        </div>
      </div>

      {/* Mechanizm działania */}
      {compound.mechanism && (
        <div className="bg-purple-50 rounded-xl p-4 border border-purple-200">
          <h3 className="font-bold text-purple-800 mb-2 flex items-center gap-2">
            <i className="fa-solid fa-cogs"></i>
            Mechanizm działania
          </h3>
          <p className="text-slate-700">{compound.mechanism}</p>
        </div>
      )}

      {/* Źródła naturalne */}
      <div className="bg-amber-50 rounded-xl p-4 border border-amber-200">
        <h3 className="font-bold text-amber-800 mb-3 flex items-center gap-2">
          <i className="fa-solid fa-seedling"></i>
          Źródła naturalne
        </h3>
        <div className="flex flex-wrap gap-2">
          {compound.sources.map((source, i) => (
            <span key={i} className="px-3 py-1.5 bg-white border border-amber-200 rounded-lg text-sm text-amber-700">
              <i className="fa-solid fa-leaf mr-1"></i>
              {source}
            </span>
          ))}
        </div>
      </div>

      {/* Stężenie i toksyczność */}
      <div className="grid grid-cols-2 gap-4">
        {compound.concentration && (
          <div className="bg-cyan-50 rounded-xl p-4 border border-cyan-200">
            <h3 className="font-bold text-cyan-800 mb-2 flex items-center gap-2">
              <i className="fa-solid fa-flask"></i>
              Stężenie w źródle
            </h3>
            <p className="text-slate-700">{compound.concentration}</p>
          </div>
        )}
        {compound.toxicity && (
          <div className="bg-red-50 rounded-xl p-4 border border-red-200">
            <h3 className="font-bold text-red-800 mb-2 flex items-center gap-2">
              <i className="fa-solid fa-skull-crossbones"></i>
              Toksyczność
            </h3>
            <p className="text-slate-700">{compound.toxicity}</p>
          </div>
        )}
      </div>
    </div>
  );
};
