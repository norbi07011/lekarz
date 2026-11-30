/**
 * CrystallizationPanel v3.0 - Z SILNIKIEM KALKULATORA
 * 
 * ARCHITEKTURA:
 * - UI zbiera dane (pola do wpisywania)
 * - Silnik (engine/) liczy według sztywnych wzorów
 * - AI NIE LICZY - tylko opisuje wyniki
 * 
 * STANY PRODUKTU:
 * - draft: niekompletny
 * - ready: gotowy do obliczeń
 * - calculated: policzony
 * - error: błąd walidacji
 */

import React, { useState, useEffect, useMemo } from 'react';

// 🆕 Import silnika kalkulatora
import { 
  CrystallizationCalculator,
  ProductInput,
  ProductResult,
  ProductState,
  Product,
  SOLVENTS as ENGINE_SOLVENTS,
  DEFAULT_CONFIG,
} from '../engine';

// ═══════════════════════════════════════════════════════════════
// TYPY UI (rozszerzone o stany z silnika)
// ═══════════════════════════════════════════════════════════════

interface CrystallizationProduct {
  id: string;
  name: string;
  // Podstawowe
  compoundName: string;
  solvent: string;
  initialMass: number | null;  // 🆕 null = nie wpisano
  solventVolume: number | null;
  
  // Rozpuszczalność
  solubilityHot: number | null;  // 🆕 null = nie wpisano
  solubilityCold: number | null;
  
  // Temperatury
  tempHot: number;
  tempCold: number;
  
  // Metoda
  method: 'cooling' | 'evaporation' | 'antisolvent' | 'seeding';
  
  // 🆕 Stan produktu (z silnika)
  state: ProductState;
  validationErrors: string[];
  
  // Wyniki (obliczone przez silnik)
  result?: CalculationResult;
  
  // UI
  isCollapsed: boolean;
}

interface CalculationResult {
  theoreticalYield: number;
  yieldPercent: number;
  lossInMotherLiquor: number;
  solventVolume: number;  // 🆕 Obliczona objętość
  coolingRate: string;
  crystalSize: string;
  optimalVolume: number;
  tips: string[];
}

// Rozpuszczalniki z dodatkowymi danymi dla UI
const SOLVENTS = [
  { name: 'Woda', bp: 100, density: 1.0, polarity: 'wysoka' },
  { name: 'Etanol', bp: 78, density: 0.789, polarity: 'wysoka' },
  { name: 'Metanol', bp: 65, density: 0.792, polarity: 'wysoka' },
  { name: 'Aceton', bp: 56, density: 0.784, polarity: 'średnia' },
  { name: 'Octan etylu', bp: 77, density: 0.902, polarity: 'niska' },
  { name: 'Izopropanol', bp: 82, density: 0.786, polarity: 'średnia' },
  { name: 'Dichlorometan', bp: 40, density: 1.33, polarity: 'niska' },
  { name: 'Chloroform', bp: 61, density: 1.49, polarity: 'niska' },
  { name: 'Heksan', bp: 69, density: 0.659, polarity: 'niska' },
  { name: 'Toluen', bp: 111, density: 0.867, polarity: 'niska' },
  { name: 'Eter dietylowy', bp: 35, density: 0.713, polarity: 'niska' },
  { name: 'THF', bp: 66, density: 0.889, polarity: 'średnia' },
  { name: 'DMF', bp: 153, density: 0.944, polarity: 'wysoka' },
  { name: 'DMSO', bp: 189, density: 1.1, polarity: 'wysoka' },
];

// 🆕 Helper: Konwersja UI product → Engine ProductInput
const toEngineInput = (p: CrystallizationProduct): ProductInput => ({
  id: p.id,
  name: p.name,
  mass_g: p.initialMass,
  solvent: p.solvent,
  solubility_hot_g100ml: p.solubilityHot,
  solubility_cold_g100ml: p.solubilityCold,
  method: p.method,
  notes: p.compoundName,
});

// 🆕 Helper: Waliduj produkt i zwróć stan
const validateProduct = (p: CrystallizationProduct): { state: ProductState; errors: string[] } => {
  const input = toEngineInput(p);
  const validation = CrystallizationCalculator.validate(input);
  return {
    state: validation.state,
    errors: validation.errors,
  };
};

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onAskAI?: (question: string) => void;
  onRequestApproval?: (workItems: any[]) => void;
}

