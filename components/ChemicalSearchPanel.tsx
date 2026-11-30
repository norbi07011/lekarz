/**
 * Panel wyszukiwania w bazie chemicznej
 * Integruje lokalne bazy + pobrane pliki JSON (100k+ związków)
 */

import React, { useState, useMemo, useEffect } from 'react';
import { ChemicalCompound } from '../databases/chemicalDatabase';
import { searchAllDatabases, getAllDrugs, getAllNaturalProducts, FULL_CHEMICAL_DATABASE } from '../databases/extendedDatabase';
import { 
  loadAllDatabases, 
  searchExternalCompounds, 
  getApprovedDrugs, 
  getDatabaseStats,
  getRandomCompounds,
  isDatabaseLoaded,
  ExternalCompound
} from '../services/externalDatabaseService';

interface ChemicalSearchPanelProps {
  isOpen: boolean;
  onClose: () => void;
  onSendToChat?: (message: string) => void;
}

type SearchMode = 'all' | 'drugs' | 'natural' | 'hazardous' | 'chembl';

// Typ łączący oba formaty
type AnyCompound = ChemicalCompound | ExternalCompound;

export const ChemicalSearchPanel: React.FC<ChemicalSearchPanelProps> = ({
  isOpen,
  onClose,
  onSendToChat
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchMode, setSearchMode] = useState<SearchMode>('all');
  const [selectedCompound, setSelectedCompound] = useState<AnyCompound | null>(null);
  const [isLoadingExternal, setIsLoadingExternal] = useState(false);
  const [externalStats, setExternalStats] = useState<ReturnType<typeof getDatabaseStats> | null>(null);

  // Ładuj zewnętrzne bazy przy otwarciu
  useEffect(() => {
    if (isOpen && !isDatabaseLoaded()) {
      setIsLoadingExternal(true);
      loadAllDatabases().then(() => {
        setExternalStats(getDatabaseStats());
        setIsLoadingExternal(false);
      });
    } else if (isOpen && isDatabaseLoaded()) {
      setExternalStats(getDatabaseStats());
    }
  }, [isOpen]);

  // Wyniki wyszukiwania - łączy lokalne i zewnętrzne bazy
  const searchResults = useMemo(() => {
    if (searchQuery.trim().length < 2 && searchMode === 'all') {
      // Pokaż losowe związki na start
      if (isDatabaseLoaded()) {
        return getRandomCompounds(20);
      }
      return [];
    }

    // Szukaj w zewnętrznej bazie (ChEMBL)
    if (searchMode === 'chembl' || searchMode === 'all') {
      const externalResults = searchExternalCompounds(searchQuery, { 
        limit: 100,
        onlyApprovedDrugs: searchMode === 'drugs'
      });
      
      if (searchMode === 'chembl') {
        return externalResults;
      }
      
      // Łącz z lokalnymi
      const localResults = searchAllDatabases(searchQuery);
      return [...localResults, ...externalResults].slice(0, 100);
    }

    // Tryby lokalne
    let results: ChemicalCompound[] = [];

    switch (searchMode) {
      case 'drugs':
        results = getAllDrugs();
        // Dodaj zatwierdzone leki z ChEMBL
        const approvedDrugs = getApprovedDrugs(100);
        return [...results, ...approvedDrugs].slice(0, 100);
      case 'natural':
        results = getAllNaturalProducts();
        break;
      case 'hazardous':
        results = FULL_CHEMICAL_DATABASE.filter(c => c.ghs !== undefined);
        break;
      default:
        results = searchAllDatabases(searchQuery);
    }

    // Filtruj po zapytaniu jeśli jest
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      results = results.filter(c =>
        c.name.toLowerCase().includes(q) ||
        c.namePL?.toLowerCase().includes(q) ||
        c.synonyms?.some(s => s.toLowerCase().includes(q)) ||
        c.cas === q ||
        c.formula.toLowerCase() === q
      );
    }

    return results.slice(0, 100);
  }, [searchQuery, searchMode, externalStats]);

  // Statystyki - łączone
  const stats = useMemo(() => {
    const localTotal = FULL_CHEMICAL_DATABASE.length;
    const externalTotal = externalStats?.totalCompounds || 0;
    
    return {
      total: localTotal + externalTotal,
      local: localTotal,
      external: externalTotal,
      drugs: getAllDrugs().length + (externalStats?.approvedDrugs || 0),
      natural: getAllNaturalProducts().length,
      hazardous: FULL_CHEMICAL_DATABASE.filter(c => c.ghs).length,
      chembl: externalStats?.chemblCompounds || 0
    };
  }, [externalStats]);

  const handleSendToChat = (compound: AnyCompound) => {
    // Sprawdź czy to lokalny czy zewnętrzny związek
    const isLocal = 'namePL' in compound;
    const isExternal = 'chemblId' in compound;
    
    const name = isLocal ? ((compound as ChemicalCompound).namePL || compound.name) : compound.name;
    
    let message = `Opowiedz mi szczegółowo o związku: ${name}
    
Dane z bazy:
- Wzór: ${compound.formula}
- SMILES: ${compound.smiles}
- Masa molowa: ${compound.molecularWeight} g/mol`;

    if (isLocal) {
      const local = compound as ChemicalCompound;
      if (local.cas) message += `\n- CAS: ${local.cas}`;
      if (local.drugInfo) {
        message += `\n- DrugBank: ${local.drugInfo.drugBank}`;
        message += `\n- Wskazania: ${local.drugInfo.indication}`;
      }
      if (local.ghs) {
        message += `\n- NIEBEZPIECZNY: ${local.ghs.signalWord}`;
      }
    }
    
    if (isExternal) {
      const ext = compound as ExternalCompound;
      if (ext.chemblId) message += `\n- ChEMBL ID: ${ext.chemblId}`;
      if (ext.maxPhase === 4) message += `\n- Status: Zatwierdzony lek`;
      if (ext.logP) message += `\n- LogP: ${ext.logP}`;
    }

    message += `\n\nProszę o pełną analizę tego związku - właściwości, zastosowania, bezpieczeństwo.`;

    onSendToChat?.(message);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="bg-slate-900 w-[900px] max-h-[85vh] rounded-2xl shadow-2xl border border-slate-700 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="p-5 border-b border-slate-700 bg-gradient-to-r from-blue-900/50 to-purple-900/50">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center">
                <i className="fa-solid fa-database text-white"></i>
              </div>
              <div>
                <h2 className="text-lg font-bold text-white">Baza Chemiczna</h2>
                <p className="text-xs text-slate-400">
                  {isLoadingExternal ? (
                    <span className="flex items-center gap-2">
                      <i className="fa-solid fa-spinner fa-spin"></i>
                      Ładowanie baz danych...
                    </span>
                  ) : (
                    <>
                      <span className="text-green-400 font-bold">{stats.total.toLocaleString()}</span> związków • 
                      <span className="text-blue-400"> {stats.drugs.toLocaleString()}</span> leków • 
                      <span className="text-emerald-400"> {stats.natural}</span> naturalnych
                      {stats.external > 0 && (
                        <span className="text-purple-400"> • {stats.chembl.toLocaleString()} ChEMBL</span>
                      )}
                    </>
                  )}
                </p>
              </div>
            </div>
            <button onClick={onClose} className="text-slate-400 hover:text-white p-2" title="Zamknij" aria-label="Zamknij">
              <i className="fa-solid fa-times text-xl"></i>
            </button>
          </div>

          {/* Search */}
          <div className="mt-4 flex gap-3">
            <div className="flex-1 relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Szukaj po nazwie, CAS, SMILES..."
                className="w-full bg-slate-800 border border-slate-600 rounded-xl px-4 py-3 pl-10 text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
              />
              <i className="fa-solid fa-search absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"></i>
            </div>
          </div>

          {/* Filters */}
          <div className="mt-3 flex gap-2 flex-wrap">
            {[
              { mode: 'all' as SearchMode, label: 'Wszystko', icon: 'fa-globe', color: 'blue' },
              { mode: 'chembl' as SearchMode, label: `ChEMBL (${stats.chembl.toLocaleString()})`, icon: 'fa-database', color: 'purple' },
              { mode: 'drugs' as SearchMode, label: `Leki (${stats.drugs.toLocaleString()})`, icon: 'fa-pills', color: 'green' },
              { mode: 'natural' as SearchMode, label: `Naturalne (${stats.natural})`, icon: 'fa-leaf', color: 'emerald' },
              { mode: 'hazardous' as SearchMode, label: `Niebezpieczne (${stats.hazardous})`, icon: 'fa-skull-crossbones', color: 'red' },
            ].map(filter => (
              <button
                key={filter.mode}
                onClick={() => setSearchMode(filter.mode)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-2 transition-all ${
                  searchMode === filter.mode
                    ? `bg-${filter.color}-600 text-white`
                    : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                }`}
              >
                <i className={`fa-solid ${filter.icon}`}></i>
                {filter.label}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 flex overflow-hidden">
          {/* Results list */}
          <div className="w-1/2 border-r border-slate-700 overflow-y-auto">
            {searchResults.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-slate-500">
                <i className="fa-solid fa-flask text-4xl mb-3 opacity-30"></i>
                <p className="text-sm">
                  {searchQuery.length < 2 && searchMode === 'all'
                    ? 'Wpisz minimum 2 znaki lub wybierz kategorię'
                    : 'Brak wyników'}
                </p>
              </div>
            ) : (
              <div className="p-2 space-y-1">
                {searchResults.map((compound: AnyCompound) => {
                  const isLocal = 'namePL' in compound;
                  const isExternal = 'chemblId' in compound;
                  const displayName = isLocal ? ((compound as ChemicalCompound).namePL || compound.name) : compound.name;
                  const isApprovedDrug = isExternal && (compound as ExternalCompound).maxPhase === 4;
                  const hasGhs = isLocal && (compound as ChemicalCompound).ghs;
                  const hasDrugInfo = isLocal && (compound as ChemicalCompound).drugInfo;
                  
                  return (
                    <div
                      key={compound.id}
                      onClick={() => setSelectedCompound(compound)}
                      className={`p-3 rounded-lg cursor-pointer transition-all ${
                        selectedCompound?.id === compound.id
                          ? 'bg-blue-600/30 border border-blue-500'
                          : 'bg-slate-800 hover:bg-slate-700 border border-transparent'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-sm font-medium text-white truncate max-w-[200px]">
                              {displayName}
                            </span>
                            {hasDrugInfo && (
                              <span className="px-1.5 py-0.5 bg-green-600/30 text-green-400 text-[9px] rounded">LEK</span>
                            )}
                            {isApprovedDrug && (
                              <span className="px-1.5 py-0.5 bg-purple-600/30 text-purple-400 text-[9px] rounded">ChEMBL</span>
                            )}
                            {hasGhs && (
                              <span className="px-1.5 py-0.5 bg-red-600/30 text-red-400 text-[9px] rounded">GHS</span>
                            )}
                          </div>
                          <div className="text-[10px] text-slate-500 mt-1">
                            {compound.formula} 
                            {isLocal && (compound as ChemicalCompound).cas && ` • CAS: ${(compound as ChemicalCompound).cas}`}
                            {isExternal && (compound as ExternalCompound).chemblId && ` • ${(compound as ExternalCompound).chemblId}`}
                          </div>
                        </div>
                        <span className="text-[9px] text-slate-600 bg-slate-700 px-1.5 py-0.5 rounded whitespace-nowrap">
                          {compound.molecularWeight ? Number(compound.molecularWeight).toFixed(2) : '?'} g/mol
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Detail panel */}
          <div className="w-1/2 overflow-y-auto bg-slate-800/50 p-4">
            {selectedCompound ? (
              <div className="space-y-4">
                {(() => {
                  const isLocal = 'namePL' in selectedCompound;
                  const isExternal = 'chemblId' in selectedCompound;
                  const local = isLocal ? selectedCompound as ChemicalCompound : null;
                  const ext = isExternal ? selectedCompound as ExternalCompound : null;
                  const displayName = local?.namePL || selectedCompound.name;
                  
                  return (
                    <>
                      <div>
                        <h3 className="text-xl font-bold text-white">{displayName}</h3>
                        {local?.namePL && (
                          <p className="text-sm text-slate-400 italic">{selectedCompound.name}</p>
                        )}
                        {local?.synonyms && local.synonyms.length > 0 && (
                          <p className="text-xs text-slate-500 mt-1">
                            Synonimy: {local.synonyms.slice(0, 3).join(', ')}
                          </p>
                        )}
                        {ext?.chemblId && (
                          <p className="text-xs text-purple-400 mt-1">
                            <i className="fa-solid fa-database mr-1"></i>
                            {ext.chemblId}
                            {ext.maxPhase === 4 && <span className="ml-2 text-green-400">✓ Zatwierdzony lek</span>}
                          </p>
                        )}
                      </div>

                      {/* Podstawowe dane */}
                      <div className="bg-slate-900/50 rounded-lg p-3 space-y-2">
                        <h4 className="text-xs font-bold text-slate-400 uppercase">Dane podstawowe</h4>
                        <div className="grid grid-cols-2 gap-2 text-xs">
                          <div>
                            <span className="text-slate-500">Wzór:</span>
                            <span className="text-white ml-2 font-mono">{selectedCompound.formula}</span>
                          </div>
                          <div>
                            <span className="text-slate-500">Masa:</span>
                            <span className="text-white ml-2">{selectedCompound.molecularWeight ? Number(selectedCompound.molecularWeight).toFixed(2) : '?'} g/mol</span>
                          </div>
                          {local?.cas && (
                            <div>
                              <span className="text-slate-500">CAS:</span>
                              <span className="text-blue-400 ml-2 font-mono">{local.cas}</span>
                            </div>
                          )}
                          {(local?.logP || ext?.logP) && (
                            <div>
                              <span className="text-slate-500">LogP:</span>
                              <span className="text-white ml-2">{local?.logP || ext?.logP}</span>
                            </div>
                          )}
                          {(local?.tpsa || ext?.tpsa) && (
                            <div>
                              <span className="text-slate-500">TPSA:</span>
                              <span className="text-white ml-2">{local?.tpsa || ext?.tpsa} Å²</span>
                            </div>
                          )}
                          {local?.meltingPoint && (
                            <div className="col-span-2">
                              <span className="text-slate-500">Temp. topnienia:</span>
                              <span className="text-white ml-2">{local.meltingPoint}</span>
                            </div>
                          )}
                          {ext?.iupacName && (
                            <div className="col-span-2">
                              <span className="text-slate-500">IUPAC:</span>
                              <span className="text-slate-300 ml-2 text-[10px]">{ext.iupacName}</span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* SMILES */}
                      <div className="bg-slate-900/50 rounded-lg p-3">
                        <h4 className="text-xs font-bold text-slate-400 uppercase mb-2">SMILES</h4>
                        <code className="text-[10px] text-green-400 bg-black/30 p-2 rounded block overflow-x-auto">
                          {selectedCompound.smiles}
                        </code>
                      </div>

                      {/* InChI - dla zewnętrznych */}
                      {ext?.inchiKey && (
                        <div className="bg-slate-900/50 rounded-lg p-3">
                          <h4 className="text-xs font-bold text-slate-400 uppercase mb-2">InChI Key</h4>
                          <code className="text-[10px] text-cyan-400 bg-black/30 p-2 rounded block">
                            {ext.inchiKey}
                          </code>
                        </div>
                      )}

                      {/* Info o leku - lokalne */}
                      {local?.drugInfo && (
                        <div className="bg-green-900/30 border border-green-700/50 rounded-lg p-3 space-y-2">
                          <h4 className="text-xs font-bold text-green-400 uppercase flex items-center gap-2">
                            <i className="fa-solid fa-pills"></i> Informacje farmaceutyczne
                          </h4>
                          <div className="text-xs space-y-1">
                            <div>
                              <span className="text-slate-400">DrugBank:</span>
                              <span className="text-white ml-2">{local.drugInfo.drugBank}</span>
                            </div>
                            {local.drugInfo.atcCode && (
                              <div>
                                <span className="text-slate-400">ATC:</span>
                                <span className="text-white ml-2">{local.drugInfo.atcCode}</span>
                              </div>
                            )}
                            {local.drugInfo.indication && (
                              <div>
                                <span className="text-slate-400">Wskazania:</span>
                                <p className="text-green-300 mt-1">{local.drugInfo.indication}</p>
                              </div>
                            )}
                            {local.drugInfo.mechanism && (
                              <div>
                                <span className="text-slate-400">Mechanizm:</span>
                                <p className="text-slate-300 mt-1">{local.drugInfo.mechanism}</p>
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {/* ChEMBL drug info */}
                      {ext?.maxPhase === 4 && (
                        <div className="bg-purple-900/30 border border-purple-700/50 rounded-lg p-3">
                          <h4 className="text-xs font-bold text-purple-400 uppercase flex items-center gap-2">
                            <i className="fa-solid fa-check-circle"></i> Zatwierdzony lek (ChEMBL)
                          </h4>
                          <p className="text-xs text-slate-300 mt-2">
                            Ten związek jest zarejestrowanym lekiem w bazie ChEMBL (faza 4).
                            {ext.moleculeType && ` Typ: ${ext.moleculeType}`}
                          </p>
                        </div>
                      )}

                      {/* GHS hazards */}
                      {local?.ghs && (
                        <div className="bg-red-900/30 border border-red-700/50 rounded-lg p-3 space-y-2">
                          <h4 className="text-xs font-bold text-red-400 uppercase flex items-center gap-2">
                            <i className="fa-solid fa-triangle-exclamation"></i> Zagrożenia GHS
                          </h4>
                          <div className="text-xs space-y-1">
                            <div className="flex items-center gap-2">
                              <span className={`px-2 py-1 rounded font-bold ${
                                local.ghs.signalWord === 'Danger' ? 'bg-red-600 text-white' : 'bg-yellow-600 text-black'
                              }`}>
                                {local.ghs.signalWord}
                              </span>
                            </div>
                            {local.ghs.pictograms && (
                              <div className="flex gap-1 mt-2">
                                {local.ghs.pictograms.map(p => (
                                  <span key={p} className="px-2 py-1 bg-red-900/50 text-red-300 rounded text-[10px]">{p}</span>
                                ))}
                              </div>
                            )}
                            {local.ghs.hazardClass && (
                              <div className="mt-2">
                                <span className="text-slate-400">Klasy zagrożeń:</span>
                                <ul className="list-disc list-inside text-red-300 mt-1">
                                  {local.ghs.hazardClass.map(h => (
                                    <li key={h}>{h}</li>
                                  ))}
                                </ul>
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Opis */}
                      {local?.description && (
                        <div className="bg-slate-900/50 rounded-lg p-3">
                          <h4 className="text-xs font-bold text-slate-400 uppercase mb-2">Opis</h4>
                          <p className="text-sm text-slate-300">{local.description}</p>
                        </div>
                      )}

                      {/* Akcje */}
                      <div className="flex gap-2 pt-2">
                        <button
                          onClick={() => handleSendToChat(selectedCompound)}
                          className="flex-1 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-bold text-sm flex items-center justify-center gap-2"
                        >
                          <i className="fa-solid fa-paper-plane"></i>
                          Zapytaj AI o ten związek
                        </button>
                      </div>
                    </>
                  );
                })()}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-slate-500">
                <i className="fa-solid fa-hand-pointer text-4xl mb-3 opacity-30"></i>
                <p className="text-sm">Wybierz związek z listy</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
