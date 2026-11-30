import React, { useState, useEffect } from 'react';
import { rdkitService, RDKitAnalysis } from '../services/rdkitService';
import { pubchemService, PubChemCompound } from '../services/pubchemService';
import { MOLECULE_SMILES } from '../services/chemistryService';
import { 
  loadAllDatabases, 
  searchExternalCompounds, 
  getTotalCount,
  isDatabaseLoaded,
  ExternalCompound 
} from '../services/externalDatabaseService';

interface MoleculeVisualizerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const MoleculeVisualizer: React.FC<MoleculeVisualizerProps> = ({ isOpen, onClose }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [smiles, setSmiles] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [rdkitAvailable, setRdkitAvailable] = useState(false);
  const [activeTab, setActiveTab] = useState<'database' | 'search' | 'smiles' | 'library'>('database');
  
  // Wyniki
  const [moleculeImage, setMoleculeImage] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<RDKitAnalysis | null>(null);
  const [pubchemData, setPubchemData] = useState<PubChemCompound | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  // Baza danych
  const [dbLoaded, setDbLoaded] = useState(false);
  const [dbCount, setDbCount] = useState(0);
  const [dbSearchResults, setDbSearchResults] = useState<ExternalCompound[]>([]);
  const [dbSearchQuery, setDbSearchQuery] = useState('');
  const [selectedCompound, setSelectedCompound] = useState<ExternalCompound | null>(null);

  // Ładuj bazę danych przy otwarciu
  useEffect(() => {
    if (isOpen) {
      rdkitService.checkHealth().then(setRdkitAvailable);
      
      // Ładuj bazę danych
      if (!isDatabaseLoaded()) {
        loadAllDatabases().then(() => {
          setDbLoaded(true);
          setDbCount(getTotalCount());
        });
      } else {
        setDbLoaded(true);
        setDbCount(getTotalCount());
      }
    }
  }, [isOpen]);

  // Wyszukiwanie w bazie danych
  const handleDbSearch = () => {
    if (!dbSearchQuery.trim() || dbSearchQuery.length < 2) {
      setDbSearchResults([]);
      return;
    }
    
    const results = searchExternalCompounds(dbSearchQuery, { limit: 50 });
    setDbSearchResults(results);
  };

  // Debounced search
  useEffect(() => {
    if (activeTab === 'database' && dbSearchQuery.length >= 2) {
      const timer = setTimeout(handleDbSearch, 300);
      return () => clearTimeout(timer);
    }
  }, [dbSearchQuery, activeTab]);

  // Wybierz związek z bazy danych
  const handleSelectFromDb = async (compound: ExternalCompound) => {
    setSelectedCompound(compound);
    setSearchTerm(compound.name);
    setSmiles(compound.smiles);
    setIsLoading(true);
    setError(null);
    setPubchemData(null);

    try {
      if (rdkitAvailable && compound.smiles) {
        const anal = await rdkitService.analyze(compound.smiles);
        if (anal) {
          setAnalysis(anal);
          setMoleculeImage(anal.image || null);
        }
      } else if (compound.smiles) {
        // Użyj PubChem do wygenerowania obrazu
        setMoleculeImage(pubchemService.getStructureImageUrl(compound.name, 400));
      }
      
      // Uzupełnij analizę danymi z bazy
      if (!analysis && compound) {
        setAnalysis({
          smiles: compound.smiles,
          formula: compound.formula,
          molecularWeight: compound.molecularWeight || 0,
          logP: compound.logP,
          tpsa: compound.tpsa,
          hbdCount: compound.hbd || 0,
          hbaCount: compound.hba || 0,
          atoms: 0,
          bonds: 0,
          rings: 0,
          aromaticRings: 0,
          lipinski: {
            violations: 0,
            drugLike: compound.maxPhase === 4
          }
        } as RDKitAnalysis);
      }
    } catch (e) {
      setError('Błąd wizualizacji');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = async () => {
    if (!searchTerm.trim()) return;
    
    setIsLoading(true);
    setError(null);
    setMoleculeImage(null);
    setAnalysis(null);
    setPubchemData(null);

    try {
      // Szukaj w PubChem
      const pubchem = await pubchemService.searchByName(searchTerm);
      if (pubchem) {
        setPubchemData(pubchem);
        
        // Jeśli RDKit dostępny, wygeneruj obraz i analizę
        if (rdkitAvailable && pubchem.CanonicalSMILES) {
          const img = await rdkitService.generateImage(pubchem.CanonicalSMILES);
          if (img) setMoleculeImage(img);
          
          const anal = await rdkitService.analyze(pubchem.CanonicalSMILES);
          if (anal) setAnalysis(anal);
        } else {
          // Użyj obrazu z PubChem
          setMoleculeImage(pubchemService.getStructureImageUrl(searchTerm, 400));
        }
      } else {
        setError(`Nie znaleziono "${searchTerm}" w PubChem`);
      }
    } catch (e) {
      setError('Błąd podczas wyszukiwania');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSmilesAnalysis = async () => {
    if (!smiles.trim()) return;
    
    setIsLoading(true);
    setError(null);
    setPubchemData(null);

    try {
      if (rdkitAvailable) {
        const anal = await rdkitService.analyze(smiles);
        if (anal) {
          setAnalysis(anal);
          setMoleculeImage(anal.image || null);
        } else {
          setError('Nieprawidłowy SMILES');
        }
      } else {
        // Szukaj w PubChem po SMILES
        const pubchem = await pubchemService.searchBySmiles(smiles);
        if (pubchem) {
          setPubchemData(pubchem);
          setMoleculeImage(pubchemService.getStructureImageByCID(pubchem.CID, 400));
        } else {
          setError('Serwer RDKit niedostępny. Uruchom: python rdkit_server.py');
        }
      }
    } catch (e) {
      setError('Błąd podczas analizy');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLibrarySelect = async (name: string, smi: string) => {
    setSearchTerm(name);
    setSmiles(smi);
    setIsLoading(true);
    setError(null);

    try {
      if (rdkitAvailable) {
        const anal = await rdkitService.analyze(smi);
        if (anal) {
          setAnalysis(anal);
          setMoleculeImage(anal.image || null);
        }
      } else {
        // Użyj PubChem
        setMoleculeImage(pubchemService.getStructureImageUrl(name, 400));
        const pubchem = await pubchemService.searchByName(name);
        if (pubchem) setPubchemData(pubchem);
      }
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-5xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-200 bg-slate-50">
          <div className="flex items-center gap-3">
            <i className="fa-solid fa-atom text-blue-500 text-xl"></i>
            <h2 className="text-lg font-bold text-slate-800">Wizualizacja Molekuł</h2>
            <span className={`text-xs px-2 py-1 rounded-full ${rdkitAvailable ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
              {rdkitAvailable ? '✓ RDKit Server' : '○ PubChem Only'}
            </span>
            {dbLoaded && (
              <span className="text-xs px-2 py-1 rounded-full bg-blue-100 text-blue-700">
                📊 {dbCount.toLocaleString()} związków
              </span>
            )}
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 text-xl" title="Zamknij" aria-label="Zamknij">
            <i className="fa-solid fa-xmark"></i>
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-slate-200">
          {[
            { id: 'database', label: `Baza danych (${dbCount.toLocaleString()})`, icon: 'fa-database' },
            { id: 'library', label: 'Popularne', icon: 'fa-star' },
            { id: 'search', label: 'PubChem', icon: 'fa-search' },
            { id: 'smiles', label: 'SMILES', icon: 'fa-code' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex-1 px-4 py-3 text-sm font-medium flex items-center justify-center gap-2 transition-colors
                ${activeTab === tab.id 
                  ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50' 
                  : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'}`}
              title={tab.label}
            >
              <i className={`fa-solid ${tab.icon}`}></i>
              <span className="hidden sm:inline">{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto p-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Left - Input */}
            <div className="space-y-4">
              
              {/* BAZA DANYCH - Nowa zakładka */}
              {activeTab === 'database' && (
                <div className="space-y-3">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={dbSearchQuery}
                      onChange={(e) => setDbSearchQuery(e.target.value)}
                      placeholder="Szukaj w bazie 115,000+ związków..."
                      className="flex-1 px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-500"
                    />
                    <button
                      onClick={handleDbSearch}
                      disabled={!dbLoaded}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                      title="Szukaj"
                    >
                      <i className="fa-solid fa-search"></i>
                    </button>
                  </div>
                  
                  {!dbLoaded && (
                    <div className="text-center py-4 text-slate-500">
                      <i className="fa-solid fa-spinner fa-spin mr-2"></i>
                      Ładowanie bazy danych...
                    </div>
                  )}

                  {/* Wyniki wyszukiwania */}
                  {dbSearchResults.length > 0 && (
                    <div className="max-h-[400px] overflow-y-auto space-y-2 border border-slate-200 rounded-lg p-2">
                      <div className="text-xs text-slate-500 mb-2">
                        Znaleziono: {dbSearchResults.length} związków
                      </div>
                      {dbSearchResults.map((compound) => (
                        <button
                          key={compound.id}
                          onClick={() => handleSelectFromDb(compound)}
                          className={`w-full p-3 text-left border rounded-lg transition-all ${
                            selectedCompound?.id === compound.id 
                              ? 'border-blue-500 bg-blue-50' 
                              : 'border-slate-200 hover:border-blue-300 hover:bg-blue-50'
                          }`}
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex-1 min-w-0">
                              <div className="font-medium text-slate-800 truncate flex items-center gap-2">
                                {compound.name}
                                {compound.maxPhase === 4 && (
                                  <span className="text-[10px] px-1.5 py-0.5 bg-green-100 text-green-700 rounded">
                                    LEK
                                  </span>
                                )}
                              </div>
                              <div className="text-xs text-slate-500 flex gap-2 mt-1">
                                <span className="font-mono">{compound.formula}</span>
                                {compound.molecularWeight && (
                                  <span>{Number(compound.molecularWeight).toFixed(1)} g/mol</span>
                                )}
                              </div>
                              <div className="text-[10px] text-slate-400 truncate font-mono mt-1">
                                {compound.smiles?.slice(0, 40)}...
                              </div>
                            </div>
                            <div className="text-[9px] text-slate-400 uppercase ml-2">
                              {compound.source}
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}

                  {dbSearchQuery.length >= 2 && dbSearchResults.length === 0 && dbLoaded && (
                    <div className="text-center py-8 text-slate-500">
                      <i className="fa-solid fa-search text-4xl mb-2 opacity-30"></i>
                      <p>Brak wyników dla "{dbSearchQuery}"</p>
                      <p className="text-xs mt-1">Spróbuj wyszukać w PubChem</p>
                    </div>
                  )}

                  {dbSearchQuery.length < 2 && dbLoaded && (
                    <div className="text-center py-8 text-slate-400">
                      <i className="fa-solid fa-database text-4xl mb-2 opacity-30"></i>
                      <p>Wpisz min. 2 znaki aby szukać</p>
                      <p className="text-xs mt-2">
                        Baza zawiera {dbCount.toLocaleString()} związków z ChEMBL
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* Biblioteka popularne */}
              {activeTab === 'library' && (
                <div className="grid grid-cols-2 gap-2 max-h-[400px] overflow-y-auto">
                  {Object.entries(MOLECULE_SMILES).map(([name, smi]) => (
                    <button
                      key={name}
                      onClick={() => handleLibrarySelect(name, smi)}
                      className="p-3 text-left border border-slate-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-all"
                    >
                      <div className="font-medium text-slate-800 capitalize">{name.replace('_', ' ')}</div>
                      <div className="text-xs text-slate-400 truncate font-mono">{smi.slice(0, 25)}...</div>
                    </button>
                  ))}
                </div>
              )}

              {activeTab === 'search' && (
                <div className="space-y-3">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                      placeholder="Nazwa związku (np. caffeine, aspirin)..."
                      className="flex-1 px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-500"
                    />
                    <button
                      onClick={handleSearch}
                      disabled={isLoading}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                      title="Szukaj w PubChem"
                    >
                      {isLoading ? <i className="fa-solid fa-spinner fa-spin"></i> : 'Szukaj'}
                    </button>
                  </div>
                  <p className="text-xs text-slate-500">
                    Wyszukuje w bazie PubChem (100+ milionów związków)
                  </p>
                </div>
              )}

              {activeTab === 'smiles' && (
                <div className="space-y-3">
                  <textarea
                    value={smiles}
                    onChange={(e) => setSmiles(e.target.value)}
                    placeholder="Wprowadź SMILES, np.: CN1C=NC2=C1C(=O)N(C(=O)N2C)C"
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-500 font-mono text-sm h-24"
                  />
                  <button
                    onClick={handleSmilesAnalysis}
                    disabled={isLoading}
                    className="w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
                    title="Analizuj SMILES"
                  >
                    {isLoading ? <i className="fa-solid fa-spinner fa-spin"></i> : 'Analizuj SMILES'}
                  </button>
                </div>
              )}

              {/* Error */}
              {error && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                  <i className="fa-solid fa-exclamation-circle mr-2"></i>
                  {error}
                </div>
              )}

              {/* Analysis Results */}
              {(analysis || pubchemData || selectedCompound) && (
                <div className="p-4 bg-slate-50 rounded-lg space-y-3">
                  <h3 className="font-bold text-slate-800">📊 Właściwości</h3>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Wzór:</span>
                      <span className="font-mono font-medium">
                        {analysis?.formula || pubchemData?.MolecularFormula || selectedCompound?.formula}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Masa:</span>
                      <span className="font-medium">
                        {Number(analysis?.molecularWeight || pubchemData?.MolecularWeight || selectedCompound?.molecularWeight || 0).toFixed(2)} g/mol
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">LogP:</span>
                      <span className="font-medium">
                        {analysis?.logP ?? pubchemData?.XLogP ?? selectedCompound?.logP ?? 'N/A'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">TPSA:</span>
                      <span className="font-medium">
                        {analysis?.tpsa ?? pubchemData?.TPSA ?? selectedCompound?.tpsa ?? 'N/A'} Å²
                      </span>
                    </div>
                    {(analysis || selectedCompound) && (
                      <>
                        <div className="flex justify-between">
                          <span className="text-slate-500">Donory H:</span>
                          <span className="font-medium">{analysis?.hbdCount ?? selectedCompound?.hbd ?? 'N/A'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">Akceptory H:</span>
                          <span className="font-medium">{analysis?.hbaCount ?? selectedCompound?.hba ?? 'N/A'}</span>
                        </div>
                        {analysis && (
                          <>
                            <div className="flex justify-between">
                              <span className="text-slate-500">Pierścienie:</span>
                              <span className="font-medium">{analysis.rings} ({analysis.aromaticRings} arom.)</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-slate-500">Atomy:</span>
                              <span className="font-medium">{analysis.atoms}</span>
                            </div>
                          </>
                        )}
                      </>
                    )}
                    {selectedCompound?.chemblId && (
                      <div className="col-span-2 flex justify-between">
                        <span className="text-slate-500">ChEMBL ID:</span>
                        <span className="font-mono text-blue-600">{selectedCompound.chemblId}</span>
                      </div>
                    )}
                  </div>

                  {/* Lipinski / Drug-like */}
                  {(analysis?.lipinski || selectedCompound?.maxPhase === 4) && (
                    <div className={`p-3 rounded-lg ${
                      analysis?.lipinski?.drugLike || selectedCompound?.maxPhase === 4 
                        ? 'bg-green-100' 
                        : 'bg-orange-100'
                    }`}>
                      <div className="font-medium flex items-center gap-2">
                        {(analysis?.lipinski?.drugLike || selectedCompound?.maxPhase === 4) ? (
                          <>
                            <i className="fa-solid fa-check-circle text-green-600"></i> 
                            Drug-like {selectedCompound?.maxPhase === 4 ? '(Zatwierdzony lek)' : '(Lipiński OK)'}
                          </>
                        ) : (
                          <>
                            <i className="fa-solid fa-exclamation-triangle text-orange-600"></i> 
                            {analysis?.lipinski?.violations} naruszeń reguły Lipińskiego
                          </>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Right - Image */}
            <div className="flex items-center justify-center bg-slate-100 rounded-xl min-h-[300px] p-4">
              {isLoading ? (
                <div className="text-center text-slate-400">
                  <i className="fa-solid fa-spinner fa-spin text-4xl mb-2"></i>
                  <p>Generowanie wizualizacji...</p>
                </div>
              ) : moleculeImage ? (
                <img 
                  src={moleculeImage} 
                  alt="Struktura molekuły" 
                  className="max-w-full max-h-[400px] rounded-lg shadow-lg"
                />
              ) : (
                <div className="text-center text-slate-400">
                  <i className="fa-solid fa-flask text-6xl mb-4 opacity-30"></i>
                  <p>Wybierz związek z bazy danych<br/>lub wyszukaj w PubChem</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        {!rdkitAvailable && (
          <div className="p-3 bg-yellow-50 border-t border-yellow-200 text-sm text-yellow-800">
            <i className="fa-solid fa-lightbulb mr-2"></i>
            <strong>Tip:</strong> Uruchom serwer RDKit dla lepszych wizualizacji: 
            <code className="ml-2 px-2 py-1 bg-yellow-100 rounded font-mono text-xs">python rdkit_server.py</code>
          </div>
        )}
      </div>
    </div>
  );
};