// ═══════════════════════════════════════════════════════════════
// GŁÓWNY KOMPONENT
// ═══════════════════════════════════════════════════════════════

export const CrystallizationPanel: React.FC<Props> = ({ 
  isOpen, 
  onClose, 
  onAskAI,
  onRequestApproval 
}) => {
  const [activeTab, setActiveTab] = useState<'calculator' | 'guide' | 'ai' | 'compare'>('calculator');
  const [aiQuestion, setAiQuestion] = useState('');
  const [showApprovalPreview, setShowApprovalPreview] = useState(false);
  const [notes, setNotes] = useState('');

  // 🆕 Utwórz nowy produkt - teraz ze stanami
  const createNewProduct = (index: number = 1): CrystallizationProduct => {
    return {
      id: `prod-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name: `Produkt ${index}`,
      compoundName: '',
      solvent: 'Etanol',
      initialMass: null,        // 🆕 null = użytkownik musi wpisać
      solventVolume: null,      // 🆕 null = obliczone przez silnik
      solubilityHot: null,      // 🆕 null = użytkownik musi wpisać
      solubilityCold: null,     // 🆕 null = użytkownik musi wpisać
      tempHot: 78,
      tempCold: 20,
      method: 'cooling',
      state: 'draft',           // 🆕 Stan początkowy
      validationErrors: ['Uzupełnij wymagane pola: masa, rozpuszczalność'],
      isCollapsed: false
    };
  };

  const [products, setProducts] = useState<CrystallizationProduct[]>([createNewProduct(1)]);

  // 🆕 Automatyczna walidacja przy każdej zmianie
  useEffect(() => {
    setProducts(prev => prev.map(p => {
      if (p.state === 'calculated') return p; // Nie waliduj policzonych
      const { state, errors } = validateProduct(p);
      return { ...p, state, validationErrors: errors };
    }));
  }, []);

  // Dodaj nowy produkt
  const addProduct = () => {
    const newProduct = createNewProduct(products.length + 1);
    setProducts([...products, newProduct]);
  };

  // Usuń produkt
  const removeProduct = (id: string) => {
    if (products.length > 1) {
      setProducts(products.filter(p => p.id !== id));
    }
  };

  // Duplikuj produkt
  const duplicateProduct = (id: string) => {
    const product = products.find(p => p.id === id);
    if (product) {
      const newProduct = {
        ...product,
        id: `prod-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        name: `${product.name} (kopia)`,
        state: 'draft' as ProductState,  // 🆕 Reset stanu
        result: undefined,
      };
      // Waliduj nowy produkt
      const { state, errors } = validateProduct(newProduct);
      newProduct.state = state;
      newProduct.validationErrors = errors;
      setProducts([...products, newProduct]);
    }
  };

  // 🆕 Aktualizuj produkt z automatyczną walidacją
  const updateProduct = (id: string, field: keyof CrystallizationProduct, value: any) => {
    setProducts(products.map(p => {
      if (p.id !== id) return p;
      
      const updated = { ...p, [field]: value, result: undefined };
      const { state, errors } = validateProduct(updated);
      return { ...updated, state, validationErrors: errors };
    }));
  };

  // Toggle collapse
  const toggleCollapse = (id: string) => {
    setProducts(products.map(p =>
      p.id === id ? { ...p, isCollapsed: !p.isCollapsed } : p
    ));
  };

  // Wybierz rozpuszczalnik i ustaw temperaturę
  const selectSolvent = (id: string, solventName: string) => {
    const solvent = SOLVENTS.find(s => s.name === solventName);
    if (solvent) {
      setProducts(products.map(p => {
        if (p.id !== id) return p;
        
        const updated = { ...p, solvent: solventName, tempHot: solvent.bp, result: undefined };
        const { state, errors } = validateProduct(updated);
        return { ...updated, state, validationErrors: errors };
      }));
    }
  };

  // 🆕 Oblicz dla jednego produktu - UŻYWA SILNIKA
  const calculateProduct = (id: string) => {
    const product = products.find(p => p.id === id);
    if (!product) return;

    // Konwertuj do formatu silnika
    const input = toEngineInput(product);
    
    // 🧮 WYWOŁAJ SILNIK - czysta matematyka!
    const calcResult = CrystallizationCalculator.calculate(input);
    
    if (!calcResult.success || !calcResult.result) {
      // Błąd - zapisz do stanu
      setProducts(products.map(p =>
        p.id === id ? { 
          ...p, 
          state: 'error' as ProductState,
          validationErrors: [calcResult.error || 'Błąd obliczeń']
        } : p
      ));
      return;
    }

    // Sukces - konwertuj wyniki silnika do formatu UI
    const engineResult = calcResult.result;
    const { method } = product;
    
    // 🆕 Dane z SILNIKA (nie liczymy sami!)
    const theoreticalYield = engineResult.expected_yield_g;
    const yieldPercent = engineResult.yield_percent;
    const massInMotherLiquor = engineResult.loss_in_mother_liquor_g;
    const optimalVolume = engineResult.solvent_volume_ml;
    
    // Szybkość chłodzenia i wskazówki (to jest UI, nie obliczenia)
    let coolingRate = '';
    let crystalSize = '';
    const tips: string[] = [];
    
    if (method === 'cooling') {
      if (yieldPercent > 80) {
        coolingRate = '0.5-1°C/min';
        crystalSize = 'Duże, dobrze wykształcone';
        tips.push('Doskonałe warunki dla powolnej krystalizacji');
      } else if (yieldPercent > 50) {
        coolingRate = '1-2°C/min';
        crystalSize = 'Średnie';
        tips.push('Rozważ użycie mniejszej ilości rozpuszczalnika');
      } else {
        coolingRate = '2-5°C/min';
        crystalSize = 'Małe';
        tips.push('⚠️ Niska wydajność - sprawdź rozpuszczalność');
        tips.push('Rozważ zmianę rozpuszczalnika');
      }
    } else if (method === 'evaporation') {
      coolingRate = 'N/A';
      crystalSize = 'Zależy od szybkości';
      tips.push('Odparowuj powoli dla większych kryształów');
    } else if (method === 'antisolvent') {
      coolingRate = 'Dodawaj kroplami';
      crystalSize = 'Małe do średnich';
      tips.push('Mieszaj intensywnie podczas dodawania');
    } else {
      coolingRate = 'Z zarodkami';
      crystalSize = 'Kontrolowane';
      tips.push('Dodaj czyste kryształy jako zarodki');
    }

    // Zbuduj wynik dla UI
    const result: CalculationResult = {
      theoreticalYield,
      yieldPercent,
      lossInMotherLiquor: massInMotherLiquor,
      solventVolume: optimalVolume,    // 🆕 Obliczona objętość z silnika
      coolingRate,
      crystalSize,
      optimalVolume,
      tips
    };

    // 🆕 Zapisz z nowym stanem 'calculated'
    setProducts(products.map(p =>
      p.id === id ? { 
        ...p, 
        result, 
        solventVolume: optimalVolume,  // 🆕 Uzupełnij obliczoną objętość
        state: 'calculated' as ProductState,
        validationErrors: []
      } : p
    ));
  };

  // Oblicz wszystkie
  const calculateAll = () => {
    products.forEach(p => calculateProduct(p.id));
  };

  // Przygotuj raport do akceptacji
  const prepareForApproval = () => {
    const workItems = products
      .filter(p => p.state === 'calculated' && p.result)
      .map(p => ({
        id: p.id,
        type: 'calculation' as const,
        tool: 'Kalkulator Krystalizacji',
        description: `Obliczono krystalizację: ${p.compoundName || p.name}`,
        details: `
Substancja: ${p.compoundName || 'Nieznana'}
Masa: ${p.initialMass}g w ${p.solventVolume}mL ${p.solvent}
Metoda: ${p.method}

WYNIKI:
- Wydajność teoretyczna: ${p.result!.theoreticalYield}g (${p.result!.yieldPercent}%)
- Straty: ${p.result!.lossInMotherLiquor}g
- Szybkość chłodzenia: ${p.result!.coolingRate}
- Rozmiar kryształów: ${p.result!.crystalSize}
        `.trim(),
        data: {
          params: {
            compound: p.compoundName,
            mass: p.initialMass,
            solvent: p.solvent,
            volume: p.solventVolume
          },
          result: p.result
        },
        timestamp: new Date(),
        status: 'pending' as const
      }));

    if (notes.trim()) {
      workItems.push({
        id: 'notes-' + Date.now(),
        type: 'creation' as const,
        tool: 'Kalkulator Krystalizacji',
        description: 'Notatki',
        details: notes,
        data: { notes },
        timestamp: new Date(),
        status: 'pending' as const
      });
    }

    onRequestApproval?.(workItems);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
      <div className="bg-gradient-to-br from-slate-900 to-slate-800 border border-cyan-500/30 rounded-2xl w-[95vw] max-w-6xl max-h-[95vh] overflow-hidden shadow-2xl">
        
        {/* Header */}
        <div className="p-4 border-b border-slate-700 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-cyan-500/20 rounded-xl flex items-center justify-center">
              <i className="fa-solid fa-snowflake text-cyan-400 text-xl"></i>
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Laboratorium Krystalizacji</h2>
              <p className="text-xs text-slate-400">
                {products.length} produkt{products.length > 1 ? 'ów' : ''} • 
                {products.filter(p => p.state === 'calculated').length} obliczon{products.filter(p => p.state === 'calculated').length > 1 ? 'ych' : 'y'}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            {/* Przycisk dodania produktu */}
            <button
              onClick={addProduct}
              className="px-3 py-2 bg-green-600/20 hover:bg-green-600/30 text-green-400 rounded-lg flex items-center gap-2 text-sm font-bold"
            >
              <i className="fa-solid fa-plus"></i> Dodaj produkt
            </button>
            
            {/* Oblicz wszystkie */}
            <button
              onClick={calculateAll}
              className="px-3 py-2 bg-cyan-600/20 hover:bg-cyan-600/30 text-cyan-400 rounded-lg flex items-center gap-2 text-sm font-bold"
            >
              <i className="fa-solid fa-calculator"></i> Oblicz wszystkie
            </button>
            
            {/* Zamelduj */}
            {products.some(p => p.state === 'calculated') && (
              <button
                onClick={prepareForApproval}
                className="px-3 py-2 bg-amber-600/20 hover:bg-amber-600/30 text-amber-400 rounded-lg flex items-center gap-2 text-sm font-bold"
              >
                <i className="fa-solid fa-clipboard-check"></i> Zamelduj
              </button>
            )}
            
            <button
              onClick={onClose}
              title="Zamknij"
              className="w-10 h-10 rounded-lg bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-400 hover:text-white"
            >
              <i className="fa-solid fa-times"></i>
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-slate-700">
          {[
            { id: 'calculator', icon: 'fa-calculator', label: 'Kalkulator' },
            { id: 'compare', icon: 'fa-chart-bar', label: 'Porównanie' },
            { id: 'guide', icon: 'fa-book', label: 'Przewodnik' },
            { id: 'ai', icon: 'fa-robot', label: 'AI' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex-1 py-3 text-sm font-bold flex items-center justify-center gap-2 ${
                activeTab === tab.id 
                  ? 'text-cyan-400 border-b-2 border-cyan-400 bg-cyan-500/10' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <i className={`fa-solid ${tab.icon}`}></i> {tab.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="overflow-y-auto max-h-[calc(95vh-180px)] p-4">
          
          {/* TAB: KALKULATOR */}
          {activeTab === 'calculator' && (
            <div className="space-y-4">
              {products.map((product, index) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  index={index}
                  onUpdate={(field, value) => updateProduct(product.id, field, value)}
                  onSelectSolvent={(name) => selectSolvent(product.id, name)}
                  onCalculate={() => calculateProduct(product.id)}
                  onRemove={() => removeProduct(product.id)}
                  onDuplicate={() => duplicateProduct(product.id)}
                  onToggleCollapse={() => toggleCollapse(product.id)}
                  canRemove={products.length > 1}
                />
              ))}
              
              {/* Notatki */}
              <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-4">
                <h3 className="text-sm font-bold text-slate-400 mb-2 flex items-center gap-2">
                  <i className="fa-solid fa-sticky-note"></i> Notatki
                </h3>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Dodaj notatki, uwagi, obserwacje..."
                  className="w-full h-24 bg-slate-900 border border-slate-700 rounded-lg p-3 text-white text-sm resize-none"
                  data-agent-id="notes-field"
                />
              </div>
            </div>
          )}

          {/* TAB: PORÓWNANIE */}
          {activeTab === 'compare' && (
            <ComparisonView products={products.filter(p => p.state === 'calculated')} />
          )}

          {/* TAB: PRZEWODNIK */}
          {activeTab === 'guide' && (
            <GuideView />
          )}

          {/* TAB: AI */}
          {activeTab === 'ai' && (
            <AIView 
              aiQuestion={aiQuestion}
              setAiQuestion={setAiQuestion}
              onAskAI={onAskAI}
              products={products}
            />
          )}
        </div>
      </div>
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════
// KOMPONENT: Karta produktu
// ═══════════════════════════════════════════════════════════════

interface ProductCardProps {
  product: CrystallizationProduct;
  index: number;
  onUpdate: (field: keyof CrystallizationProduct, value: any) => void;
  onSelectSolvent: (name: string) => void;
  onCalculate: () => void;
  onRemove: () => void;
  onDuplicate: () => void;
  onToggleCollapse: () => void;
  canRemove: boolean;
}

const ProductCard: React.FC<ProductCardProps> = ({
  product,
  index,
  onUpdate,
  onSelectSolvent,
  onCalculate,
  onRemove,
  onDuplicate,
  onToggleCollapse,
  canRemove
}) => {
  const colors = ['cyan', 'blue', 'purple', 'pink', 'orange', 'green', 'yellow', 'red'];
  const color = colors[index % colors.length];

  return (
    <div 
      className={`bg-slate-800/50 border rounded-xl overflow-hidden ${
        product.state === 'calculated' ? `border-${color}-500/50` : 'border-slate-700'
      }`}
      data-agent-id={`product-card-${product.id}`}
    >
      {/* Header karty */}
      <div 
        className={`p-3 flex items-center justify-between cursor-pointer hover:bg-slate-700/30 ${
          product.state === 'calculated' ? `bg-${color}-500/10` : 'bg-slate-800/50'
        }`}
        onClick={onToggleCollapse}
      >
        <div className="flex items-center gap-3">
          <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold ${
            product.state === 'calculated' ? `bg-${color}-500/30 text-${color}-400` : 'bg-slate-700 text-slate-400'
          }`}>
            {index + 1}
          </div>
          <div>
            <input
              type="text"
              value={product.name}
              onChange={(e) => {
                e.stopPropagation();
                onUpdate('name', e.target.value);
              }}
              onClick={(e) => e.stopPropagation()}
              title="Nazwa produktu"
              placeholder="Nazwa produktu"
              className="bg-transparent border-none text-white font-bold focus:outline-none focus:ring-1 focus:ring-cyan-500 rounded px-1"
              data-agent-id={`product-name-${product.id}`}
            />
            {product.compoundName && (
              <div className="text-xs text-slate-400">{product.compoundName}</div>
            )}
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          {product.state === 'calculated' && product.result && (
            <span className={`px-2 py-1 rounded text-xs font-bold bg-${color}-500/20 text-${color}-400`}>
              {product.result.yieldPercent}% wydajność
            </span>
          )}
          
          <button
            onClick={(e) => { e.stopPropagation(); onDuplicate(); }}
            className="w-8 h-8 rounded-lg bg-slate-700/50 hover:bg-slate-600 flex items-center justify-center text-slate-400 hover:text-white"
            title="Duplikuj"
          >
            <i className="fa-solid fa-copy text-xs"></i>
          </button>
          
          {canRemove && (
            <button
              onClick={(e) => { e.stopPropagation(); onRemove(); }}
              className="w-8 h-8 rounded-lg bg-red-500/20 hover:bg-red-500/30 flex items-center justify-center text-red-400"
              title="Usuń"
            >
              <i className="fa-solid fa-trash text-xs"></i>
            </button>
          )}
          
          <i className={`fa-solid ${product.isCollapsed ? 'fa-chevron-down' : 'fa-chevron-up'} text-slate-400`}></i>
        </div>
      </div>

      {/* Zawartość (collapsible) */}
      {!product.isCollapsed && (
        <div className="p-4 space-y-4 border-t border-slate-700">
          {/* Wiersz 1: Nazwa i rozpuszczalnik */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-slate-400 block mb-1">Nazwa związku</label>
              <input
                type="text"
                value={product.compoundName}
                onChange={(e) => onUpdate('compoundName', e.target.value)}
                placeholder="np. Kwas benzoesowy"
                data-agent-id={`substance-name-${product.id}`}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white text-sm"
              />
            </div>
            <div>
              <label className="text-xs text-slate-400 block mb-1">Rozpuszczalnik</label>
              <select
                value={product.solvent}
                onChange={(e) => onSelectSolvent(e.target.value)}
                data-agent-id={`solvent-select-${product.id}`}
                title="Wybierz rozpuszczalnik"
                aria-label="Rozpuszczalnik"
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white text-sm"
              >
                {SOLVENTS.map(s => (
                  <option key={s.name} value={s.name}>{s.name} (tw. {s.bp}°C)</option>
                ))}
              </select>
            </div>
          </div>

          {/* Wiersz 2: Masa i objętość */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-slate-400 block mb-1">Masa (g)</label>
              <input
                type="number"
                step="0.1"
                value={product.initialMass}
                onChange={(e) => onUpdate('initialMass', parseFloat(e.target.value) || 0)}
                data-agent-id={`initial-mass-${product.id}`}
                title="Masa początkowa w gramach"
                placeholder="10"
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white text-sm"
              />
            </div>
            <div>
              <label className="text-xs text-slate-400 block mb-1">Objętość (mL)</label>
              <input
                type="number"
                value={product.solventVolume}
                onChange={(e) => onUpdate('solventVolume', parseFloat(e.target.value) || 0)}
                data-agent-id={`solvent-volume-${product.id}`}
                title="Objętość rozpuszczalnika w mL"
                placeholder="100"
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white text-sm"
              />
            </div>
          </div>

          {/* Wiersz 3: Rozpuszczalność */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-slate-400 block mb-1">
                Rozpuszczalność {product.tempHot}°C (g/100mL)
              </label>
              <input
                type="number"
                step="0.1"
                value={product.solubilityHot}
                onChange={(e) => onUpdate('solubilityHot', parseFloat(e.target.value) || 0)}
                data-agent-id={`solubility-hot-${product.id}`}
                title="Rozpuszczalność na gorąco g/100mL"
                placeholder="50"
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white text-sm"
              />
            </div>
            <div>
              <label className="text-xs text-slate-400 block mb-1">
                Rozpuszczalność {product.tempCold}°C (g/100mL)
              </label>
              <input
                type="number"
                step="0.1"
                value={product.solubilityCold}
                onChange={(e) => onUpdate('solubilityCold', parseFloat(e.target.value) || 0)}
                data-agent-id={`solubility-cold-${product.id}`}
                title="Rozpuszczalność na zimno g/100mL"
                placeholder="5"
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white text-sm"
              />
            </div>
          </div>

          {/* Wiersz 4: Metoda i przycisk */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-slate-400 block mb-1">Metoda</label>
              <select
                value={product.method}
                onChange={(e) => onUpdate('method', e.target.value)}
                data-agent-id={`method-select-${product.id}`}
                title="Wybierz metodę krystalizacji"
                aria-label="Metoda krystalizacji"
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white text-sm"
              >
                <option value="cooling">Chłodzenie</option>
                <option value="evaporation">Odparowanie</option>
                <option value="antisolvent">Antyrozpuszczalnik</option>
                <option value="seeding">Z zarodkowaniem</option>
              </select>
            </div>
            <div className="flex items-end">
              <button
                onClick={onCalculate}
                data-agent-id={`calculate-btn-${product.id}`}
                className={`w-full py-2.5 font-bold rounded-lg flex items-center justify-center gap-2 ${
                  product.state === 'calculated' 
                    ? 'bg-green-600/20 text-green-400 hover:bg-green-600/30'
                    : 'bg-cyan-600 text-white hover:bg-cyan-500'
                }`}
              >
                <i className={`fa-solid ${product.state === 'calculated' ? 'fa-check' : 'fa-calculator'}`}></i>
                {product.state === 'calculated' ? 'Przelicz' : 'Oblicz'}
              </button>
            </div>
          </div>

          {/* Wyniki */}
          {product.result && (
            <div 
              className={`bg-gradient-to-br from-${color}-900/30 to-slate-900/50 border border-${color}-500/30 rounded-xl p-4`}
              data-agent-id={`results-section-${product.id}`}
            >
              <h4 className={`text-sm font-bold text-${color}-400 mb-3 flex items-center gap-2`}>
                <i className="fa-solid fa-chart-bar"></i> Wyniki
              </h4>
              
              <div className="grid grid-cols-4 gap-3">
                <div className="bg-slate-900/50 rounded-lg p-3 text-center">
                  <div className={`text-xl font-bold text-${color}-400`}>{product.result.theoreticalYield}g</div>
                  <div className="text-xs text-slate-400">Wydajność</div>
                </div>
                <div className="bg-slate-900/50 rounded-lg p-3 text-center">
                  <div className={`text-xl font-bold ${
                    product.result.yieldPercent > 70 ? 'text-green-400' : 
                    product.result.yieldPercent > 50 ? 'text-yellow-400' : 'text-red-400'
                  }`}>{product.result.yieldPercent}%</div>
                  <div className="text-xs text-slate-400">Procent</div>
                </div>
                <div className="bg-slate-900/50 rounded-lg p-3 text-center">
                  <div className="text-xl font-bold text-orange-400">{product.result.lossInMotherLiquor}g</div>
                  <div className="text-xs text-slate-400">Straty</div>
                </div>
                <div className="bg-slate-900/50 rounded-lg p-3 text-center">
                  <div className="text-xl font-bold text-purple-400">{product.result.optimalVolume}mL</div>
                  <div className="text-xs text-slate-400">Opt. objętość</div>
                </div>
              </div>

              {/* Wskazówki */}
              {product.result.tips.length > 0 && (
                <div className="mt-3 space-y-1">
                  {product.result.tips.map((tip, i) => (
                    <div key={i} className="text-xs text-slate-300 flex items-start gap-2">
                      <i className={`fa-solid ${tip.startsWith('⚠️') ? 'fa-exclamation-triangle text-yellow-400' : 'fa-lightbulb text-cyan-400'} mt-0.5`}></i>
                      {tip}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════
// KOMPONENT: Widok porównania
// ═══════════════════════════════════════════════════════════════

const ComparisonView: React.FC<{ products: CrystallizationProduct[] }> = ({ products }) => {
  if (products.length === 0) {
    return (
      <div className="text-center py-12 text-slate-500">
        <i className="fa-solid fa-chart-bar text-4xl mb-4"></i>
        <p>Oblicz przynajmniej jeden produkt aby zobaczyć porównanie</p>
      </div>
    );
  }

  const maxYield = Math.max(...products.map(p => p.result?.yieldPercent || 0));

  return (
    <div className="space-y-6">
      <h3 className="text-lg font-bold text-white">Porównanie produktów</h3>
      
      {/* Wykres słupkowy */}
      <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-4">
        <h4 className="text-sm font-bold text-slate-400 mb-4">Wydajność (%)</h4>
        <div className="space-y-3">
          {products.map((p, i) => (
            <div key={p.id} className="flex items-center gap-3">
              <div className="w-32 text-sm text-white truncate">{p.name}</div>
              <div className="flex-1 h-8 bg-slate-900 rounded-lg overflow-hidden">
                <div 
                  className={`h-full bg-gradient-to-r from-cyan-600 to-blue-600 flex items-center justify-end pr-2`}
                  style={{ width: `${(p.result?.yieldPercent || 0) / maxYield * 100}%` }}
                >
                  <span className="text-xs font-bold text-white">{p.result?.yieldPercent}%</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Tabela */}
      <div className="bg-slate-800/50 border border-slate-700 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-900/50">
            <tr>
              <th className="text-left p-3 text-slate-400">Produkt</th>
              <th className="text-right p-3 text-slate-400">Masa</th>
              <th className="text-right p-3 text-slate-400">Wydajność</th>
              <th className="text-right p-3 text-slate-400">Straty</th>
              <th className="text-left p-3 text-slate-400">Rozpuszczalnik</th>
            </tr>
          </thead>
          <tbody>
            {products.map(p => (
              <tr key={p.id} className="border-t border-slate-700">
                <td className="p-3 text-white font-bold">{p.name}</td>
                <td className="p-3 text-right text-slate-300">{p.initialMass}g</td>
                <td className={`p-3 text-right font-bold ${
                  (p.result?.yieldPercent || 0) > 70 ? 'text-green-400' : 
                  (p.result?.yieldPercent || 0) > 50 ? 'text-yellow-400' : 'text-red-400'
                }`}>{p.result?.yieldPercent}%</td>
                <td className="p-3 text-right text-orange-400">{p.result?.lossInMotherLiquor}g</td>
                <td className="p-3 text-slate-300">{p.solvent}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════
// KOMPONENT: Przewodnik
// ═══════════════════════════════════════════════════════════════

const GuideView: React.FC = () => {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        {[
          {
            title: 'Krystalizacja przez chłodzenie',
            icon: 'fa-temperature-low',
            color: 'cyan',
            steps: [
              'Rozpuść substancję w gorącym rozpuszczalniku',
              'Przefiltruj na gorąco (jeśli potrzeba)',
              'Powoli chłodź roztwór',
              'Odsącz kryształy na lejku Büchnera'
            ]
          },
          {
            title: 'Krystalizacja przez odparowanie',
            icon: 'fa-wind',
            color: 'blue',
            steps: [
              'Rozpuść substancję w rozpuszczalniku',
              'Przefiltruj roztwór',
              'Pozostaw do powolnego odparowania',
              'Zbierz kryształy gdy rozpuszczalnik wyparuje'
            ]
          },
          {
            title: 'Krystalizacja z antyrozpuszczalnikiem',
            icon: 'fa-droplet',
            color: 'purple',
            steps: [
              'Rozpuść w rozpuszczalniku w którym się rozpuszcza',
              'Kroplami dodawaj rozpuszczalnik w którym się NIE rozpuszcza',
              'Mieszaj intensywnie',
              'Zbierz wytrącone kryształy'
            ]
          },
          {
            title: 'Krystalizacja z zarodkowaniem',
            icon: 'fa-gem',
            color: 'green',
            steps: [
              'Przygotuj przesycony roztwór',
              'Dodaj mały, czysty kryształ tej samej substancji',
              'Poczekaj aż kryształy wyrosną na zarodku',
              'Kontrolujesz rozmiar i jakość kryształów'
            ]
          }
        ].map(method => (
          <div key={method.title} className={`bg-slate-800/50 border border-${method.color}-500/30 rounded-xl p-4`}>
            <h4 className={`font-bold text-${method.color}-400 flex items-center gap-2 mb-3`}>
              <i className={`fa-solid ${method.icon}`}></i> {method.title}
            </h4>
            <ol className="space-y-2 text-sm text-slate-300">
              {method.steps.map((step, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className={`w-5 h-5 rounded-full bg-${method.color}-500/20 text-${method.color}-400 text-xs flex items-center justify-center flex-shrink-0`}>{i + 1}</span>
                  {step}
                </li>
              ))}
            </ol>
          </div>
        ))}
      </div>
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════
// KOMPONENT: AI View
// ═══════════════════════════════════════════════════════════════

interface AIViewProps {
  aiQuestion: string;
  setAiQuestion: (q: string) => void;
  onAskAI?: (question: string) => void;
  products: CrystallizationProduct[];
}

const AIView: React.FC<AIViewProps> = ({ aiQuestion, setAiQuestion, onAskAI, products }) => {
  const askWithContext = () => {
    if (!aiQuestion.trim() || !onAskAI) return;
    
    // Dodaj kontekst produktów
    let context = aiQuestion;
    if (products.some(p => p.state === 'calculated')) {
      context += '\n\n[Kontekst - moje produkty krystalizacji:\n';
      products.filter(p => p.state === 'calculated').forEach(p => {
        context += `- ${p.name}: ${p.initialMass}g ${p.compoundName || 'substancji'} w ${p.solventVolume}mL ${p.solvent}, wydajność: ${p.result?.yieldPercent}%\n`;
      });
      context += ']';
    }
    
    onAskAI(context);
  };

  const quickQuestions = [
    'Jak zwiększyć wydajność krystalizacji?',
    'Jaki rozpuszczalnik wybrać do rekrystalizacji?',
    'Dlaczego moje kryształy są małe?',
    'Jak usunąć zanieczyszczenia przez rekrystalizację?',
    'Kiedy używać krystalizacji z antyrozpuszczalnikiem?'
  ];

  return (
    <div className="space-y-4">
      <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-4">
        <h4 className="text-sm font-bold text-slate-400 mb-3">Zapytaj AI o krystalizację</h4>
        <div className="flex gap-2">
          <input
            type="text"
            value={aiQuestion}
            onChange={(e) => setAiQuestion(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && askWithContext()}
            placeholder="Napisz pytanie..."
            className="flex-1 bg-slate-900 border border-slate-700 rounded-lg p-3 text-white"
          />
          <button
            onClick={askWithContext}
            disabled={!aiQuestion.trim()}
            title="Wyślij pytanie do AI"
            aria-label="Wyślij pytanie"
            className="px-6 py-3 bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-700 disabled:text-slate-500 text-white font-bold rounded-lg"
          >
            <i className="fa-solid fa-paper-plane"></i>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        {quickQuestions.map(q => (
          <button
            key={q}
            onClick={() => { setAiQuestion(q); if (onAskAI) onAskAI(q); }}
            className="text-left p-3 bg-slate-800/50 hover:bg-slate-700/50 border border-slate-700 rounded-lg text-sm text-slate-300 hover:text-white"
          >
            <i className="fa-solid fa-lightbulb text-cyan-400 mr-2"></i>
            {q}
          </button>
        ))}
      </div>
    </div>
  );
};

export default CrystallizationPanel;
