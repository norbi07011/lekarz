/**
 * DatabaseContributePanel - Panel do dodawania brakujących związków
 * 
 * Funkcje:
 * - Wyświetla listę brakujących związków (czerwone)
 * - Formularz do dodawania nowych związków
 * - Podgląd dodanych przez użytkownika
 */

import React, { useState, useEffect } from 'react';

interface MissingCompound {
  id: string;
  query: string;
  timestamp: string;
  resolved: boolean;
}

interface UserCompound {
  id: string;
  name: string;
  formula: string;
  smiles: string;
  molecularWeight: number;
  cas: string;
  category: string;
  description: string;
  added_at: string;
}

interface CompoundFormData {
  name: string;
  formula: string;
  smiles: string;
  molecularWeight: string;
  cas: string;
  pubchem_id: string;
  drugbank_id: string;
  atc_code: string;
  description: string;
  mechanism: string;
  indication: string;
  pharmacology: string;
  similar_compounds: string;
  category: string;
}

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onCompoundAdded?: () => void;
}

const BIOLAB_API = 'http://localhost:5005';

// Kategorie związków
const CATEGORIES = [
  'analgetyki',
  'antybiotyki',
  'benzodiazepiny',
  'kannabionoidy',
  'katecholaminy',
  'leki przeciwdepresyjne',
  'leki przeciwhistaminowe',
  'leki sercowo-naczyniowe',
  'NSAID',
  'opioidy',
  'psychedeliki',
  'stymulanty',
  'sympatykomimetyki',
  'witaminy',
  'inne'
];

