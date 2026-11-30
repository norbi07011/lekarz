/**
 * CrystallizationPanel - Narzędzie do obliczeń krystalizacji
 * 
 * Funkcje:
 * - Kalkulator wydajności krystalizacji
 * - Obliczenia rozpuszczalności
 * - Parametry chłodzenia/odparowania
 * - Integracja z AI (wiedza z PDF-ów)
 */

import React, { useState } from 'react';

interface CrystallizationParams {
  // Podstawowe
  compoundName: string;
  solvent: string;
  initialMass: number;       // masa początkowa (g)
  solventVolume: number;     // objętość rozpuszczalnika (mL)
  
  // Rozpuszczalność
  solubilityHot: number;     // rozpuszczalność w temp. wrzenia (g/100mL)
  solubilityCold: number;    // rozpuszczalność w temp. pokojowej (g/100mL)
  
  // Temperatury
  tempHot: number;           // temperatura rozpuszczania (°C)
  tempCold: number;          // temperatura krystalizacji (°C)
  
  // Metoda
  method: 'cooling' | 'evaporation' | 'antisolvent' | 'seeding';
}

interface CalculationResult {
  theoreticalYield: number;  // teoretyczna wydajność (g)
  yieldPercent: number;      // wydajność (%)
  lossInMotherLiquor: number; // straty w cieczy macierzystej (g)
  coolingRate: string;       // zalecana szybkość chłodzenia
  crystalSize: string;       // przewidywany rozmiar kryształów
  tips: string[];            // wskazówki
}

// Popularne rozpuszczalniki do krystalizacji
const SOLVENTS = [
  { name: 'Woda', bp: 100, density: 1.0 },
  { name: 'Etanol', bp: 78, density: 0.789 },
  { name: 'Metanol', bp: 65, density: 0.792 },
  { name: 'Aceton', bp: 56, density: 0.784 },
  { name: 'Octan etylu', bp: 77, density: 0.902 },
  { name: 'Izopropanol', bp: 82, density: 0.786 },
  { name: 'Dichlorometan', bp: 40, density: 1.33 },
  { name: 'Chloroform', bp: 61, density: 1.49 },
  { name: 'Heksan', bp: 69, density: 0.659 },
  { name: 'Toluen', bp: 111, density: 0.867 },
  { name: 'Eter dietylowy', bp: 35, density: 0.713 },
  { name: 'THF', bp: 66, density: 0.889 },
  { name: 'DMF', bp: 153, density: 0.944 },
  { name: 'DMSO', bp: 189, density: 1.1 },
];

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onAskAI?: (question: string) => void;
}

