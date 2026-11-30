/**
 * Sidebar z systemem projektów i rozmów
 * Struktura jak ChatGPT:
 * - Lista projektów
 * - Każdy projekt ma wiele rozmów
 * - Kliknięcie w rozmowę ładuje ją i kontynuuje
 */

import React, { useState, useEffect } from 'react';
import { ScienceConfig, ChemistryField, SafetyLevel, ReportType, Methodology, Source } from '../types';
import { Project, Conversation, ProjectSettings } from '../types/project';
import { CHEMISTRY_FIELDS, SAFETY_LEVELS, REPORT_TYPES, METHODOLOGIES, NATURAL_MEDICINE_CATEGORIES, THERAPEUTIC_EFFECTS } from '../constants';
import { biolabService } from '../services/biolabService';

interface SidebarProps {
  config: ScienceConfig;
  onChange: (updates: Partial<ScienceConfig>) => void;
  onExport: () => void;
  onOpenNaturalMedicine?: () => void;
  onOpenReactionLab?: () => void;
  onOpenChemicalSearch?: () => void;
  onOpenProductionReport?: () => void;
  onOpenDatabaseContribute?: () => void;  // 🆕 Panel dodawania do bazy
  // System projektów i rozmów
  projects: Project[];
  conversations: Conversation[];
  currentProjectId: string | null;
  currentConversationId: string | null;
  onSelectProject: (projectId: string) => void;
  onSelectConversation: (conversationId: string) => void;
  onNewProject: () => void;
  onNewConversation: () => void;
  onDeleteProject: (projectId: string) => void;
  onDeleteConversation: (conversationId: string) => void;
  onUpdateProjectSettings?: (projectId: string, settings: Partial<ProjectSettings>) => void;
  missingCompoundsCount?: number;  // 🆕 Liczba brakujących związków
}