export const DatabaseContributePanel: React.FC<Props> = ({ isOpen, onClose, onCompoundAdded }) => {
  const [activeTab, setActiveTab] = useState<'missing' | 'add' | 'user'>('missing');
  const [missingCompounds, setMissingCompounds] = useState<MissingCompound[]>([]);
  const [userCompounds, setUserCompounds] = useState<UserCompound[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  
  const [formData, setFormData] = useState<CompoundFormData>({
    name: '',
    formula: '',
    smiles: '',
    molecularWeight: '',
    cas: '',
    pubchem_id: '',
    drugbank_id: '',
    atc_code: '',
    description: '',
    mechanism: '',
    indication: '',
    pharmacology: '',
    similar_compounds: '',
    category: ''
  });

  // Ładuj dane przy otwarciu
  useEffect(() => {
    if (isOpen) {
      fetchMissingCompounds();
      fetchUserCompounds();
    }
  }, [isOpen]);

  const fetchMissingCompounds = async () => {
    try {
      const response = await fetch(`${BIOLAB_API}/api/compounds/missing`);
      if (response.ok) {
        const data = await response.json();
        setMissingCompounds(data.missing || []);
      }
    } catch (error) {
      console.error('Błąd pobierania brakujących:', error);
    }
  };

  const fetchUserCompounds = async () => {
    try {
      const response = await fetch(`${BIOLAB_API}/api/compounds/user`);
      if (response.ok) {
        const data = await response.json();
        setUserCompounds(data.compounds || []);
      }
    } catch (error) {
      console.error('Błąd pobierania dodanych:', error);
    }
  };

  // Wypełnij formularz danymi z brakującego związku
  const fillFromMissing = (compound: MissingCompound) => {
    setFormData(prev => ({
      ...prev,
      name: compound.query
    }));
    setActiveTab('add');
  };

  // Zapisz nowy związek
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name.trim()) {
      setMessage({ type: 'error', text: 'Nazwa związku jest wymagana!' });
      return;
    }

    setIsSaving(true);
    setMessage(null);

    try {
      const payload = {
        ...formData,
        molecularWeight: formData.molecularWeight ? parseFloat(formData.molecularWeight) : null
      };

      const response = await fetch(`${BIOLAB_API}/api/compounds/add`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setMessage({ type: 'success', text: `✅ Związek "${data.name}" dodany do bazy!` });
        
        // Wyczyść formularz
        setFormData({
          name: '', formula: '', smiles: '', molecularWeight: '', cas: '',
          pubchem_id: '', drugbank_id: '', atc_code: '', description: '',
          mechanism: '', indication: '', pharmacology: '', similar_compounds: '', category: ''
        });
        
        // Odśwież listy
        fetchMissingCompounds();
        fetchUserCompounds();
        
        if (onCompoundAdded) onCompoundAdded();
      } else {
        setMessage({ type: 'error', text: data.error || 'Błąd dodawania związku' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Błąd połączenia z serwerem BioLab' });
    } finally {
      setIsSaving(false);
    }
  };

  // Aktualizacja pola formularza
  const updateField = (field: keyof CompoundFormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-700">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-red-500 to-orange-500 rounded-lg flex items-center justify-center">
              <i className="fa-solid fa-database text-white"></i>
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Baza Wiedzy - Wkład Użytkownika</h2>
              <p className="text-xs text-slate-400">Dodawaj brakujące związki chemiczne</p>
            </div>
          </div>
          <button
            onClick={onClose}
            title="Zamknij panel"
            aria-label="Zamknij panel"
            className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-400 hover:text-white transition-all"
          >
            <i className="fa-solid fa-times"></i>
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-slate-700">
          <button
            onClick={() => setActiveTab('missing')}
            className={`flex-1 py-3 text-sm font-bold flex items-center justify-center gap-2 transition-all ${
              activeTab === 'missing' 
                ? 'bg-red-900/30 text-red-400 border-b-2 border-red-400' 
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <i className="fa-solid fa-circle-exclamation"></i>
            Brakujące
            {missingCompounds.length > 0 && (
              <span className="px-2 py-0.5 bg-red-500 text-white text-xs rounded-full">
                {missingCompounds.length}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab('add')}
            className={`flex-1 py-3 text-sm font-bold flex items-center justify-center gap-2 transition-all ${
              activeTab === 'add' 
                ? 'bg-green-900/30 text-green-400 border-b-2 border-green-400' 
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <i className="fa-solid fa-plus-circle"></i>
            Dodaj Związek
          </button>
          <button
            onClick={() => setActiveTab('user')}
            className={`flex-1 py-3 text-sm font-bold flex items-center justify-center gap-2 transition-all ${
              activeTab === 'user' 
                ? 'bg-blue-900/30 text-blue-400 border-b-2 border-blue-400' 
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <i className="fa-solid fa-user-check"></i>
            Twoje Wpisy
            {userCompounds.length > 0 && (
              <span className="px-2 py-0.5 bg-blue-500 text-white text-xs rounded-full">
                {userCompounds.length}
              </span>
            )}
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4">
          {/* ===== TAB: BRAKUJĄCE ===== */}
          {activeTab === 'missing' && (
            <div className="space-y-4">
              {missingCompounds.length === 0 ? (
                <div className="text-center py-12">
                  <i className="fa-solid fa-check-circle text-5xl text-green-500 mb-4"></i>
                  <p className="text-slate-400">Wszystkie zapytania mają odpowiedź w bazie!</p>
                  <p className="text-xs text-slate-500 mt-2">Gdy AI nie znajdzie związku, pojawi się tutaj.</p>
                </div>
              ) : (
                <>
                  <div className="bg-red-900/20 border border-red-700/50 rounded-lg p-3">
                    <div className="flex items-start gap-2 text-red-300 text-sm">
                      <i className="fa-solid fa-triangle-exclamation mt-0.5"></i>
                      <div>
                        <span className="font-bold">Brakujące związki</span>
                        <p className="text-xs text-red-400/80 mt-1">
                          Te związki nie zostały znalezione w bazie. Kliknij, aby dodać informacje.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="grid gap-2">
                    {missingCompounds.map(compound => (
                      <div
                        key={compound.id}
                        onClick={() => fillFromMissing(compound)}
                        className="bg-slate-800/50 border border-red-500/30 rounded-lg p-3 hover:border-red-400 cursor-pointer transition-all group"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-red-500/20 rounded-lg flex items-center justify-center">
                              <i className="fa-solid fa-flask text-red-400"></i>
                            </div>
                            <div>
                              <div className="font-bold text-white">{compound.query}</div>
                              <div className="text-xs text-slate-500">
                                {new Date(compound.timestamp).toLocaleDateString('pl-PL')}
                              </div>
                            </div>
                          </div>
                          <button className="px-3 py-1.5 bg-red-500 hover:bg-red-400 text-white text-xs font-bold rounded-lg opacity-0 group-hover:opacity-100 transition-all">
                            <i className="fa-solid fa-plus mr-1"></i> Uzupełnij
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}

          {/* ===== TAB: DODAJ ZWIĄZEK ===== */}
          {activeTab === 'add' && (
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Komunikat */}
              {message && (
                <div className={`p-3 rounded-lg border ${
                  message.type === 'success' 
                    ? 'bg-green-900/30 border-green-700/50 text-green-300' 
                    : 'bg-red-900/30 border-red-700/50 text-red-300'
                }`}>
                  {message.text}
                </div>
              )}

              {/* Podstawowe informacje */}
              <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-4 space-y-4">
                <h3 className="text-sm font-bold text-amber-400 flex items-center gap-2">
                  <i className="fa-solid fa-info-circle"></i>
                  Podstawowe Informacje
                </h3>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">
                      Nazwa związku <span className="text-red-400">*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => updateField('name', e.target.value)}
                      placeholder="np. Efedryna"
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white text-sm outline-none focus:border-amber-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">Wzór sumaryczny</label>
                    <input
                      type="text"
                      value={formData.formula}
                      onChange={(e) => updateField('formula', e.target.value)}
                      placeholder="np. C10H15NO"
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white text-sm outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">SMILES</label>
                    <input
                      type="text"
                      value={formData.smiles}
                      onChange={(e) => updateField('smiles', e.target.value)}
                      placeholder="np. CC(NC)C(O)c1ccccc1"
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white text-sm font-mono outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">Masa molowa (g/mol)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={formData.molecularWeight}
                      onChange={(e) => updateField('molecularWeight', e.target.value)}
                      placeholder="np. 165.23"
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white text-sm outline-none focus:border-blue-500"
                    />
                  </div>
                </div>
              </div>

              {/* Identyfikatory */}
              <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-4 space-y-4">
                <h3 className="text-sm font-bold text-blue-400 flex items-center gap-2">
                  <i className="fa-solid fa-fingerprint"></i>
                  Identyfikatory
                </h3>
                
                <div className="grid grid-cols-4 gap-4">
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">Numer CAS</label>
                    <input
                      type="text"
                      value={formData.cas}
                      onChange={(e) => updateField('cas', e.target.value)}
                      placeholder="299-42-3"
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white text-sm outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">PubChem ID</label>
                    <input
                      type="text"
                      value={formData.pubchem_id}
                      onChange={(e) => updateField('pubchem_id', e.target.value)}
                      placeholder="9294"
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white text-sm outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">DrugBank ID</label>
                    <input
                      type="text"
                      value={formData.drugbank_id}
                      onChange={(e) => updateField('drugbank_id', e.target.value)}
                      placeholder="DB01364"
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white text-sm outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">Kod ATC</label>
                    <input
                      type="text"
                      value={formData.atc_code}
                      onChange={(e) => updateField('atc_code', e.target.value)}
                      placeholder="R01AA03"
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white text-sm outline-none focus:border-blue-500"
                    />
                  </div>
                </div>
              </div>

              {/* Opis i właściwości */}
              <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-4 space-y-4">
                <h3 className="text-sm font-bold text-green-400 flex items-center gap-2">
                  <i className="fa-solid fa-microscope"></i>
                  Opis i Właściwości
                </h3>
                
                <div>
                  <label className="text-xs text-slate-400 block mb-1">Kategoria</label>
                  <select
                    value={formData.category}
                    onChange={(e) => updateField('category', e.target.value)}
                    title="Wybierz kategorię związku"
                    aria-label="Kategoria"
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white text-sm outline-none focus:border-green-500"
                  >
                    <option value="">-- Wybierz kategorię --</option>
                    {CATEGORIES.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs text-slate-400 block mb-1">Opis / Wygląd</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => updateField('description', e.target.value)}
                    placeholder="np. biały lub prawie biały, krystaliczny proszek lub bezbarwne kryształy"
                    rows={2}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white text-sm outline-none focus:border-green-500 resize-none"
                  />
                </div>

                <div>
                  <label className="text-xs text-slate-400 block mb-1">Mechanizm działania</label>
                  <textarea
                    value={formData.mechanism}
                    onChange={(e) => updateField('mechanism', e.target.value)}
                    placeholder="np. sympatykomimetyk, agonista receptorów α i β adrenergicznych"
                    rows={2}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white text-sm outline-none focus:border-green-500 resize-none"
                  />
                </div>

                <div>
                  <label className="text-xs text-slate-400 block mb-1">Wskazania / Zastosowanie</label>
                  <textarea
                    value={formData.indication}
                    onChange={(e) => updateField('indication', e.target.value)}
                    placeholder="np. leki na kaszel, odchudzające, środki pobudzające"
                    rows={2}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white text-sm outline-none focus:border-green-500 resize-none"
                  />
                </div>

                <div>
                  <label className="text-xs text-slate-400 block mb-1">Podobne związki</label>
                  <input
                    type="text"
                    value={formData.similar_compounds}
                    onChange={(e) => updateField('similar_compounds', e.target.value)}
                    placeholder="np. pseudoefedryna, amfetamina, metamfetamina, adrenalina"
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white text-sm outline-none focus:border-green-500"
                  />
                </div>
              </div>

              {/* Przycisk submit */}
              <button
                type="submit"
                disabled={isSaving || !formData.name.trim()}
                className="w-full py-3 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSaving ? (
                  <>
                    <i className="fa-solid fa-spinner fa-spin"></i>
                    Zapisywanie...
                  </>
                ) : (
                  <>
                    <i className="fa-solid fa-save"></i>
                    Zapisz do Bazy Danych
                  </>
                )}
              </button>
            </form>
          )}

          {/* ===== TAB: TWOJE WPISY ===== */}
          {activeTab === 'user' && (
            <div className="space-y-4">
              {userCompounds.length === 0 ? (
                <div className="text-center py-12">
                  <i className="fa-solid fa-inbox text-5xl text-slate-600 mb-4"></i>
                  <p className="text-slate-400">Nie dodałeś jeszcze żadnych związków</p>
                  <button
                    onClick={() => setActiveTab('add')}
                    className="mt-4 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-bold rounded-lg"
                  >
                    <i className="fa-solid fa-plus mr-2"></i>
                    Dodaj pierwszy związek
                  </button>
                </div>
              ) : (
                <div className="grid gap-3">
                  {userCompounds.map(compound => (
                    <div
                      key={compound.id}
                      className="bg-slate-800/50 border border-blue-500/30 rounded-lg p-4"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-3">
                          <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center shrink-0">
                            <i className="fa-solid fa-flask text-blue-400"></i>
                          </div>
                          <div>
                            <div className="font-bold text-white">{compound.name}</div>
                            {compound.formula && (
                              <div className="text-sm text-blue-300">{compound.formula}</div>
                            )}
                            {compound.molecularWeight && (
                              <div className="text-xs text-slate-400">
                                MW: {compound.molecularWeight.toFixed(2)} g/mol
                              </div>
                            )}
                            {compound.description && (
                              <div className="text-xs text-slate-500 mt-1 line-clamp-2">
                                {compound.description}
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="text-right">
                          {compound.category && (
                            <span className="px-2 py-0.5 bg-slate-700 text-slate-300 text-xs rounded">
                              {compound.category}
                            </span>
                          )}
                          {compound.cas && (
                            <div className="text-xs text-slate-500 mt-1">
                              CAS: {compound.cas}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DatabaseContributePanel;