export const CrystallizationPanel: React.FC<Props> = ({ isOpen, onClose, onAskAI }) => {
  const [activeTab, setActiveTab] = useState<'calculator' | 'guide' | 'ai'>('calculator');
  const [params, setParams] = useState<CrystallizationParams>({
    compoundName: '',
    solvent: 'Etanol',
    initialMass: 10,
    solventVolume: 100,
    solubilityHot: 50,
    solubilityCold: 5,
    tempHot: 78,
    tempCold: 20,
    method: 'cooling'
  });
  
  const [result, setResult] = useState<CalculationResult | null>(null);
  const [aiQuestion, setAiQuestion] = useState('');

  // Oblicz wydajność krystalizacji
  const calculateYield = () => {
    const { initialMass, solventVolume, solubilityHot, solubilityCold, method } = params;
    
    // Masa która pozostanie rozpuszczona w temp. pokojowej
    const massInMotherLiquor = (solubilityCold / 100) * solventVolume;
    
    // Teoretyczna wydajność
    let theoreticalYield = initialMass - massInMotherLiquor;
    if (theoreticalYield < 0) theoreticalYield = 0;
    
    // Wydajność procentowa
    const yieldPercent = (theoreticalYield / initialMass) * 100;
    
    // Szybkość chłodzenia i rozmiar kryształów
    let coolingRate = '';
    let crystalSize = '';
    
    if (method === 'cooling') {
      if (yieldPercent > 80) {
        coolingRate = '0.5-1°C/min (powolne)';
        crystalSize = 'Duże, dobrze wykształcone';
      } else if (yieldPercent > 50) {
        coolingRate = '1-2°C/min (średnie)';
        crystalSize = 'Średnie';
      } else {
        coolingRate = '2-5°C/min (szybkie)';
        crystalSize = 'Małe, możliwe zanieczyszczenia';
      }
    } else if (method === 'evaporation') {
      coolingRate = 'N/A (odparowanie)';
      crystalSize = 'Zależy od szybkości odparowania';
    } else if (method === 'antisolvent') {
      coolingRate = 'Dodawaj kroplami!';
      crystalSize = 'Małe do średnich';
    } else {
      coolingRate = 'Z zarodkowaniem';
      crystalSize = 'Kontrolowane przez zarodki';
    }
    
    // Wskazówki
    const tips: string[] = [];
    
    if (yieldPercent < 50) {
      tips.push('⚠️ Niska wydajność - rozważ mniejszą ilość rozpuszczalnika');
    }
    if (solubilityCold > solubilityHot * 0.3) {
      tips.push('⚠️ Wysoka rozpuszczalność w niskiej temp. - rozważ inny rozpuszczalnik');
    }
    if (params.tempHot - params.tempCold < 30) {
      tips.push('💡 Mały gradient temperatury - rozważ chłodzenie w lodówce/zamrażarce');
    }
    if (method === 'cooling') {
      tips.push('💡 Chłodź powoli dla większych kryształów');
      tips.push('💡 Pocieraj szklaną bagietką o ścianki naczynia');
    }
    if (method === 'evaporation') {
      tips.push('💡 Przykryj częściowo dla powolnego odparowania');
    }
    
    setResult({
      theoreticalYield: Math.round(theoreticalYield * 100) / 100,
      yieldPercent: Math.round(yieldPercent * 10) / 10,
      lossInMotherLiquor: Math.round(massInMotherLiquor * 100) / 100,
      coolingRate,
      crystalSize,
      tips
    });
  };

  // Aktualizacja parametru
  const updateParam = (key: keyof CrystallizationParams, value: any) => {
    setParams(prev => ({ ...prev, [key]: value }));
  };

  // Wybór rozpuszczalnika - automatyczne ustawienie temp. wrzenia
  const selectSolvent = (name: string) => {
    const solvent = SOLVENTS.find(s => s.name === name);
    if (solvent) {
      setParams(prev => ({
        ...prev,
        solvent: name,
        tempHot: solvent.bp
      }));
    }
  };

  // Zapytaj AI o krystalizację
  const askAICrystallization = () => {
    if (!aiQuestion.trim()) return;
    
    const fullQuestion = `[KRYSTALIZACJA] ${aiQuestion}

Kontekst: Użytkownik pracuje nad krystalizacją związku "${params.compoundName || 'nieznany'}" z rozpuszczalnika ${params.solvent}.
Parametry: ${params.initialMass}g substancji, ${params.solventVolume}mL rozpuszczalnika, metoda: ${params.method}.

Proszę o szczegółową odpowiedź dotyczącą technik krystalizacji, optymalizacji warunków, rozwiązywania problemów.
Jeśli masz dostęp do wiedzy z dokumentów PDF o krystalizacji - wykorzystaj ją!`;

    if (onAskAI) {
      onAskAI(fullQuestion);
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-700">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-cyan-500 to-blue-500 rounded-lg flex items-center justify-center">
              <i className="fa-solid fa-snowflake text-white"></i>
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Krystalizacja</h2>
              <p className="text-xs text-slate-400">Kalkulator i przewodnik</p>
            </div>
          </div>
          <button
            onClick={onClose}
            title="Zamknij"
            className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-400 hover:text-white"
          >
            <i className="fa-solid fa-times"></i>
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-slate-700">
          <button
            onClick={() => setActiveTab('calculator')}
            className={`flex-1 py-3 text-sm font-bold flex items-center justify-center gap-2 ${
              activeTab === 'calculator' ? 'bg-cyan-900/30 text-cyan-400 border-b-2 border-cyan-400' : 'text-slate-400'
            }`}
          >
            <i className="fa-solid fa-calculator"></i> Kalkulator
          </button>
          <button
            onClick={() => setActiveTab('guide')}
            className={`flex-1 py-3 text-sm font-bold flex items-center justify-center gap-2 ${
              activeTab === 'guide' ? 'bg-purple-900/30 text-purple-400 border-b-2 border-purple-400' : 'text-slate-400'
            }`}
          >
            <i className="fa-solid fa-book"></i> Przewodnik
          </button>
          <button
            onClick={() => setActiveTab('ai')}
            className={`flex-1 py-3 text-sm font-bold flex items-center justify-center gap-2 ${
              activeTab === 'ai' ? 'bg-green-900/30 text-green-400 border-b-2 border-green-400' : 'text-slate-400'
            }`}
          >
            <i className="fa-solid fa-robot"></i> Zapytaj AI
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4">
          {/* ===== KALKULATOR ===== */}
          {activeTab === 'calculator' && (
            <div className="space-y-4">
              {/* Podstawowe dane */}
              <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-4 space-y-4">
                <h3 className="text-sm font-bold text-cyan-400 flex items-center gap-2">
                  <i className="fa-solid fa-flask"></i> Dane wejściowe
                </h3>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">Nazwa związku</label>
                    <input
                      type="text"
                      value={params.compoundName}
                      onChange={(e) => updateParam('compoundName', e.target.value)}
                      placeholder="np. Kwas benzoesowy"
                      data-agent-id="substance-name"
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">Rozpuszczalnik</label>
                    <select
                      value={params.solvent}
                      onChange={(e) => selectSolvent(e.target.value)}
                      title="Wybierz rozpuszczalnik"
                      data-agent-id="solvent-select"
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white text-sm"
                    >
                      {SOLVENTS.map(s => (
                        <option key={s.name} value={s.name}>{s.name} (tw. {s.bp}°C)</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">Masa substancji (g)</label>
                    <input
                      type="number"
                      step="0.1"
                      value={params.initialMass}
                      onChange={(e) => updateParam('initialMass', parseFloat(e.target.value) || 0)}
                      placeholder="np. 5.0"
                      data-agent-id="initial-mass"
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">Objętość rozpuszczalnika (mL)</label>
                    <input
                      type="number"
                      step="1"
                      value={params.solventVolume}
                      onChange={(e) => updateParam('solventVolume', parseFloat(e.target.value) || 0)}
                      placeholder="np. 100"
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white text-sm"
                    />
                  </div>
                </div>
              </div>

              {/* Rozpuszczalność */}
              <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-4 space-y-4">
                <h3 className="text-sm font-bold text-amber-400 flex items-center gap-2">
                  <i className="fa-solid fa-temperature-high"></i> Rozpuszczalność
                </h3>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">
                      W temp. wrzenia ({params.tempHot}°C) [g/100mL]
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      value={params.solubilityHot}
                      onChange={(e) => updateParam('solubilityHot', parseFloat(e.target.value) || 0)}
                      placeholder="np. 50"
                      data-agent-id="solubility-hot"
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">
                      W temp. {params.tempCold}°C [g/100mL]
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      value={params.solubilityCold}
                      onChange={(e) => updateParam('solubilityCold', parseFloat(e.target.value) || 0)}
                      placeholder="np. 5"
                      data-agent-id="solubility-cold"
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">Temp. końcowa (°C)</label>
                    <input
                      type="number"
                      value={params.tempCold}
                      onChange={(e) => updateParam('tempCold', parseFloat(e.target.value) || 0)}
                      placeholder="np. 20"
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">Metoda krystalizacji</label>
                    <select
                      value={params.method}
                      onChange={(e) => updateParam('method', e.target.value)}
                      title="Wybierz metodę krystalizacji"
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white text-sm"
                    >
                      <option value="cooling">Chłodzenie</option>
                      <option value="evaporation">Odparowanie</option>
                      <option value="antisolvent">Antyrozpuszczalnik</option>
                      <option value="seeding">Z zarodkowaniem</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Przycisk oblicz */}
              <button
                onClick={calculateYield}
                data-agent-id="calculate-btn"
                className="w-full py-3 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold rounded-xl flex items-center justify-center gap-2"
              >
                <i className="fa-solid fa-calculator"></i> Oblicz wydajność
              </button>

              {/* Wyniki */}
              {result && (
                <div 
                  data-agent-id="results-section"
                  className="bg-gradient-to-br from-cyan-900/30 to-blue-900/30 border border-cyan-500/50 rounded-xl p-4 space-y-4"
                >
                  <h3 className="text-sm font-bold text-cyan-300 flex items-center gap-2">
                    <i className="fa-solid fa-chart-bar"></i> Wyniki obliczeń
                  </h3>
                  
                  <div className="grid grid-cols-3 gap-4">
                    <div className="bg-slate-900/50 rounded-lg p-3 text-center">
                      <div className="text-2xl font-bold text-cyan-400">{result.theoreticalYield}g</div>
                      <div className="text-xs text-slate-400">Wydajność teoretyczna</div>
                    </div>
                    <div className="bg-slate-900/50 rounded-lg p-3 text-center">
                      <div className={`text-2xl font-bold ${result.yieldPercent > 70 ? 'text-green-400' : result.yieldPercent > 50 ? 'text-yellow-400' : 'text-red-400'}`}>
                        {result.yieldPercent}%
                      </div>
                      <div className="text-xs text-slate-400">Wydajność %</div>
                    </div>
                    <div className="bg-slate-900/50 rounded-lg p-3 text-center">
                      <div className="text-2xl font-bold text-orange-400">{result.lossInMotherLiquor}g</div>
                      <div className="text-xs text-slate-400">Straty w roztworze</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="bg-slate-900/50 rounded-lg p-3">
                      <div className="text-slate-400 text-xs">Szybkość chłodzenia:</div>
                      <div className="text-white font-bold">{result.coolingRate}</div>
                    </div>
                    <div className="bg-slate-900/50 rounded-lg p-3">
                      <div className="text-slate-400 text-xs">Przewidywane kryształy:</div>
                      <div className="text-white font-bold">{result.crystalSize}</div>
                    </div>
                  </div>

                  {result.tips.length > 0 && (
                    <div className="space-y-2">
                      <div className="text-xs font-bold text-amber-400">Wskazówki:</div>
                      {result.tips.map((tip, i) => (
                        <div key={i} className="text-sm text-slate-300 bg-slate-900/30 rounded px-3 py-2">
                          {tip}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* ===== PRZEWODNIK ===== */}
          {activeTab === 'guide' && (
            <div className="space-y-4">
              <div className="bg-purple-900/20 border border-purple-500/30 rounded-xl p-4">
                <h3 className="text-sm font-bold text-purple-300 mb-3">
                  <i className="fa-solid fa-book-open mr-2"></i>
                  Techniki krystalizacji
                </h3>
                
                <div className="space-y-3 text-sm text-slate-300">
                  <div className="bg-slate-800/50 rounded-lg p-3">
                    <div className="font-bold text-cyan-400 mb-1">1. Krystalizacja przez chłodzenie</div>
                    <p>Rozpuść substancję w minimalnej ilości gorącego rozpuszczalnika, następnie powoli schładzaj. Im wolniejsze chłodzenie, tym większe i czystsze kryształy.</p>
                  </div>
                  
                  <div className="bg-slate-800/50 rounded-lg p-3">
                    <div className="font-bold text-green-400 mb-1">2. Krystalizacja przez odparowanie</div>
                    <p>Pozostaw roztwór do powolnego odparowania. Przykryj częściowo, aby spowolnić proces. Dobra dla substancji o małej zmianie rozpuszczalności z temperaturą.</p>
                  </div>
                  
                  <div className="bg-slate-800/50 rounded-lg p-3">
                    <div className="font-bold text-amber-400 mb-1">3. Antyrozpuszczalnik</div>
                    <p>Dodaj powoli rozpuszczalnik, w którym substancja jest nierozpuszczalna. Np. woda do roztworu etanolowego. Dodawaj kroplami z mieszaniem!</p>
                  </div>
                  
                  <div className="bg-slate-800/50 rounded-lg p-3">
                    <div className="font-bold text-pink-400 mb-1">4. Zarodkowanie (seeding)</div>
                    <p>Dodaj mały kryształek czystej substancji do przesyconego roztworu. Inicjuje kontrolowaną krystalizację.</p>
                  </div>
                </div>
              </div>

              <div className="bg-amber-900/20 border border-amber-500/30 rounded-xl p-4">
                <h3 className="text-sm font-bold text-amber-300 mb-3">
                  <i className="fa-solid fa-lightbulb mr-2"></i>
                  Wskazówki praktyczne
                </h3>
                
                <ul className="space-y-2 text-sm text-slate-300">
                  <li>• <strong>Filtracja na gorąco</strong> - usuwa nierozpuszczalne zanieczyszczenia</li>
                  <li>• <strong>Węgiel aktywny</strong> - usuwa kolorowe zanieczyszczenia (dodaj do gorącego roztworu)</li>
                  <li>• <strong>Pocieranie bagietką</strong> - inicjuje krystalizację na ściankach naczynia</li>
                  <li>• <strong>Lodówka/zamrażarka</strong> - dla substancji trudno krystalizujących</li>
                  <li>• <strong>Rekrystalizacja</strong> - powtórz proces dla wyższej czystości</li>
                  <li>• <strong>Suszenie</strong> - po odsączeniu suszyć na powietrzu lub w eksykatorze</li>
                </ul>
              </div>

              <div className="bg-red-900/20 border border-red-500/30 rounded-xl p-4">
                <h3 className="text-sm font-bold text-red-300 mb-3">
                  <i className="fa-solid fa-triangle-exclamation mr-2"></i>
                  Rozwiązywanie problemów
                </h3>
                
                <div className="space-y-2 text-sm text-slate-300">
                  <div><strong>Oleista warstwa zamiast kryształów:</strong> Zbyt szybkie chłodzenie lub za mało rozpuszczalnika. Podgrzej ponownie i chłodź wolniej.</div>
                  <div><strong>Brak krystalizacji:</strong> Roztwór nie jest przesycony. Odparuj część rozpuszczalnika lub schłodź mocniej.</div>
                  <div><strong>Drobny osad:</strong> Zbyt szybkie chłodzenie. Rozpuść i powtórz wolniej.</div>
                  <div><strong>Zanieczyszczone kryształy:</strong> Za mało rozpuszczalnika lub za szybkie chłodzenie. Rekrystalizuj.</div>
                </div>
              </div>
            </div>
          )}

          {/* ===== ZAPYTAJ AI ===== */}
          {activeTab === 'ai' && (
            <div className="space-y-4">
              <div className="bg-green-900/20 border border-green-500/30 rounded-xl p-4">
                <h3 className="text-sm font-bold text-green-300 mb-3">
                  <i className="fa-solid fa-robot mr-2"></i>
                  Zapytaj AI o krystalizację
                </h3>
                
                <p className="text-sm text-slate-400 mb-4">
                  AI wykorzysta wiedzę z dokumentów PDF oraz bazę danych chemicznych, aby pomóc z Twoim problemem.
                </p>

                <textarea
                  value={aiQuestion}
                  onChange={(e) => setAiQuestion(e.target.value)}
                  placeholder="Np. Jak zoptymalizować krystalizację kwasu benzoesowego z etanolu? Jaką ilość rozpuszczalnika użyć dla 5g substancji?"
                  rows={4}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-white text-sm resize-none"
                />

                <button
                  onClick={askAICrystallization}
                  disabled={!aiQuestion.trim()}
                  className="w-full mt-3 py-3 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 text-white font-bold rounded-xl flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <i className="fa-solid fa-paper-plane"></i> Wyślij do AI
                </button>
              </div>

              {/* Szybkie pytania */}
              <div className="space-y-2">
                <div className="text-xs font-bold text-slate-500 uppercase">Szybkie pytania:</div>
                {[
                  'Jak wybrać odpowiedni rozpuszczalnik do krystalizacji?',
                  'Jak uzyskać duże, czyste kryształy?',
                  'Dlaczego substancja nie chce krystalizować?',
                  'Jak przeprowadzić rekrystalizację z węglem aktywnym?',
                  'Jak obliczyć ilość rozpuszczalnika?'
                ].map((q, i) => (
                  <button
                    key={i}
                    onClick={() => setAiQuestion(q)}
                    className="w-full text-left px-3 py-2 bg-slate-800/50 hover:bg-slate-700/50 rounded-lg text-sm text-slate-300 hover:text-white transition-all"
                  >
                    <i className="fa-solid fa-circle-question text-green-400 mr-2"></i>
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CrystallizationPanel;