export const Sidebar: React.FC<SidebarProps> = ({ 
  config, 
  onChange, 
  onExport, 
  onOpenNaturalMedicine,
  onOpenReactionLab,
  onOpenChemicalSearch,
  onOpenProductionReport,
  onOpenDatabaseContribute,
  projects,
  conversations,
  currentProjectId,
  currentConversationId,
  onSelectProject,
  onSelectConversation,
  onNewProject,
  onNewConversation,
  onDeleteProject,
  onDeleteConversation,
  onUpdateProjectSettings,
  missingCompoundsCount = 0
}) => {
  const [activeTab, setActiveTab] = useState<'projects' | 'lab' | 'doctor' | 'knowledge'>('projects');
  const [expandedProjects, setExpandedProjects] = useState<Set<string>>(new Set([currentProjectId || '']));
  const [newSourceTitle, setNewSourceTitle] = useState('');
  const [newSourceContent, setNewSourceContent] = useState('');
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);

  // Toggle rozwinięcia projektu
  const toggleProject = (projectId: string) => {
    const newExpanded = new Set(expandedProjects);
    if (newExpanded.has(projectId)) {
      newExpanded.delete(projectId);
    } else {
      newExpanded.add(projectId);
    }
    setExpandedProjects(newExpanded);
  };

  // Pobierz rozmowy dla projektu
  const getProjectConversations = (projectId: string): Conversation[] => {
    return conversations
      .filter(c => c.projectId === projectId)
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  };

  // Aktualny projekt
  const currentProject = projects.find(p => p.id === currentProjectId);

  const addSource = () => {
    if (!newSourceTitle || !newSourceContent) return;
    const newSource: Source = {
      id: Date.now().toString(),
      title: newSourceTitle,
      content: newSourceContent
    };
    onChange({ sources: [...config.sources, newSource] });
    setNewSourceTitle('');
    setNewSourceContent('');
  };

  const getSafetyColor = (level: SafetyLevel) => {
    const colors: Record<SafetyLevel, string> = {
      'BEZPIECZNE': 'text-green-400',
      'LEVEL-1': 'text-yellow-400',
      'LEVEL-2': 'text-orange-400',
      'LEVEL-3': 'text-red-400',
      'ZAGROŻENIE': 'text-red-600'
    };
    return colors[level] || 'text-slate-400';
  };

  return (
    <aside className="w-80 border-r bg-slate-900 text-slate-100 flex flex-col overflow-hidden shrink-0 print:hidden">
      {/* Tabs */}
      <div className="flex border-b border-slate-700 bg-slate-800">
        <button 
          onClick={() => setActiveTab('projects')}
          className={`flex-1 py-3 text-[10px] font-bold uppercase tracking-widest transition-all relative ${activeTab === 'projects' ? 'bg-slate-900 border-b-2 border-amber-400 text-amber-400' : 'text-slate-400 hover:text-slate-200'}`}
        >
          <i className="fa-solid fa-folder-tree mr-1"></i> Projekty
          <span className="absolute top-1 right-1 w-4 h-4 bg-amber-500 text-white text-[8px] rounded-full flex items-center justify-center">
            {projects.length}
          </span>
        </button>
        <button 
          onClick={() => setActiveTab('lab')}
          className={`flex-1 py-3 text-[10px] font-bold uppercase tracking-widest transition-all ${activeTab === 'lab' ? 'bg-slate-900 border-b-2 border-blue-400 text-blue-400' : 'text-slate-400 hover:text-slate-200'}`}
        >
          <i className="fa-solid fa-flask-vial mr-1"></i> Lab
        </button>
        <button 
          onClick={() => setActiveTab('doctor')}
          className={`flex-1 py-3 text-[10px] font-bold uppercase tracking-widest transition-all ${activeTab === 'doctor' ? 'bg-slate-900 border-b-2 border-green-400 text-green-400' : 'text-slate-400 hover:text-slate-200'}`}
        >
          <i className="fa-solid fa-leaf mr-1"></i> Natura
        </button>
        <button 
          onClick={() => setActiveTab('knowledge')}
          className={`flex-1 py-3 text-[10px] font-bold uppercase tracking-widest transition-all relative ${activeTab === 'knowledge' ? 'bg-slate-900 border-b-2 border-purple-400 text-purple-400' : 'text-slate-400 hover:text-slate-200'}`}
        >
          <i className="fa-solid fa-database mr-1"></i> Baza
          {/* 🔴 Czerwony badge gdy są brakujące związki */}
          {missingCompoundsCount > 0 ? (
            <span className="absolute top-1 right-1 w-5 h-5 bg-red-500 text-white text-[8px] rounded-full flex items-center justify-center animate-pulse">
              {missingCompoundsCount}
            </span>
          ) : config.sources.length > 0 && (
            <span className="absolute top-1 right-1 w-4 h-4 bg-purple-500 text-white text-[8px] rounded-full flex items-center justify-center">
              {config.sources.length}
            </span>
          )}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* ===== ZAKŁADKA PROJEKTY I ROZMOWY ===== */}
        {activeTab === 'projects' && (
          <div className="space-y-4">
            {/* Przyciski akcji */}
            <div className="flex gap-2">
              <button
                onClick={onNewProject}
                className="flex-1 py-2.5 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white font-bold rounded-lg flex items-center justify-center gap-2 transition-all text-xs"
              >
                <i className="fa-solid fa-folder-plus"></i> Nowy projekt
              </button>
              <button
                onClick={onNewConversation}
                disabled={!currentProjectId}
                className="flex-1 py-2.5 bg-slate-700 hover:bg-slate-600 text-white font-bold rounded-lg flex items-center justify-center gap-2 transition-all text-xs disabled:opacity-50"
              >
                <i className="fa-solid fa-plus"></i> Nowa rozmowa
              </button>
            </div>

            {/* Info o aktualnym projekcie */}
            {currentProject && (
              <div className="bg-slate-800/50 border border-amber-500/30 rounded-lg p-3">
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-lg">{currentProject.icon}</span>
                  <div>
                    <div className="font-bold text-amber-400">{currentProject.name}</div>
                    <div className="text-[9px] text-slate-500">
                      {getProjectConversations(currentProject.id).length} rozmów • 
                      {currentProject.settings.shareContext ? ' 🔗 kontekst dzielony' : ' 🔒 izolowane'}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Lista projektów */}
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                Twoje projekty
              </label>
              
              {projects.length === 0 ? (
                <div className="text-center py-8 text-slate-500">
                  <i className="fa-solid fa-folder-open text-4xl mb-3 opacity-30"></i>
                  <p className="text-xs">Brak projektów</p>
                </div>
              ) : (
                <div className="space-y-1">
                  {projects.map(project => {
                    const projectConvs = getProjectConversations(project.id);
                    const isExpanded = expandedProjects.has(project.id);
                    const isCurrentProject = project.id === currentProjectId;
                    
                    return (
                      <div key={project.id} className="rounded-lg overflow-hidden">
                        {/* Nagłówek projektu */}
                        <div 
                          className={`flex items-center gap-2 p-2.5 cursor-pointer transition-all group ${
                            isCurrentProject 
                              ? 'bg-amber-600/20 border-l-2 border-amber-500' 
                              : 'bg-slate-800 hover:bg-slate-700'
                          }`}
                          onClick={() => {
                            toggleProject(project.id);
                            if (!isCurrentProject) {
                              onSelectProject(project.id);
                            }
                          }}
                        >
                          <span className="text-lg">{project.icon}</span>
                          <div className="flex-1 min-w-0">
                            <div className="text-xs font-medium truncate">{project.name}</div>
                            <div className="text-[9px] text-slate-500">
                              {projectConvs.length} rozmów
                            </div>
                          </div>
                          <div className="flex items-center gap-1">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                if (confirm(`Usunąć projekt "${project.name}" i wszystkie rozmowy?`)) {
                                  onDeleteProject(project.id);
                                }
                              }}
                              className="opacity-0 group-hover:opacity-100 p-1 text-red-400 hover:text-red-300"
                              title="Usuń projekt" aria-label="Usuń projekt"
                            >
                              <i className="fa-solid fa-trash text-[10px]"></i>
                            </button>
                            <i className={`fa-solid fa-chevron-${isExpanded ? 'up' : 'down'} text-[10px] text-slate-500`}></i>
                          </div>
                        </div>
                        
                        {/* Lista rozmów w projekcie */}
                        {isExpanded && (
                          <div className="bg-slate-800/50 border-l-2 border-slate-700 ml-4">
                            {projectConvs.length === 0 ? (
                              <div className="p-3 text-[10px] text-slate-500 italic">
                                Brak rozmów w projekcie
                              </div>
                            ) : (
                              projectConvs.map(conv => {
                                const isCurrentConv = conv.id === currentConversationId;
                                return (
                                  <div
                                    key={conv.id}
                                    className={`flex items-center gap-2 p-2 cursor-pointer transition-all group ${
                                      isCurrentConv 
                                        ? 'bg-blue-600/20 border-l-2 border-blue-500' 
                                        : 'hover:bg-slate-700/50'
                                    }`}
                                    onClick={() => onSelectConversation(conv.id)}
                                  >
                                    <i className={`fa-solid fa-message text-[10px] ${isCurrentConv ? 'text-blue-400' : 'text-slate-600'}`}></i>
                                    <div className="flex-1 min-w-0">
                                      <div className="text-[11px] truncate">{conv.title}</div>
                                      <div className="text-[9px] text-slate-500">
                                        {conv.messages.length} msg • {new Date(conv.updatedAt).toLocaleDateString('pl-PL')}
                                      </div>
                                    </div>
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        if (confirm('Usunąć tę rozmowę?')) {
                                          onDeleteConversation(conv.id);
                                        }
                                      }}
                                      className="opacity-0 group-hover:opacity-100 p-1 text-red-400 hover:text-red-300"
                                      title="Usuń rozmowę"
                                      aria-label="Usuń rozmowę"
                                    >
                                      <i className="fa-solid fa-times text-[10px]"></i>
                                    </button>
                                  </div>
                                );
                              })
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Ustawienia projektu */}
            {currentProject && (
              <div className="bg-slate-800 rounded-lg p-3 space-y-3">
                <div className="text-[10px] font-bold text-slate-500 uppercase flex items-center gap-2">
                  <i className="fa-solid fa-cog"></i> Ustawienia projektu
                </div>
                
                {/* Kontekst dzielony */}
                <label className="flex items-center gap-2 cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={currentProject.settings.shareContext}
                    onChange={(e) => onUpdateProjectSettings?.(currentProject.id, { shareContext: e.target.checked })}
                    className="w-4 h-4 rounded border-slate-600 bg-slate-700 text-amber-500 focus:ring-amber-500"
                  />
                  <span className="text-[11px] text-slate-300">
                    🔗 AI pamięta kontekst ze wszystkich rozmów
                  </span>
                </label>

                {/* Styl odpowiedzi */}
                <div className="space-y-1">
                  <label className="text-[9px] text-slate-500">Styl AI:</label>
                  <select 
                    value={currentProject.settings.responseStyle}
                    onChange={(e) => onUpdateProjectSettings?.(currentProject.id, { responseStyle: e.target.value as any })}
                    className="w-full bg-slate-700 border border-slate-600 rounded p-1.5 text-[10px] outline-none"
                    title="Styl odpowiedzi AI"
                  >
                    <option value="academic">🎓 Akademicki</option>
                    <option value="practical">🔧 Praktyczny</option>
                    <option value="casual">💬 Swobodny</option>
                    <option value="detailed">📚 Szczegółowy</option>
                  </select>
                </div>

                {/* Własna instrukcja */}
                <div className="space-y-1">
                  <label className="text-[9px] text-slate-500">Dodatkowe instrukcje dla AI:</label>
                  <textarea
                    value={currentProject.settings.customInstruction || ''}
                    onChange={(e) => onUpdateProjectSettings?.(currentProject.id, { customInstruction: e.target.value })}
                    placeholder="np. Zawsze podawaj źródła, pisz krótko..."
                    className="w-full bg-slate-700 border border-slate-600 rounded p-2 text-[10px] h-16 resize-none outline-none focus:border-amber-500"
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {/* ===== ZAKŁADKA LAB ===== */}
        {activeTab === 'lab' && (
          <div className="space-y-5">
            {/* NARZĘDZIA LABORATORYJNE */}
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-slate-500 uppercase flex items-center gap-2">
                <i className="fa-solid fa-toolbox text-amber-400"></i>
                Narzędzia Laboratoryjne
              </label>
              <div className="grid grid-cols-1 gap-2">
                <button
                  onClick={onOpenReactionLab}
                  className="p-3 bg-gradient-to-r from-blue-600/20 to-cyan-600/20 border border-blue-500/30 rounded-lg text-left hover:from-blue-600/30 hover:to-cyan-600/30 transition-all group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                      <i className="fa-solid fa-flask-vial text-white text-lg"></i>
                    </div>
                    <div>
                      <div className="font-bold text-blue-400 text-sm group-hover:text-blue-300">Laboratorium Reakcji</div>
                      <div className="text-[10px] text-slate-500">Symuluj reakcje chemiczne</div>
                    </div>
                  </div>
                </button>

                <button
                  onClick={onOpenChemicalSearch}
                  className="p-3 bg-gradient-to-r from-purple-600/20 to-pink-600/20 border border-purple-500/30 rounded-lg text-left hover:from-purple-600/30 hover:to-pink-600/30 transition-all group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-purple-600 rounded-lg flex items-center justify-center">
                      <i className="fa-solid fa-database text-white text-lg"></i>
                    </div>
                    <div>
                      <div className="font-bold text-purple-400 text-sm group-hover:text-purple-300">Baza Chemiczna</div>
                      <div className="text-[10px] text-slate-500">114,000+ związków (ChEMBL, PubChem)</div>
                    </div>
                  </div>
                </button>

                <button
                  onClick={onOpenProductionReport}
                  className="p-3 bg-gradient-to-r from-emerald-600/20 to-teal-600/20 border border-emerald-500/30 rounded-lg text-left hover:from-emerald-600/30 hover:to-teal-600/30 transition-all group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-emerald-600 rounded-lg flex items-center justify-center">
                      <i className="fa-solid fa-industry text-white text-lg"></i>
                    </div>
                    <div>
                      <div className="font-bold text-emerald-400 text-sm group-hover:text-emerald-300">Raporty Produkcyjne</div>
                      <div className="text-[10px] text-slate-500">Przepisy z proporcjami (1kg, 10kg...)</div>
                    </div>
                  </div>
                </button>
              </div>
            </div>

            {/* Dziedzina Chemii */}
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-slate-500 uppercase flex items-center gap-2">
                <i className="fa-solid fa-atom text-blue-400"></i>
                Dziedzina Chemii
              </label>
              <div className="grid grid-cols-2 gap-2">
                {CHEMISTRY_FIELDS.map((f) => (
                  <button
                    key={f.id}
                    onClick={() => onChange({ field: f.id as ChemistryField })}
                    className={`p-2 rounded border text-[9px] font-bold transition-all flex items-center gap-2 ${config.field === f.id ? 'bg-blue-600 border-blue-500 text-white' : 'bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-500'}`}
                  >
                    <i className={`fa-solid ${f.icon}`}></i>
                    {f.label.split(' ')[0]}
                  </button>
                ))}
              </div>
            </div>

            {/* Typ Raportu */}
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-slate-500 uppercase flex items-center gap-2">
                <i className="fa-solid fa-file-lines text-purple-400"></i>
                Typ Raportu
              </label>
              <div className="flex flex-wrap gap-1">
                {REPORT_TYPES.map(t => (
                  <button 
                    key={t} 
                    onClick={() => onChange({ type: t as ReportType })}
                    className={`px-2 py-1.5 text-[9px] font-bold rounded transition-all ${config.type === t ? 'bg-purple-600 text-white' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            {/* Safety Level */}
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-slate-500 uppercase flex items-center gap-2">
                <i className={`fa-solid fa-shield-halved ${getSafetyColor(config.safety)}`}></i>
                Poziom Bezpieczeństwa
              </label>
              <div className="flex flex-wrap gap-1">
                {SAFETY_LEVELS.map(l => (
                  <button 
                    key={l} 
                    onClick={() => onChange({ safety: l as SafetyLevel })}
                    className={`px-2 py-1.5 text-[9px] font-bold rounded transition-all ${config.safety === l ? 'bg-slate-600 text-white ring-2 ring-blue-400' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}
                  >
                    {l}
                  </button>
                ))}
              </div>
            </div>

            {/* Metodologia */}
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-slate-500 uppercase flex items-center gap-2">
                <i className="fa-solid fa-microscope text-green-400"></i>
                Metodologia
              </label>
              <div className="flex flex-wrap gap-1">
                {METHODOLOGIES.map(m => (
                  <button 
                    key={m} 
                    onClick={() => onChange({ methodology: m as Methodology })}
                    className={`px-2 py-1.5 text-[9px] font-bold rounded transition-all ${config.methodology === m ? 'bg-green-600 text-white' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            {/* Nomenklatura */}
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-slate-500 uppercase flex items-center gap-2">
                <i className="fa-solid fa-spell-check text-yellow-400"></i>
                Nomenklatura
              </label>
              <input 
                value={config.nomenclature}
                onChange={(e) => onChange({ nomenclature: e.target.value })}
                placeholder="np. IUPAC"
                className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-xs outline-none focus:border-blue-500"
              />
            </div>

            {/* Precyzja i Styl */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[9px] text-slate-500">Precyzja:</label>
                <select 
                  value={config.precision}
                  onChange={(e) => onChange({ precision: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-[10px] outline-none"
                  title="Precyzja odpowiedzi"
                >
                  <option value="Niska">Niska</option>
                  <option value="Średnia">Średnia</option>
                  <option value="Wysoka">Wysoka</option>
                  <option value="Ultra">Ultra</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-[9px] text-slate-500">Styl:</label>
                <select 
                  value={config.authorStyle || 'Akademicki'}
                  onChange={(e) => onChange({ authorStyle: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-[10px] outline-none"
                  title="Styl odpowiedzi"
                >
                  <option value="Akademicki">Akademicki</option>
                  <option value="Dydaktyczny">Dydaktyczny</option>
                  <option value="Techniczny">Techniczny</option>
                  <option value="Popularnonaukowy">Popularnonaukowy</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* ===== ZAKŁADKA NATURA ===== */}
        {activeTab === 'doctor' && (
          <div className="space-y-4">
            <div className="bg-gradient-to-r from-green-900/50 to-emerald-900/50 border border-green-700/50 rounded-lg p-3">
              <div className="text-[11px] text-green-300 flex items-start gap-2">
                <i className="fa-solid fa-leaf mt-0.5"></i>
                <div>
                  <span className="font-bold">Panel Medycyny Naturalnej</span>
                  <p className="text-[9px] text-green-400/80 mt-1">Fitoterapia • Rośliny lecznicze • Składniki aktywne</p>
                </div>
              </div>
            </div>

            <button
              onClick={onOpenNaturalMedicine}
              className="w-full py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl font-bold text-sm hover:opacity-90 transition-all shadow-lg flex items-center justify-center gap-2"
            >
              <i className="fa-solid fa-seedling"></i>
              Otwórz Panel
            </button>

            <div className="space-y-2">
              <label className="text-[10px] font-bold text-slate-500 uppercase">Kategorie</label>
              <div className="grid grid-cols-2 gap-1">
                {NATURAL_MEDICINE_CATEGORIES.slice(0, 6).map(cat => (
                  <button
                    key={cat.id}
                    onClick={onOpenNaturalMedicine}
                    className="p-2 bg-slate-800 border border-slate-700 rounded-lg text-[9px] text-slate-300 hover:border-green-500 transition-all flex items-center gap-1"
                  >
                    <i className={`fa-solid ${cat.icon}`}></i>
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-amber-900/30 border border-amber-700/50 rounded-lg p-3">
              <div className="text-[9px] text-amber-300 flex items-start gap-2">
                <i className="fa-solid fa-triangle-exclamation mt-0.5"></i>
                <span>Informacje mają charakter edukacyjny.</span>
              </div>
            </div>
          </div>
        )}

        {/* ===== ZAKŁADKA BAZA WIEDZY ===== */}
        {activeTab === 'knowledge' && (
          <div className="space-y-4">
            {/* 🆕 BRAKUJĄCE ZWIĄZKI - czerwony alert */}
            {missingCompoundsCount > 0 && (
              <div 
                onClick={onOpenDatabaseContribute}
                className="bg-red-900/40 border-2 border-red-500 rounded-xl p-4 cursor-pointer hover:bg-red-900/60 transition-all"
              >
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-red-500 rounded-lg flex items-center justify-center animate-pulse">
                    <i className="fa-solid fa-exclamation-triangle text-white text-xl"></i>
                  </div>
                  <div className="flex-1">
                    <div className="text-red-300 font-bold text-sm flex items-center gap-2">
                      Brakujące Związki
                      <span className="px-2 py-0.5 bg-red-500 text-white text-xs rounded-full">
                        {missingCompoundsCount}
                      </span>
                    </div>
                    <div className="text-red-400/80 text-xs mt-1">
                      Kliknij, aby uzupełnić dane w bazie
                    </div>
                  </div>
                  <i className="fa-solid fa-arrow-right text-red-400"></i>
                </div>
              </div>
            )}

            {/* Przycisk do dodawania związków */}
            <button
              onClick={onOpenDatabaseContribute}
              className="w-full py-3 bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-500 hover:to-red-500 text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg"
            >
              <i className="fa-solid fa-flask-vial"></i>
              Dodaj Związek Chemiczny
            </button>

            <div className="bg-blue-900/30 border border-blue-700/50 rounded-lg p-3">
              <div className="text-[10px] text-blue-300 flex items-start gap-2">
                <i className="fa-solid fa-lightbulb mt-0.5"></i>
                <span>Dodaj źródła wiedzy - AI będzie je wykorzystywać!</span>
              </div>
            </div>

            <div className="bg-slate-800 p-4 rounded-xl border border-slate-700 space-y-3">
              <h4 className="text-[10px] font-bold text-blue-400 uppercase flex items-center gap-2">
                <i className="fa-solid fa-plus-circle"></i>
                Dodaj Źródło Tekstowe
              </h4>
              <input 
                value={newSourceTitle}
                onChange={(e) => setNewSourceTitle(e.target.value)}
                placeholder="Tytuł"
                className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-xs outline-none focus:border-blue-500"
              />
              <textarea 
                value={newSourceContent}
                onChange={(e) => setNewSourceContent(e.target.value)}
                placeholder="Wklej treść..."
                className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-xs h-24 resize-none outline-none focus:border-blue-500"
              />
              <button 
                onClick={addSource} 
                disabled={!newSourceTitle || !newSourceContent}
                className="w-full py-2 bg-blue-600 text-white rounded font-bold text-xs hover:bg-blue-500 disabled:opacity-50 flex items-center justify-center gap-2"
              >
                <i className="fa-solid fa-save"></i> Zapisz
              </button>
            </div>

            {config.sources.length > 0 && (
              <div className="space-y-2">
                <div className="text-[10px] font-bold text-slate-500 uppercase">
                  Źródła ({config.sources.length}):
                </div>
                {config.sources.map(s => (
                  <div key={s.id} className="bg-slate-800 border border-slate-700 p-3 rounded-lg group relative">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <div className="text-[11px] font-bold text-slate-200 flex items-center gap-2">
                          <i className="fa-solid fa-bookmark text-blue-400 text-[9px]"></i>
                          {s.title}
                        </div>
                        <div className="text-[10px] text-slate-400 line-clamp-2 mt-1">{s.content}</div>
                      </div>
                      <button 
                        onClick={() => onChange({ sources: config.sources.filter(x => x.id !== s.id) })} 
                        className="opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-300 p-1"
                        title="Usuń źródło" aria-label="Usuń źródło"
                      >
                        <i className="fa-solid fa-trash-can text-xs"></i>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-slate-700 bg-slate-800/50 space-y-3">
        <button onClick={onExport} className="w-full py-3 bg-blue-600 text-white rounded font-bold text-xs flex items-center justify-center gap-2 hover:bg-blue-500 transition-all">
          <i className="fa-solid fa-file-export"></i> EKSPORTUJ RAPORT
        </button>
        <div className="text-[8px] text-slate-500 text-center uppercase tracking-[2px]">ChemLab AI Studio v4.0</div>
      </div>
    </aside>
  );
};
