// ===== PANEL ANALIZY MEDYCZNEJ =====
// Choroby, patogeny, skuteczne terapie naturalne i syntetyczne

import React, { useState, useMemo } from 'react';
import { 
  DISEASES, 
  PATHOGENS, 
  DISEASE_CATEGORIES,
  Disease, 
  Pathogen,
  DiseaseCategory,
  searchDiseases,
  getCurableDiseases,
  getPathogensForDisease,
  getDiseasesForPathogen,
  getNaturalRemediesForPathogen
} from '../data/medicalKnowledgeDB';

interface MedicalAnalysisPanelProps {
  isOpen: boolean;
  onClose: () => void;
  onSendToChat: (message: string) => void;
}

type ViewMode = 'diseases' | 'pathogens' | 'analysis';
type CurabilityFilter = 'all' | 'curable' | 'manageable' | 'incurable';

export const MedicalAnalysisPanel: React.FC<MedicalAnalysisPanelProps> = ({
  isOpen,
  onClose,
  onSendToChat
}) => {
  const [viewMode, setViewMode] = useState<ViewMode>('diseases');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<DiseaseCategory | 'all'>('all');
  const [curabilityFilter, setCurabilityFilter] = useState<CurabilityFilter>('all');
  const [selectedDisease, setSelectedDisease] = useState<Disease | null>(null);
  const [selectedPathogen, setSelectedPathogen] = useState<Pathogen | null>(null);
  
  // Analiza
  const [analysisSymptoms, setAnalysisSymptoms] = useState('');
  const [analysisPathogen, setAnalysisPathogen] = useState('');

  // Filtrowane choroby
  const filteredDiseases = useMemo(() => {
    let diseases = Object.values(DISEASES);
    
    if (searchTerm) {
      diseases = searchDiseases(searchTerm);
    }
    
    if (selectedCategory !== 'all') {
      diseases = diseases.filter(d => d.category === selectedCategory);
    }
    
    if (curabilityFilter !== 'all') {
      diseases = diseases.filter(d => d.curability === curabilityFilter);
    }
    
    return diseases;
  }, [searchTerm, selectedCategory, curabilityFilter]);

  // Filtrowane patogeny
  const filteredPathogens = useMemo(() => {
    let pathogens = Object.values(PATHOGENS);
    
    if (searchTerm) {
      const q = searchTerm.toLowerCase();
      pathogens = pathogens.filter(p =>
        p.name.toLowerCase().includes(q) ||
        p.nameLatin.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
      );
    }
    
    return pathogens;
  }, [searchTerm]);

  // Ikony dla typów patogenów
  const pathogenIcons: Record<string, string> = {
    bacteria: 'fa-bacteria',
    virus: 'fa-virus',
    fungus: 'fa-disease',
    parasite: 'fa-bug',
    prion: 'fa-dna'
  };

  // Kolory dla wyleczalności
  const curabilityColors: Record<string, { bg: string; text: string; label: string }> = {
    curable: { bg: 'bg-green-100', text: 'text-green-800', label: '✅ WYLECZALNA' },
    manageable: { bg: 'bg-yellow-100', text: 'text-yellow-800', label: '⚠️ KONTROLOWALNA' },
    incurable: { bg: 'bg-red-100', text: 'text-red-800', label: '❌ NIEWYLECZALNA' }
  };

  // Zapytaj AI o chorobę
  const askAIAboutDisease = (disease: Disease) => {
    const message = `🏥 Przeanalizuj szczegółowo chorobę:

**${disease.name}** (${disease.nameEN})
ICD-10: ${disease.icd10 || 'N/A'}
Status: ${disease.curability === 'curable' ? 'WYLECZALNA' : disease.curability === 'manageable' ? 'KONTROLOWALNA' : 'NIEWYLECZALNA'}

Podaj:
1. **Pełna patofizjologia** - mechanizm powstawania choroby
2. **Diagnostyka** - jak potwierdzić diagnozę (badania, testy)
3. **NAJSKUTECZNIEJSZE LECZENIE** - co naprawdę działa?
4. **Terapie naturalne** - które mają potwierdzenie naukowe?
5. **Badania kliniczne** - najnowsze odkrycia
6. **Protokół leczenia** - krok po kroku
7. **Długoterminowa prognoza** - czego oczekiwać?

Skup się na WYLECZENIU lub maksymalnej kontroli, nie tylko łagodzeniu objawów.`;
    
    onSendToChat(message);
    onClose();
  };

  // Zapytaj AI o patogen
  const askAIAboutPathogen = (pathogen: Pathogen) => {
    const message = `🦠 Przeanalizuj szczegółowo patogen:

**${pathogen.name}** (${pathogen.nameLatin})
Typ: ${pathogen.type}

Podaj:
1. **Biologia** - jak żyje, rozmnaża się, atakuje
2. **Słabe punkty** - co go ZABIJA skutecznie?
3. **NATURALNI WROGOWIE** - substancje roślinne i naturalne które go niszczą
4. **Mechanizmy obronne** - jak się broni przed lekami?
5. **Optymalne warunki eliminacji** - pH, temperatura, środowisko
6. **Najnowsze badania** - nowe metody walki
7. **Protokół naturalny** - jak go zwalczać bez antybiotyków (jeśli możliwe)

Podaj KONKRETNE związki chemiczne i dawkowania które są skuteczne.`;
    
    onSendToChat(message);
    onClose();
  };

  // Analiza składników przeciwko patogenom
  const analyzeCompound = (compound: string) => {
    const message = `🔬 ANALIZA SKŁADNIKA PRZECIWKO PATOGENOM

**Składnik:** ${compound}

Przeanalizuj:
1. **Przeciwko jakim BAKTERIOM działa?** - MIC (minimalne stężenie hamujące), mechanizm
2. **Przeciwko jakim WIRUSOM działa?** - mechanizm, badania
3. **Przeciwko jakim GRZYBOM działa?** - skuteczność
4. **Spektrum działania** - szerokość
5. **Synergizm** - z czym łączyć dla lepszego efektu?
6. **Dawkowanie terapeutyczne** - przy konkretnych infekcjach
7. **Porównanie z antybiotykami** - czy może je zastąpić?

Podaj KONKRETNE badania naukowe (PMID).`;
    
    onSendToChat(message);
    onClose();
  };

  // Analiza objawów
  const analyzeSymptoms = () => {
    if (!analysisSymptoms.trim()) return;
    
    const message = `🔍 ANALIZA MEDYCZNA OBJAWÓW

**Objawy:** ${analysisSymptoms}

Przeanalizuj:
1. **Możliwe przyczyny** - jakie choroby/patogeny mogą to powodować?
2. **Najprawdopodobniejsza diagnoza** - na podstawie kombinacji objawów
3. **Wymagane badania** - co zbadać aby potwierdzić?
4. **Czy to WYLECZALNE?** - jakie są szanse na pełne wyleczenie?
5. **Protokół leczenia naturalnego** - co może pomóc?
6. **Protokół leczenia konwencjonalnego** - standardowe leczenie
7. **Pilność** - czy wymaga natychmiastowej pomocy lekarskiej?

⚠️ UWAGA: To jest analiza edukacyjna, nie zastępuje wizyty u lekarza!`;
    
    onSendToChat(message);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-7xl max-h-[95vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-200 bg-gradient-to-r from-red-600 via-rose-600 to-pink-600 text-white">
          <div className="flex items-center gap-3">
            <i className="fa-solid fa-staff-snake text-2xl"></i>
            <div>
              <h2 className="text-xl font-bold">Panel Analizy Medycznej</h2>
              <p className="text-red-100 text-sm">Choroby • Patogeny • Terapie skuteczne</p>
            </div>
          </div>
          <button onClick={onClose} className="text-white/80 hover:text-white p-2" title="Zamknij" aria-label="Zamknij">
            <i className="fa-solid fa-times text-2xl"></i>
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-slate-200 bg-slate-50">
          <button
            onClick={() => { setViewMode('diseases'); setSelectedDisease(null); setSelectedPathogen(null); }}
            className={`px-6 py-3 font-bold text-sm transition-all ${
              viewMode === 'diseases' 
                ? 'bg-white text-red-600 border-b-2 border-red-600' 
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <i className="fa-solid fa-disease mr-2"></i>
            Choroby ({Object.keys(DISEASES).length})
          </button>
          <button
            onClick={() => { setViewMode('pathogens'); setSelectedDisease(null); setSelectedPathogen(null); }}
            className={`px-6 py-3 font-bold text-sm transition-all ${
              viewMode === 'pathogens' 
                ? 'bg-white text-purple-600 border-b-2 border-purple-600' 
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <i className="fa-solid fa-virus mr-2"></i>
            Patogeny ({Object.keys(PATHOGENS).length})
          </button>
          <button
            onClick={() => { setViewMode('analysis'); setSelectedDisease(null); setSelectedPathogen(null); }}
            className={`px-6 py-3 font-bold text-sm transition-all ${
              viewMode === 'analysis' 
                ? 'bg-white text-emerald-600 border-b-2 border-emerald-600' 
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <i className="fa-solid fa-magnifying-glass-chart mr-2"></i>
            Analiza AI
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 flex overflow-hidden">
          {/* Sidebar z filtrami */}
          <div className="w-72 bg-slate-50 border-r border-slate-200 p-4 overflow-y-auto">
            {/* Wyszukiwarka */}
            <div className="relative mb-4">
              <i className="fa-solid fa-search absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"></i>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Szukaj..."
                className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-200 focus:border-red-400 focus:outline-none"
              />
            </div>

            {viewMode === 'diseases' && (
              <>
                {/* Filtr wyleczalności */}
                <div className="mb-4">
                  <h4 className="text-xs font-bold text-slate-500 uppercase mb-2">Wyleczalność</h4>
                  <div className="space-y-1">
                    <button
                      onClick={() => setCurabilityFilter('all')}
                      className={`w-full px-3 py-2 rounded-lg text-left text-sm ${
                        curabilityFilter === 'all' ? 'bg-slate-200 font-bold' : 'hover:bg-slate-100'
                      }`}
                    >
                      Wszystkie
                    </button>
                    <button
                      onClick={() => setCurabilityFilter('curable')}
                      className={`w-full px-3 py-2 rounded-lg text-left text-sm flex items-center gap-2 ${
                        curabilityFilter === 'curable' ? 'bg-green-100 font-bold text-green-800' : 'hover:bg-slate-100'
                      }`}
                    >
                      <span className="text-green-500">✅</span> Wyleczalne
                    </button>
                    <button
                      onClick={() => setCurabilityFilter('manageable')}
                      className={`w-full px-3 py-2 rounded-lg text-left text-sm flex items-center gap-2 ${
                        curabilityFilter === 'manageable' ? 'bg-yellow-100 font-bold text-yellow-800' : 'hover:bg-slate-100'
                      }`}
                    >
                      <span className="text-yellow-500">⚠️</span> Kontrolowalne
                    </button>
                    <button
                      onClick={() => setCurabilityFilter('incurable')}
                      className={`w-full px-3 py-2 rounded-lg text-left text-sm flex items-center gap-2 ${
                        curabilityFilter === 'incurable' ? 'bg-red-100 font-bold text-red-800' : 'hover:bg-slate-100'
                      }`}
                    >
                      <span className="text-red-500">❌</span> Niewyleczalne
                    </button>
                  </div>
                </div>

                {/* Kategorie chorób */}
                <div>
                  <h4 className="text-xs font-bold text-slate-500 uppercase mb-2">Kategorie</h4>
                  <div className="space-y-1">
                    <button
                      onClick={() => setSelectedCategory('all')}
                      className={`w-full px-3 py-2 rounded-lg text-left text-sm ${
                        selectedCategory === 'all' ? 'bg-slate-200 font-bold' : 'hover:bg-slate-100'
                      }`}
                    >
                      Wszystkie
                    </button>
                    {Object.entries(DISEASE_CATEGORIES).map(([key, cat]) => (
                      <button
                        key={key}
                        onClick={() => setSelectedCategory(key as DiseaseCategory)}
                        className={`w-full px-3 py-2 rounded-lg text-left text-sm flex items-center gap-2 ${
                          selectedCategory === key ? `bg-${cat.color}-100 font-bold` : 'hover:bg-slate-100'
                        }`}
                      >
                        <i className={`fa-solid ${cat.icon} text-${cat.color}-500 w-4`}></i>
                        {cat.name}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            {viewMode === 'pathogens' && (
              <div>
                <h4 className="text-xs font-bold text-slate-500 uppercase mb-2">Typy patogenów</h4>
                <div className="space-y-2">
                  {[
                    { type: 'bacteria', name: 'Bakterie', icon: 'fa-bacteria', color: 'red' },
                    { type: 'virus', name: 'Wirusy', icon: 'fa-virus', color: 'purple' },
                    { type: 'fungus', name: 'Grzyby', icon: 'fa-disease', color: 'yellow' },
                    { type: 'parasite', name: 'Pasożyty', icon: 'fa-bug', color: 'green' },
                  ].map(p => (
                    <div key={p.type} className={`p-3 rounded-lg bg-${p.color}-50 border border-${p.color}-200`}>
                      <div className="flex items-center gap-2">
                        <i className={`fa-solid ${p.icon} text-${p.color}-500`}></i>
                        <span className="font-bold text-sm">{p.name}</span>
                        <span className="text-xs text-slate-500 ml-auto">
                          {Object.values(PATHOGENS).filter(pt => pt.type === p.type).length}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {viewMode === 'analysis' && (
              <div className="space-y-4">
                <div className="p-3 bg-emerald-50 rounded-lg border border-emerald-200">
                  <h4 className="font-bold text-emerald-800 text-sm mb-2">
                    <i className="fa-solid fa-lightbulb mr-2"></i>
                    Jak korzystać?
                  </h4>
                  <ul className="text-xs text-emerald-700 space-y-1">
                    <li>• Wpisz objawy do analizy</li>
                    <li>• Zapytaj o składnik naturalny</li>
                    <li>• Sprawdź co zabija patogen</li>
                  </ul>
                </div>

                <div className="p-3 bg-amber-50 rounded-lg border border-amber-200">
                  <h4 className="font-bold text-amber-800 text-sm">
                    <i className="fa-solid fa-triangle-exclamation mr-2"></i>
                    Uwaga
                  </h4>
                  <p className="text-xs text-amber-700 mt-1">
                    Informacje edukacyjne. Nie zastępują porady lekarza!
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Main content */}
          <div className="flex-1 overflow-y-auto p-6">
            {/* WIDOK CHORÓB */}
            {viewMode === 'diseases' && !selectedDisease && (
              <div>
                <h3 className="text-lg font-bold text-slate-800 mb-4">
                  Choroby ({filteredDiseases.length})
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  {filteredDiseases.map(disease => (
                    <div
                      key={disease.id}
                      onClick={() => setSelectedDisease(disease)}
                      className="p-4 bg-white border border-slate-200 rounded-xl hover:border-red-400 hover:shadow-lg cursor-pointer transition-all"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h4 className="font-bold text-slate-800">{disease.name}</h4>
                          <p className="text-xs text-slate-500">{disease.nameEN}</p>
                        </div>
                        <span className={`px-2 py-1 rounded text-xs font-bold ${curabilityColors[disease.curability].bg} ${curabilityColors[disease.curability].text}`}>
                          {disease.curability === 'curable' ? '✅' : disease.curability === 'manageable' ? '⚠️' : '❌'}
                        </span>
                      </div>
                      <p className="text-sm text-slate-600 line-clamp-2 mb-3">{disease.description}</p>
                      <div className="flex flex-wrap gap-1">
                        {disease.symptoms.slice(0, 3).map((s, i) => (
                          <span key={i} className="px-2 py-0.5 bg-slate-100 rounded text-xs text-slate-600">
                            {s}
                          </span>
                        ))}
                        {disease.symptoms.length > 3 && (
                          <span className="text-xs text-slate-400">+{disease.symptoms.length - 3}</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* SZCZEGÓŁY CHOROBY */}
            {viewMode === 'diseases' && selectedDisease && (
              <div>
                <button
                  onClick={() => setSelectedDisease(null)}
                  className="text-slate-500 hover:text-slate-700 mb-4 flex items-center gap-2"
                >
                  <i className="fa-solid fa-arrow-left"></i>
                  Wróć do listy
                </button>

                {/* Header choroby */}
                <div className="bg-gradient-to-r from-red-50 to-rose-50 rounded-xl p-6 mb-6 border border-red-200">
                  <div className="flex items-start justify-between">
                    <div>
                      <h2 className="text-2xl font-bold text-slate-800">{selectedDisease.name}</h2>
                      <p className="text-slate-500">{selectedDisease.nameEN} • ICD-10: {selectedDisease.icd10 || 'N/A'}</p>
                    </div>
                    <span className={`px-4 py-2 rounded-lg text-sm font-bold ${curabilityColors[selectedDisease.curability].bg} ${curabilityColors[selectedDisease.curability].text}`}>
                      {curabilityColors[selectedDisease.curability].label}
                    </span>
                  </div>
                  <p className="text-slate-600 mt-3">{selectedDisease.description}</p>
                  <div className="mt-4 p-3 bg-white/70 rounded-lg">
                    <p className="text-sm font-bold text-slate-700">
                      <i className="fa-solid fa-info-circle text-blue-500 mr-2"></i>
                      {selectedDisease.curabilityDetails}
                    </p>
                  </div>
                </div>

                {/* Patogeny */}
                {selectedDisease.pathogens.length > 0 && (
                  <div className="bg-purple-50 rounded-xl p-4 mb-6 border border-purple-200">
                    <h3 className="font-bold text-purple-800 mb-3">
                      <i className="fa-solid fa-virus mr-2"></i>
                      Patogeny wywołujące
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {getPathogensForDisease(selectedDisease.id).map(pathogen => (
                        <button
                          key={pathogen.id}
                          onClick={() => { setSelectedPathogen(pathogen); setViewMode('pathogens'); }}
                          className="px-3 py-2 bg-white rounded-lg border border-purple-200 hover:border-purple-400 transition-all flex items-center gap-2"
                        >
                          <i className={`fa-solid ${pathogenIcons[pathogen.type]} text-purple-500`}></i>
                          <span className="font-medium">{pathogen.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Objawy */}
                <div className="bg-amber-50 rounded-xl p-4 mb-6 border border-amber-200">
                  <h3 className="font-bold text-amber-800 mb-3">
                    <i className="fa-solid fa-stethoscope mr-2"></i>
                    Objawy
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {selectedDisease.symptoms.map((symptom, i) => (
                      <span key={i} className="px-3 py-1 bg-white rounded-lg text-sm border border-amber-200">
                        {symptom}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Terapie prowadzące do WYLECZENIA */}
                {selectedDisease.definitiveСures.length > 0 && (
                  <div className="bg-green-50 rounded-xl p-4 mb-6 border border-green-200">
                    <h3 className="font-bold text-green-800 mb-3">
                      <i className="fa-solid fa-check-circle mr-2"></i>
                      Terapie prowadzące do WYLECZENIA
                    </h3>
                    <div className="space-y-3">
                      {selectedDisease.definitiveСures.map((cure, i) => (
                        <div key={i} className="p-3 bg-white rounded-lg border border-green-200">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-bold text-green-800">{cure.name}</span>
                            <span className={`px-2 py-0.5 rounded text-xs ${
                              cure.type === 'natural' ? 'bg-green-100 text-green-700' : 
                              cure.type === 'synthetic' ? 'bg-blue-100 text-blue-700' : 
                              'bg-slate-100 text-slate-700'
                            }`}>
                              {cure.type === 'natural' ? '🌿 Naturalne' : cure.type === 'synthetic' ? '💊 Syntetyczne' : '🏥 Procedura'}
                            </span>
                          </div>
                          <p className="text-sm text-slate-600">{cure.mechanism}</p>
                          <p className="text-xs text-green-600 mt-1">
                            <i className="fa-solid fa-microscope mr-1"></i>
                            {cure.evidence}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Środki naturalne */}
                {selectedDisease.naturalRemedies.length > 0 && (
                  <div className="bg-emerald-50 rounded-xl p-4 mb-6 border border-emerald-200">
                    <h3 className="font-bold text-emerald-800 mb-3">
                      <i className="fa-solid fa-leaf mr-2"></i>
                      Środki naturalne o potwierdzonej skuteczności
                    </h3>
                    <div className="space-y-3">
                      {selectedDisease.naturalRemedies.map((remedy, i) => (
                        <div key={i} className="p-3 bg-white rounded-lg border border-emerald-200">
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-bold text-emerald-800">{remedy.name}</span>
                            <span className={`px-2 py-0.5 rounded text-xs font-bold ${
                              remedy.effectiveness === 'high' ? 'bg-green-100 text-green-700' :
                              remedy.effectiveness === 'moderate' ? 'bg-yellow-100 text-yellow-700' :
                              'bg-slate-100 text-slate-600'
                            }`}>
                              {remedy.effectiveness === 'high' ? '⭐ Wysoka' : 
                               remedy.effectiveness === 'moderate' ? '👍 Średnia' : '📊 Niska'} skuteczność
                            </span>
                          </div>
                          <p className="text-xs text-emerald-600 mb-1">
                            <i className="fa-solid fa-seedling mr-1"></i>
                            Źródło: {remedy.source}
                          </p>
                          <p className="text-sm text-slate-600">{remedy.mechanism}</p>
                          {remedy.dosage && (
                            <p className="text-sm text-blue-600 mt-1">
                              <i className="fa-solid fa-prescription mr-1"></i>
                              Dawkowanie: {remedy.dosage}
                            </p>
                          )}
                          <p className="text-xs text-slate-500 mt-1">
                            <i className="fa-solid fa-book mr-1"></i>
                            {remedy.evidence}
                          </p>
                          {remedy.studies && remedy.studies.length > 0 && (
                            <div className="flex gap-2 mt-2">
                              {remedy.studies.map((study, j) => (
                                <a
                                  key={j}
                                  href={study.startsWith('PMID:') ? `https://pubmed.ncbi.nlm.nih.gov/${study.replace('PMID: ', '')}` : `https://doi.org/${study}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-xs text-blue-500 hover:underline"
                                >
                                  📄 {study}
                                </a>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Leki syntetyczne */}
                {selectedDisease.syntheticDrugs.length > 0 && (
                  <div className="bg-blue-50 rounded-xl p-4 mb-6 border border-blue-200">
                    <h3 className="font-bold text-blue-800 mb-3">
                      <i className="fa-solid fa-pills mr-2"></i>
                      Leki syntetyczne
                    </h3>
                    <div className="grid grid-cols-2 gap-3">
                      {selectedDisease.syntheticDrugs.map((drug, i) => (
                        <div key={i} className="p-3 bg-white rounded-lg border border-blue-200">
                          <div className="font-bold text-blue-800">{drug.name}</div>
                          <div className="text-xs text-slate-500">{drug.activeSubstance} • {drug.class}</div>
                          <p className="text-sm text-slate-600 mt-1">{drug.mechanism}</p>
                          {drug.sideEffects.length > 0 && (
                            <p className="text-xs text-red-500 mt-1">
                              <i className="fa-solid fa-warning mr-1"></i>
                              Skutki uboczne: {drug.sideEffects.join(', ')}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Profilaktyka */}
                {selectedDisease.prevention.length > 0 && (
                  <div className="bg-sky-50 rounded-xl p-4 mb-6 border border-sky-200">
                    <h3 className="font-bold text-sky-800 mb-3">
                      <i className="fa-solid fa-shield mr-2"></i>
                      Profilaktyka
                    </h3>
                    <ul className="space-y-1">
                      {selectedDisease.prevention.map((item, i) => (
                        <li key={i} className="flex items-center gap-2 text-sm text-slate-700">
                          <i className="fa-solid fa-check text-sky-500"></i>
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Przycisk AI */}
                <button
                  onClick={() => askAIAboutDisease(selectedDisease)}
                  className="w-full py-4 bg-gradient-to-r from-red-600 to-rose-600 text-white rounded-xl font-bold hover:opacity-90 transition-all flex items-center justify-center gap-2"
                >
                  <i className="fa-solid fa-robot"></i>
                  Zapytaj AI o szczegółową analizę
                </button>
              </div>
            )}

            {/* WIDOK PATOGENÓW */}
            {viewMode === 'pathogens' && !selectedPathogen && (
              <div>
                <h3 className="text-lg font-bold text-slate-800 mb-4">
                  Patogeny ({filteredPathogens.length})
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  {filteredPathogens.map(pathogen => (
                    <div
                      key={pathogen.id}
                      onClick={() => setSelectedPathogen(pathogen)}
                      className="p-4 bg-white border border-slate-200 rounded-xl hover:border-purple-400 hover:shadow-lg cursor-pointer transition-all"
                    >
                      <div className="flex items-center gap-3 mb-2">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                          pathogen.type === 'bacteria' ? 'bg-red-100' :
                          pathogen.type === 'virus' ? 'bg-purple-100' :
                          pathogen.type === 'fungus' ? 'bg-yellow-100' : 'bg-green-100'
                        }`}>
                          <i className={`fa-solid ${pathogenIcons[pathogen.type]} ${
                            pathogen.type === 'bacteria' ? 'text-red-600' :
                            pathogen.type === 'virus' ? 'text-purple-600' :
                            pathogen.type === 'fungus' ? 'text-yellow-600' : 'text-green-600'
                          }`}></i>
                        </div>
                        <div>
                          <h4 className="font-bold text-slate-800">{pathogen.name}</h4>
                          <p className="text-xs text-slate-500 italic">{pathogen.nameLatin}</p>
                        </div>
                      </div>
                      <p className="text-sm text-slate-600 line-clamp-2 mb-2">{pathogen.description}</p>
                      <div className="text-xs text-emerald-600">
                        <i className="fa-solid fa-leaf mr-1"></i>
                        {pathogen.naturalEnemies.length} naturalnych środków
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* SZCZEGÓŁY PATOGENA */}
            {viewMode === 'pathogens' && selectedPathogen && (
              <div>
                <button
                  onClick={() => setSelectedPathogen(null)}
                  className="text-slate-500 hover:text-slate-700 mb-4 flex items-center gap-2"
                >
                  <i className="fa-solid fa-arrow-left"></i>
                  Wróć do listy
                </button>

                {/* Header */}
                <div className={`rounded-xl p-6 mb-6 border ${
                  selectedPathogen.type === 'bacteria' ? 'bg-red-50 border-red-200' :
                  selectedPathogen.type === 'virus' ? 'bg-purple-50 border-purple-200' :
                  selectedPathogen.type === 'fungus' ? 'bg-yellow-50 border-yellow-200' : 'bg-green-50 border-green-200'
                }`}>
                  <div className="flex items-center gap-4">
                    <div className={`w-16 h-16 rounded-full flex items-center justify-center ${
                      selectedPathogen.type === 'bacteria' ? 'bg-red-100' :
                      selectedPathogen.type === 'virus' ? 'bg-purple-100' :
                      selectedPathogen.type === 'fungus' ? 'bg-yellow-100' : 'bg-green-100'
                    }`}>
                      <i className={`fa-solid ${pathogenIcons[selectedPathogen.type]} text-3xl ${
                        selectedPathogen.type === 'bacteria' ? 'text-red-600' :
                        selectedPathogen.type === 'virus' ? 'text-purple-600' :
                        selectedPathogen.type === 'fungus' ? 'text-yellow-600' : 'text-green-600'
                      }`}></i>
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold text-slate-800">{selectedPathogen.name}</h2>
                      <p className="text-slate-500 italic">{selectedPathogen.nameLatin}</p>
                      <span className="px-3 py-1 bg-white rounded-lg text-sm mt-2 inline-block">
                        {selectedPathogen.type === 'bacteria' ? '🦠 Bakteria' :
                         selectedPathogen.type === 'virus' ? '🦠 Wirus' :
                         selectedPathogen.type === 'fungus' ? '🍄 Grzyb' : '🐛 Pasożyt'}
                      </span>
                    </div>
                  </div>
                  <p className="text-slate-600 mt-4">{selectedPathogen.description}</p>
                </div>

                {/* Co go ZABIJA - najważniejsze! */}
                <div className="bg-emerald-50 rounded-xl p-4 mb-6 border border-emerald-200">
                  <h3 className="font-bold text-emerald-800 mb-3 text-lg">
                    <i className="fa-solid fa-crosshairs mr-2"></i>
                    🎯 CO GO ZABIJA - Naturalne środki
                  </h3>
                  <div className="grid grid-cols-2 gap-2">
                    {selectedPathogen.naturalEnemies.map((enemy, i) => (
                      <div key={i} className="p-3 bg-white rounded-lg border border-emerald-200 flex items-start gap-2">
                        <i className="fa-solid fa-leaf text-emerald-500 mt-0.5"></i>
                        <span className="text-sm text-slate-700">{enemy}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Słabe punkty */}
                <div className="bg-red-50 rounded-xl p-4 mb-6 border border-red-200">
                  <h3 className="font-bold text-red-800 mb-3">
                    <i className="fa-solid fa-bullseye mr-2"></i>
                    Słabe punkty
                  </h3>
                  <ul className="space-y-1">
                    {selectedPathogen.weaknesses.map((w, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-slate-700">
                        <i className="fa-solid fa-angle-right text-red-400 mt-1"></i>
                        {w}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Oporność */}
                {selectedPathogen.resistances.length > 0 && (
                  <div className="bg-amber-50 rounded-xl p-4 mb-6 border border-amber-200">
                    <h3 className="font-bold text-amber-800 mb-3">
                      <i className="fa-solid fa-shield mr-2"></i>
                      Na co jest oporny
                    </h3>
                    <ul className="space-y-1">
                      {selectedPathogen.resistances.map((r, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-slate-700">
                          <i className="fa-solid fa-xmark text-amber-500 mt-1"></i>
                          {r}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Leki syntetyczne */}
                <div className="bg-blue-50 rounded-xl p-4 mb-6 border border-blue-200">
                  <h3 className="font-bold text-blue-800 mb-3">
                    <i className="fa-solid fa-pills mr-2"></i>
                    Leki syntetyczne skuteczne
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {selectedPathogen.syntheticEnemies.map((drug, i) => (
                      <span key={i} className="px-3 py-1 bg-white rounded-lg text-sm border border-blue-200">
                        💊 {drug}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Choroby wywoływane */}
                <div className="bg-slate-50 rounded-xl p-4 mb-6 border border-slate-200">
                  <h3 className="font-bold text-slate-800 mb-3">
                    <i className="fa-solid fa-disease mr-2"></i>
                    Choroby wywoływane
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {getDiseasesForPathogen(selectedPathogen.id).map(disease => (
                      <button
                        key={disease.id}
                        onClick={() => { setSelectedDisease(disease); setSelectedPathogen(null); setViewMode('diseases'); }}
                        className="px-3 py-2 bg-white rounded-lg border border-slate-200 hover:border-red-400 text-sm transition-all"
                      >
                        {disease.name}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  onClick={() => askAIAboutPathogen(selectedPathogen)}
                  className="w-full py-4 bg-gradient-to-r from-purple-600 to-violet-600 text-white rounded-xl font-bold hover:opacity-90 transition-all flex items-center justify-center gap-2"
                >
                  <i className="fa-solid fa-robot"></i>
                  Zapytaj AI o szczegóły patogena
                </button>
              </div>
            )}

            {/* WIDOK ANALIZY */}
            {viewMode === 'analysis' && (
              <div className="space-y-6">
                <h3 className="text-lg font-bold text-slate-800">
                  <i className="fa-solid fa-magnifying-glass-chart mr-2"></i>
                  Analiza AI
                </h3>

                {/* Analiza objawów */}
                <div className="bg-white rounded-xl p-6 border border-slate-200">
                  <h4 className="font-bold text-slate-800 mb-4">
                    <i className="fa-solid fa-stethoscope text-red-500 mr-2"></i>
                    Analiza objawów
                  </h4>
                  <textarea
                    value={analysisSymptoms}
                    onChange={(e) => setAnalysisSymptoms(e.target.value)}
                    placeholder="Opisz objawy, np.: gorączka, ból gardła, kaszel, zmęczenie od 3 dni..."
                    className="w-full h-32 px-4 py-3 rounded-lg border border-slate-200 focus:border-red-400 focus:outline-none resize-none"
                  />
                  <button
                    onClick={analyzeSymptoms}
                    disabled={!analysisSymptoms.trim()}
                    className="mt-3 w-full py-3 bg-gradient-to-r from-red-600 to-rose-600 text-white rounded-lg font-bold disabled:opacity-50 hover:opacity-90 transition-all"
                  >
                    <i className="fa-solid fa-search mr-2"></i>
                    Analizuj objawy (AI)
                  </button>
                </div>

                {/* Analiza składnika */}
                <div className="bg-white rounded-xl p-6 border border-slate-200">
                  <h4 className="font-bold text-slate-800 mb-4">
                    <i className="fa-solid fa-leaf text-emerald-500 mr-2"></i>
                    Analiza składnika naturalnego
                  </h4>
                  <p className="text-sm text-slate-500 mb-3">
                    Sprawdź przeciwko jakim patogenom działa dany składnik
                  </p>
                  <div className="flex gap-2 flex-wrap mb-4">
                    {['Allicyna (czosnek)', 'Kurkumina', 'Berberyna', 'Oregano', 'Propolis', 'Czarny bez', 'Echinacea', 'Tea Tree Oil'].map(compound => (
                      <button
                        key={compound}
                        onClick={() => analyzeCompound(compound)}
                        className="px-3 py-2 bg-emerald-50 text-emerald-700 rounded-lg text-sm hover:bg-emerald-100 border border-emerald-200 transition-all"
                      >
                        🌿 {compound}
                      </button>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={analysisPathogen}
                      onChange={(e) => setAnalysisPathogen(e.target.value)}
                      placeholder="Lub wpisz własny składnik..."
                      className="flex-1 px-4 py-2 rounded-lg border border-slate-200 focus:border-emerald-400 focus:outline-none"
                    />
                    <button
                      onClick={() => analysisPathogen && analyzeCompound(analysisPathogen)}
                      disabled={!analysisPathogen.trim()}
                      className="px-6 py-2 bg-emerald-600 text-white rounded-lg font-bold disabled:opacity-50 hover:bg-emerald-500"
                    >
                      Analizuj
                    </button>
                  </div>
                </div>

                {/* Szybkie analizy */}
                <div className="bg-white rounded-xl p-6 border border-slate-200">
                  <h4 className="font-bold text-slate-800 mb-4">
                    <i className="fa-solid fa-bolt text-amber-500 mr-2"></i>
                    Szybkie analizy AI
                  </h4>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={() => onSendToChat(`Podaj listę 20 najskuteczniejszych naturalnych antybiotyków wraz z:
1. Spektrum działania (gram+, gram-, grzyby, wirusy)
2. Dawkowanie terapeutyczne
3. Badania naukowe potwierdzające skuteczność (PMID)
4. Porównanie z antybiotykami syntetycznymi

Posortuj od najsilniejszych.`)}
                      className="p-4 bg-slate-50 rounded-lg hover:bg-slate-100 text-left transition-all"
                    >
                      <i className="fa-solid fa-ranking-star text-amber-500 mb-2 text-lg"></i>
                      <div className="font-bold text-slate-800">Top naturalne antybiotyki</div>
                      <p className="text-xs text-slate-500">Najskuteczniejsze zamienniki</p>
                    </button>
                    
                    <button
                      onClick={() => onSendToChat(`Jakie choroby można DEFINITYWNIE WYLECZYĆ (nie tylko kontrolować) przy użyciu:
1. Samych środków naturalnych
2. Kombinacji naturalnych + konwencjonalnych

Dla każdej podaj konkretny protokół leczenia z dawkowaniem i czasem trwania.
Tylko choroby z POTWIERDZONĄ skutecznością leczenia naturalnego.`)}
                      className="p-4 bg-slate-50 rounded-lg hover:bg-slate-100 text-left transition-all"
                    >
                      <i className="fa-solid fa-check-double text-green-500 mb-2 text-lg"></i>
                      <div className="font-bold text-slate-800">Wyleczalne naturalnie</div>
                      <p className="text-xs text-slate-500">Co można wyleczyć bez leków</p>
                    </button>

                    <button
                      onClick={() => onSendToChat(`Stwórz PROTOKÓŁ ELIMINACJI CANDIDY (grzybicy) obejmujący:
1. Dietę antykandydozową (co jeść, czego unikać)
2. Suplementy przeciwgrzybicze (dawkowanie, kolejność)
3. Probiotyki (szczepy, dawkowanie)
4. Czas trwania protokołu
5. Jak rozpoznać die-off i jak sobie z nim radzić
6. Badania kontrolne

Oparty na najnowszych badaniach naukowych.`)}
                      className="p-4 bg-slate-50 rounded-lg hover:bg-slate-100 text-left transition-all"
                    >
                      <i className="fa-solid fa-disease text-yellow-500 mb-2 text-lg"></i>
                      <div className="font-bold text-slate-800">Protokół anty-Candida</div>
                      <p className="text-xs text-slate-500">Pełny plan eliminacji grzybicy</p>
                    </button>

                    <button
                      onClick={() => onSendToChat(`Przedstaw SYNERGIĘ składników naturalnych:
Które składniki WZMACNIAJĄ SIĘ wzajemnie w działaniu przeciwbakteryjnym?

Podaj konkretne kombinacje:
1. Składnik A + Składnik B = X% silniejsze działanie
2. Mechanizm synergii
3. Dawkowanie kombinacji
4. Na jakie patogeny szczególnie skuteczne
5. Badania naukowe (PMID)

Minimum 10 synergistycznych kombinacji.`)}
                      className="p-4 bg-slate-50 rounded-lg hover:bg-slate-100 text-left transition-all"
                    >
                      <i className="fa-solid fa-link text-blue-500 mb-2 text-lg"></i>
                      <div className="font-bold text-slate-800">Synergia składników</div>
                      <p className="text-xs text-slate-500">Co łączyć dla lepszego efektu</p>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
