/**
 * ChemLab AI Studio v4.0
 * 
 * System projektów i rozmów jak ChatGPT:
 * - Projekty z własnymi ustawieniami
 * - Wiele rozmów w projekcie
 * - AI pamięta kontekst między rozmowami
 */

import React, { useState, useRef, useEffect } from 'react';
import { OllamaAIService } from './services/ollamaAIService';
import { ProjectService } from './services/projectService';
import { ScienceConfig, Message, ResearchJournal, ResearchSection } from './types';
import { Project, Conversation, ProjectSettings, ChatState } from './types/project';
import { Sidebar } from './components/Sidebar';
import { ChatMessage } from './components/ChatMessage';
import { ToolsPanel } from './components/ToolsPanel';
import { ModelSelector } from './components/ModelSelector';
import { MoleculeVisualizer } from './components/MoleculeVisualizer';
import { ReactionLab } from './components/ReactionLab';
import { NaturalMedicinePanel } from './components/NaturalMedicinePanel';
import { ChemicalSearchPanel } from './components/ChemicalSearchPanel';
import { ProductionReportPanel } from './components/ProductionReportPanel';
import { MedicalAnalysisPanel } from './components/MedicalAnalysisPanel';
import QuickImageGenerator from './components/QuickImageGenerator';
import { PromptTemplatesPanel } from './components/PromptTemplatesPanel';
import { DatabaseContributePanel } from './components/DatabaseContributePanel';  // 🆕
import { CrystallizationPanel } from './components/CrystallizationPanelV2';  // 🆕 Krystalizacja V2 z wieloma produktami
import { AgentActivityOverlay } from './components/AgentActivityOverlay';  // 🆕 Agent UI
import { AgentApprovalPanel, AgentWorkItem } from './components/AgentApprovalPanel';  // 🆕 Panel akceptacji agenta
import { agentUI } from './services/agentUIController';  // 🆕 Agent Controller
import { loadAllDatabases, getDatabaseStats } from './services/externalDatabaseService';
import { biolabService } from './services/biolabService';  // 🆕

const App: React.FC = () => {
  // ===== KONFIGURACJA LABORATORIUM =====
  const [config, setConfig] = useState<ScienceConfig>({
    field: 'ORGANICZNA',
    safety: 'BEZPIECZNE',
    type: 'EKSPERYMENT',
    methodology: 'Eksperymentalna',
    precision: 'Wysoka',
    nomenclature: 'IUPAC',
    authorStyle: 'Akademicki',
    sources: []
  });

  // ===== SYSTEM PROJEKTÓW I ROZMÓW =====
  const [chatState, setChatState] = useState<ChatState>({
    projects: [],
    conversations: [],
    currentProjectId: null,
    currentConversationId: null,
  });

  // Aktualnie wyświetlane wiadomości
  const [messages, setMessages] = useState<Message[]>([]);

  // ===== JOURNAL / RAPORT =====
  const [journal, setJournal] = useState<ResearchJournal>({
    title: 'Analiza Strukturalna Związku',
    scientist: 'Główny Badacz',
    sections: [
      {
        id: 'nomenclature-section',
        title: 'Nomenklatura i Standardy',
        content: `Zastosowany system: IUPAC\n\nPodstawowe zasady nazewnictwa.`
      },
      {
        id: 'experimental-setup',
        title: 'Konfiguracja Eksperymentalna',
        content: `Aparatura i warunki badania:\n\n- Spektrometr: NMR 400 MHz\n- Reaktor: System mikrofalowy\n- Warunki: 298 K, ciśnienie atmosferyczne.`
      }
    ],
    abstract: ''
  });

  // ===== UI STATE =====
  const [input, setInput] = useState('');
  const [attachedImage, setAttachedImage] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [currentModel, setCurrentModel] = useState<string>('qwen2.5:14b');
  const [showVisualizer, setShowVisualizer] = useState(false);
  const [showReactionLab, setShowReactionLab] = useState(false);
  const [showNaturalMedicine, setShowNaturalMedicine] = useState(false);
  const [showChemicalSearch, setShowChemicalSearch] = useState(false);
  const [showProductionReport, setShowProductionReport] = useState(false);
  const [showMedicalAnalysis, setShowMedicalAnalysis] = useState(false);
  const [showImageGenerator, setShowImageGenerator] = useState(false);
  const [showPromptTemplates, setShowPromptTemplates] = useState(false);
  const [showDatabaseContribute, setShowDatabaseContribute] = useState(false);  // 🆕 Panel dodawania do bazy
  const [showCrystallization, setShowCrystallization] = useState(false);  // 🆕 Panel krystalizacji
  const [showAgentApproval, setShowAgentApproval] = useState(false);  // 🆕 Panel akceptacji agenta
  const [agentWorkItems, setAgentWorkItems] = useState<AgentWorkItem[]>([]);  // 🆕 Lista prac agenta
  const [missingCompoundsCount, setMissingCompoundsCount] = useState(0);  // 🆕 Licznik brakujących

  // ===== REFS =====
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const aiServiceRef = useRef<OllamaAIService | null>(null);

  // ===== INICJALIZACJA =====
  useEffect(() => {
    // Ładuj zewnętrzne bazy danych chemicznych (180,000+ związków)
    loadAllDatabases().then(() => {
      const stats = getDatabaseStats();
      console.log('📊 Załadowano zewnętrzne bazy:', stats);
    });

    // 🆕 Pobierz liczbę brakujących związków
    fetchMissingCount();
    // Odświeżaj co 30 sekund
    const interval = setInterval(fetchMissingCount, 30000);

    // Migruj stare rozmowy jeśli istnieją
    ProjectService.migrateOldConversations();
    
    // Załaduj stan
    const state = ProjectService.getState();
    setChatState(state);

    // Załaduj wiadomości z aktualnej rozmowy
    if (state.currentConversationId) {
      const conv = state.conversations.find(c => c.id === state.currentConversationId);
      if (conv) {
        setMessages(conv.messages);
      }
    }

    // Inicjalizuj AI service
    if (!aiServiceRef.current) {
      const service = new OllamaAIService(currentModel);
      aiServiceRef.current = service;
      service.startNewChat(config);

      // Załaduj historię aktualnej rozmowy do AI
      if (state.currentConversationId) {
        const conv = state.conversations.find(c => c.id === state.currentConversationId);
        if (conv && conv.messages.length > 1) {
          service.loadConversationHistory(conv.messages);
        }
      }
    }

    // Cleanup interval
    return () => clearInterval(interval);
  }, []);

  // 🆕 Rejestracja kontrolera paneli dla agenta UI
  useEffect(() => {
    agentUI.registerPanelController({
      openCrystallization: () => setShowCrystallization(true),
      closeCrystallization: () => setShowCrystallization(false),
      openReactionLab: () => setShowReactionLab(true),
      closeReactionLab: () => setShowReactionLab(false),
      openNaturalMedicine: () => setShowNaturalMedicine(true),
      closeNaturalMedicine: () => setShowNaturalMedicine(false),
      openChemicalSearch: () => setShowChemicalSearch(true),
      closeChemicalSearch: () => setShowChemicalSearch(false),
      openToolsPanel: () => setActiveTab('tools'),
      setActiveTab: (tab: string) => setActiveTab(tab),
      sendToChat: (message: string) => setInput(message)
    });
  }, []);

  // 🆕 Funkcja pobierająca liczbę brakujących związków
  const fetchMissingCount = async () => {
    try {
      const count = await biolabService.getMissingCount();
      setMissingCompoundsCount(count);
    } catch (error) {
      console.log('BioLab niedostępny - brak licznika missing');
    }
  };

  // 🆕 Obsługa prac agenta - agent może dodawać prace do akceptacji
  const handleAgentWorkRequest = (workItems: AgentWorkItem[]) => {
    setAgentWorkItems(prev => [...prev, ...workItems]);
    setShowAgentApproval(true);  // Automatycznie otwórz panel
  };

  // 🆕 Zatwierdź pracę agenta
  const handleApproveWork = (id: string) => {
    setAgentWorkItems(prev => 
      prev.map(item => item.id === id ? { ...item, status: 'approved' as const } : item)
    );
    // Tu można dodać logikę wykonania zatwierdzonej pracy
  };

  // 🆕 Odrzuć pracę agenta
  const handleRejectWork = (id: string, reason?: string) => {
    setAgentWorkItems(prev => 
      prev.map(item => item.id === id ? { ...item, status: 'rejected' as const } : item)
    );
  };

  // Aktualizacja konfiguracji AI
  useEffect(() => {
    if (aiServiceRef.current) {
      aiServiceRef.current.updateConfig(config);
    }
  }, [config.sources.length, config.field, config.methodology, config.safety]);

  // Auto-save rozmowy gdy zmienią się wiadomości
  useEffect(() => {
    if (chatState.currentConversationId && messages.length > 0) {
      const conv = chatState.conversations.find(c => c.id === chatState.currentConversationId);
      if (conv) {
        const updated: Conversation = { 
          ...conv, 
          messages, 
          model: currentModel,
          updatedAt: new Date()
        };
        
        // Auto-tytuł z pierwszej wiadomości użytkownika
        if (updated.title.startsWith('Rozmowa ')) {
          const firstUserMsg = messages.find(m => m.role === 'user');
          if (firstUserMsg) {
            updated.title = firstUserMsg.content.slice(0, 50) + 
              (firstUserMsg.content.length > 50 ? '...' : '');
          }
        }
        
        const newState = ProjectService.updateConversation(updated);
        setChatState(newState);
      }
    }
  }, [messages]);

  // Auto-scroll
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  // ===== OBSŁUGA PROJEKTÓW =====

  const handleSelectProject = (projectId: string) => {
    const newState = ProjectService.setCurrentProject(projectId);
    setChatState(newState);

    // Załaduj wiadomości z pierwszej rozmowy projektu
    if (newState.currentConversationId) {
      const conv = newState.conversations.find(c => c.id === newState.currentConversationId);
      if (conv) {
        setMessages(conv.messages);
        
        // Załaduj historię do AI
        if (aiServiceRef.current) {
          aiServiceRef.current.loadConversationHistory(conv.messages);
        }
      }
    }
  };

  const handleSelectConversation = (conversationId: string) => {
    const newState = ProjectService.setCurrentConversation(conversationId);
    setChatState(newState);

    // Załaduj wiadomości
    const conv = newState.conversations.find(c => c.id === conversationId);
    if (conv) {
      setMessages(conv.messages);
      
      // Załaduj historię do AI
      if (aiServiceRef.current) {
        // Najpierw zaczynam od czystej historii
        aiServiceRef.current.startNewChat(config);
        
        // Potem ładuję historię tej rozmowy
        if (conv.messages.length > 1) {
          aiServiceRef.current.loadConversationHistory(conv.messages);
        }

        // Dodaj kontekst z innych rozmów w projekcie (jeśli włączone)
        const project = newState.projects.find(p => p.id === conv.projectId);
        if (project?.settings.shareContext) {
          const contextPrompt = ProjectService.getProjectContext(project.id);
          if (contextPrompt) {
            // Kontekst jest dodawany do system prompt w AI service
          }
        }
      }
    }
  };

  const handleNewProject = () => {
    const icons = ['🧪', '🔬', '⚗️', '💊', '🌿', '🧬', '📊', '🎯'];
    const randomIcon = icons[Math.floor(Math.random() * icons.length)];
    
    const project = ProjectService.createProject(
      `Projekt ${chatState.projects.length + 1}`,
      randomIcon,
      '#' + Math.floor(Math.random()*16777215).toString(16).padStart(6, '0')
    );
    
    const newState = ProjectService.addProject(project);
    setChatState(newState);

    // Załaduj wiadomości nowej rozmowy
    if (newState.currentConversationId) {
      const conv = newState.conversations.find(c => c.id === newState.currentConversationId);
      if (conv) {
        setMessages(conv.messages);
        
        // Reset AI
        if (aiServiceRef.current) {
          aiServiceRef.current.startNewChat(config);
        }
      }
    }
  };

  const handleNewConversation = () => {
    if (!chatState.currentProjectId) return;
    
    const newState = ProjectService.addConversation(chatState.currentProjectId, currentModel);
    setChatState(newState);

    // Załaduj wiadomości nowej rozmowy
    if (newState.currentConversationId) {
      const conv = newState.conversations.find(c => c.id === newState.currentConversationId);
      if (conv) {
        setMessages(conv.messages);
        
        // Nowa rozmowa = nowa historia AI (ale może zachować kontekst projektu)
        if (aiServiceRef.current) {
          aiServiceRef.current.startNewChat(config);
        }
      }
    }
  };

  const handleDeleteProject = (projectId: string) => {
    const newState = ProjectService.deleteProject(projectId);
    setChatState(newState);

    // Załaduj wiadomości z nowej aktualnej rozmowy
    if (newState.currentConversationId) {
      const conv = newState.conversations.find(c => c.id === newState.currentConversationId);
      if (conv) {
        setMessages(conv.messages);
      }
    }
  };

  const handleDeleteConversation = (conversationId: string) => {
    const newState = ProjectService.deleteConversation(conversationId);
    setChatState(newState);

    // Załaduj wiadomości z nowej aktualnej rozmowy
    if (newState.currentConversationId) {
      const conv = newState.conversations.find(c => c.id === newState.currentConversationId);
      if (conv) {
        setMessages(conv.messages);
      }
    } else {
      setMessages([]);
    }
  };

  const handleUpdateProjectSettings = (projectId: string, settings: Partial<ProjectSettings>) => {
    const project = chatState.projects.find(p => p.id === projectId);
    if (project) {
      const newState = ProjectService.updateProject(projectId, {
        settings: { ...project.settings, ...settings }
      });
      setChatState(newState);
    }
  };

  // ===== OBSŁUGA CHATU =====

  const syncJournalWithAI = (text: string) => {
    setJournal(prev => {
      let updated = { ...prev };
      let changed = false;

      const titleMatch = text.match(/\[RAPORT:\s*(.*?)\]/);
      if (titleMatch) {
        updated.title = titleMatch[1].trim();
        changed = true;
      }

      const sectionMatch = text.match(/\[SEKCJA:\s*(.*?)\]/);
      if (sectionMatch) {
        const sectionTitle = sectionMatch[1].trim();
        const existing = updated.sections.find(c => c.title === sectionTitle);
        if (!existing) {
          updated.sections = [...updated.sections, {
            id: Date.now().toString(),
            title: sectionTitle,
            content: ''
          }];
          changed = true;
        }
      }

      const contentMatch = text.match(/\[ANALIZA\]([\s\S]*?)(\[\/ANALIZA\]|$)/);
      if (contentMatch) {
        const contentText = contentMatch[1].trim();
        const lastIdx = updated.sections.length - 1;
        if (lastIdx >= 0) {
          updated.sections[lastIdx].content = contentText;
          changed = true;
        }
      }

      return changed ? updated : prev;
    });
  };

  const handleSend = async () => {
    if ((!input.trim() && !attachedImage) || isGenerating || !aiServiceRef.current) return;

    const userMsg: Message = { 
      id: Date.now().toString(), 
      role: 'user', 
      content: attachedImage ? `${input}\n\n[Załączono obraz do analizy]` : input, 
      timestamp: new Date() 
    };
    
    setMessages(prev => [...prev, userMsg]);
    const currentInput = input;
    const currentImage = attachedImage;
    
    setInput('');
    setAttachedImage(null);
    setIsGenerating(true);

    const assistantMsgId = (Date.now() + 1).toString();
    setMessages(prev => [...prev, { 
      id: assistantMsgId, 
      role: 'assistant', 
      content: '...', 
      timestamp: new Date() 
    }]);

    try {
      await aiServiceRef.current.sendMessage(
        currentInput || "Przeanalizuj załączony obraz.", 
        currentImage || undefined, 
        (fullText) => {
          setMessages(prev => prev.map(m => 
            m.id === assistantMsgId ? { ...m, content: fullText } : m
          ));
          syncJournalWithAI(fullText);
        }
      );
    } catch (error) {
      console.error(error);
      setMessages(prev => prev.map(m => 
        m.id === assistantMsgId ? { ...m, content: "Wystąpił błąd podczas analizy." } : m
      ));
    } finally {
      setIsGenerating(false);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setAttachedImage(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleModelChange = (model: string) => {
    setCurrentModel(model);
    if (aiServiceRef.current) {
      aiServiceRef.current.setModel(model);
    }
  };

  const toggleRecording = () => {
    setIsRecording(!isRecording);
  };

  // Aktualny projekt
  const currentProject = chatState.projects.find(p => p.id === chatState.currentProjectId);

  return (
    <div className="flex h-screen bg-slate-100 overflow-hidden font-sans">
      <Sidebar 
        config={config} 
        onChange={(updates) => setConfig(prev => ({ ...prev, ...updates }))} 
        onExport={() => window.print()}
        onOpenNaturalMedicine={() => setShowNaturalMedicine(true)}
        onOpenReactionLab={() => setShowReactionLab(true)}
        onOpenChemicalSearch={() => setShowChemicalSearch(true)}
        onOpenProductionReport={() => setShowProductionReport(true)}
        onOpenDatabaseContribute={() => setShowDatabaseContribute(true)}
        missingCompoundsCount={missingCompoundsCount}
        projects={chatState.projects}
        conversations={chatState.conversations}
        currentProjectId={chatState.currentProjectId}
        currentConversationId={chatState.currentConversationId}
        onSelectProject={handleSelectProject}
        onSelectConversation={handleSelectConversation}
        onNewProject={handleNewProject}
        onNewConversation={handleNewConversation}
        onDeleteProject={handleDeleteProject}
        onDeleteConversation={handleDeleteConversation}
        onUpdateProjectSettings={handleUpdateProjectSettings}
      />

      <div className="flex-1 flex overflow-hidden">
        <section className="flex-1 flex flex-col border-r border-slate-200 bg-white relative">
          {/* Header */}
          <header className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
            <div className="flex items-center gap-3">
              {currentProject && (
                <span className="text-lg" title={currentProject.name}>{currentProject.icon}</span>
              )}
              <div>
                <h2 className="text-[10px] font-bold tracking-[3px] text-slate-400 uppercase">
                  {currentProject?.name || 'ChemLab AI'}
                </h2>
                <div className="flex items-center gap-2 mt-0.5">
                  <div className={`h-2 w-2 rounded-full ${isGenerating ? 'bg-orange-400 animate-pulse' : 'bg-blue-500'}`}></div>
                  <span className="text-[9px] font-mono text-slate-400">
                    {new Date().toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}
                  </span>
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <ModelSelector 
                aiService={aiServiceRef.current}
                onModelChange={handleModelChange}
              />
              <button 
                onClick={handleNewConversation} 
                className="text-[10px] px-3 py-2 bg-amber-600 text-white hover:bg-amber-500 rounded flex items-center gap-2 uppercase font-bold transition-all"
                title="Nowa rozmowa w projekcie"
              >
                <i className="fa-solid fa-plus"></i> Nowa
              </button>
              <button onClick={() => setShowChemicalSearch(true)} className="text-[10px] px-3 py-2 bg-blue-600 text-white hover:bg-blue-500 rounded flex items-center gap-2 uppercase font-bold transition-all" title="Baza chemiczna (100+ związków)">
                <i className="fa-solid fa-database"></i>
              </button>
              <button onClick={() => setShowNaturalMedicine(true)} className="text-[10px] px-3 py-2 bg-green-600 text-white hover:bg-green-500 rounded flex items-center gap-2 uppercase font-bold transition-all" title="Medycyna naturalna" aria-label="Medycyna naturalna">
                <i className="fa-solid fa-leaf"></i>
              </button>
              <button onClick={() => setShowMedicalAnalysis(true)} className="text-[10px] px-3 py-2 bg-red-600 text-white hover:bg-red-500 rounded flex items-center gap-2 uppercase font-bold transition-all" title="Analiza medyczna - choroby i patogeny" aria-label="Analiza medyczna">
                <i className="fa-solid fa-staff-snake"></i>
              </button>
              <button onClick={() => setShowReactionLab(true)} className="text-[10px] px-3 py-2 bg-purple-600 text-white hover:bg-purple-500 rounded flex items-center gap-2 uppercase font-bold transition-all" title="Laboratorium reakcji" aria-label="Laboratorium reakcji">
                <i className="fa-solid fa-flask-vial"></i>
              </button>
              <button onClick={() => setShowCrystallization(true)} className="text-[10px] px-3 py-2 bg-cyan-600 text-white hover:bg-cyan-500 rounded flex items-center gap-2 uppercase font-bold transition-all" title="Laboratorium krystalizacji" aria-label="Laboratorium krystalizacji">
                <i className="fa-solid fa-snowflake"></i>
              </button>
              <button onClick={() => setShowImageGenerator(true)} className="text-[10px] px-3 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white hover:from-purple-500 hover:to-pink-500 rounded flex items-center gap-2 uppercase font-bold transition-all" title="Generator obrazów AI" aria-label="Generator obrazów AI">
                <i className="fa-solid fa-image"></i>
              </button>
              <button onClick={() => setShowPromptTemplates(true)} className="text-[10px] px-3 py-2 bg-gradient-to-r from-amber-600 to-orange-600 text-white hover:from-amber-500 hover:to-orange-500 rounded flex items-center gap-2 uppercase font-bold transition-all" title="Generator promptów - szablony" aria-label="Generator promptów">
                <i className="fa-solid fa-wand-magic-sparkles"></i>
              </button>
              <button onClick={() => setShowVisualizer(true)} className="text-[10px] px-3 py-2 bg-slate-900 text-white hover:bg-slate-800 rounded flex items-center gap-2 uppercase font-bold transition-all" title="Wizualizacja 3D" aria-label="Wizualizacja 3D">
                <i className="fa-solid fa-atom"></i>
              </button>
              {/* 🆕 Przycisk do panelu akceptacji agenta */}
              {agentWorkItems.filter(w => w.status === 'pending').length > 0 && (
                <button 
                  onClick={() => setShowAgentApproval(true)} 
                  className="relative text-[10px] px-3 py-2 bg-gradient-to-r from-amber-500 to-orange-500 text-white hover:from-amber-400 hover:to-orange-400 rounded flex items-center gap-2 uppercase font-bold transition-all animate-pulse"
                  title="Prace agenta do akceptacji"
                >
                  <i className="fa-solid fa-robot"></i>
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-[8px] rounded-full flex items-center justify-center font-bold">
                    {agentWorkItems.filter(w => w.status === 'pending').length}
                  </span>
                </button>
              )}
            </div>
          </header>

          {/* Messages */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-8 space-y-8 pb-48">
            {messages.map((msg, index) => {
              // Znajdź poprzednie pytanie użytkownika dla tej odpowiedzi AI
              let previousUserMessage: string | undefined;
              if (msg.role === 'assistant' && index > 0) {
                for (let i = index - 1; i >= 0; i--) {
                  if (messages[i].role === 'user') {
                    previousUserMessage = messages[i].content;
                    break;
                  }
                }
              }
              return (
                <ChatMessage 
                  key={msg.id} 
                  message={msg}
                  previousUserMessage={previousUserMessage}
                  aiService={aiServiceRef.current}
                />
              );
            })}
          </div>

          {/* Input */}
          <div className="p-8 bg-gradient-to-t from-white via-white to-transparent absolute bottom-0 left-0 right-0 z-10">
            <div className="max-w-4xl mx-auto relative">
              {attachedImage && (
                <div className="absolute -top-20 left-4 bg-white p-2 rounded-lg shadow-xl border border-blue-100 flex items-center gap-3">
                  <img src={attachedImage} className="w-12 h-12 object-cover rounded" alt="Załączony obraz" />
                  <button onClick={() => setAttachedImage(null)} className="text-red-500 hover:text-red-700" title="Usuń obraz" aria-label="Usuń obraz">
                    <i className="fa-solid fa-circle-xmark"></i>
                  </button>
                </div>
              )}
              
              <div className="bg-slate-50 border border-slate-200 rounded-2xl shadow-lg focus-within:ring-4 focus-within:ring-blue-50/50 focus-within:border-blue-400 transition-all overflow-hidden">
                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), handleSend())}
                  placeholder="Zadaj pytanie chemiczne..."
                  className="w-full bg-transparent p-5 pr-16 focus:outline-none h-24 resize-none text-sm font-mono"
                />
                
                <div className="flex items-center justify-between p-3 border-t border-slate-100 bg-white/50">
                  <div className="flex items-center gap-1 bg-slate-100/80 rounded-full px-2 py-1 ml-2">
                    <button 
                      onClick={() => fileInputRef.current?.click()}
                      className="w-8 h-8 flex items-center justify-center text-slate-500 hover:text-blue-600 hover:bg-white rounded-full transition-all"
                      title="Analiza obrazu"
                    >
                      <i className="fa-solid fa-camera"></i>
                    </button>
                    <div className="w-[1px] h-4 bg-slate-300 mx-1"></div>
                    <button 
                      onClick={toggleRecording}
                      className={`w-8 h-8 flex items-center justify-center rounded-full transition-all ${isRecording ? 'text-red-500 bg-red-50' : 'text-slate-500 hover:text-blue-600 hover:bg-white'}`}
                      title="Nagrywanie głosu" aria-label="Nagrywanie głosu"
                    >
                      <i className={`fa-solid ${isRecording ? 'fa-microphone-lines animate-pulse' : 'fa-microphone'}`}></i>
                    </button>
                  </div>

                  <button 
                    onClick={handleSend} 
                    disabled={isGenerating}
                    className="mr-2 w-10 h-10 bg-blue-600 text-white rounded-xl hover:bg-blue-500 flex items-center justify-center transition-all shadow-md active:scale-95 disabled:opacity-50"
                    title="Wyślij wiadomość" aria-label="Wyślij wiadomość"
                  >
                    <i className={`fa-solid ${isGenerating ? 'fa-spinner fa-spin' : 'fa-paper-plane'}`}></i>
                  </button>
                </div>
              </div>
              <input type="file" ref={fileInputRef} onChange={handleImageUpload} accept="image/*" className="hidden" title="Wybierz obraz" aria-label="Wybierz obraz" />
            </div>
          </div>
        </section>

        {/* Tools Panel - prawy panel z narzędziami */}
        <ToolsPanel 
          journal={journal}
          onUpdateJournal={(j) => setJournal(j)}
          onSendToChat={(message) => setInput(message)}
          onOpenCrystallization={() => setShowCrystallization(true)}
        />
      </div>

      {/* Modals */}
      <MoleculeVisualizer isOpen={showVisualizer} onClose={() => setShowVisualizer(false)} />
      
      <ReactionLab
        isOpen={showReactionLab}
        onClose={() => setShowReactionLab(false)}
        onSendToChat={(message) => {
          setInput(message);
          setShowReactionLab(false);
        }}
      />

      <NaturalMedicinePanel
        isOpen={showNaturalMedicine}
        onClose={() => setShowNaturalMedicine(false)}
        onSendToChat={(message) => {
          setInput(message);
          setShowNaturalMedicine(false);
        }}
      />

      <ChemicalSearchPanel
        isOpen={showChemicalSearch}
        onClose={() => setShowChemicalSearch(false)}
        onSendToChat={(message) => {
          setInput(message);
          setShowChemicalSearch(false);
        }}
      />

      <ProductionReportPanel
        isOpen={showProductionReport}
        onClose={() => setShowProductionReport(false)}
        onSendToChat={(message) => {
          setInput(message);
          setShowProductionReport(false);
        }}
      />

      <MedicalAnalysisPanel
        isOpen={showMedicalAnalysis}
        onClose={() => setShowMedicalAnalysis(false)}
        onSendToChat={(message) => {
          setInput(message);
          setShowMedicalAnalysis(false);
        }}
      />

      <QuickImageGenerator
        isOpen={showImageGenerator}
        onClose={() => setShowImageGenerator(false)}
      />

      {/* 📝 GENERATOR PROMPTÓW */}
      <PromptTemplatesPanel
        isOpen={showPromptTemplates}
        onClose={() => setShowPromptTemplates(false)}
        onSelectPrompt={(prompt) => {
          setInput(prompt);
          setShowPromptTemplates(false);
        }}
      />

      {/* 🆕 PANEL DODAWANIA DO BAZY */}
      <DatabaseContributePanel
        isOpen={showDatabaseContribute}
        onClose={() => setShowDatabaseContribute(false)}
        onCompoundAdded={() => {
          fetchMissingCount();  // Odśwież licznik po dodaniu
        }}
      />

      {/* 🆕 PANEL KRYSTALIZACJI V2 - wiele produktów */}
      <CrystallizationPanel
        isOpen={showCrystallization}
        onClose={() => setShowCrystallization(false)}
        onAskAI={(question) => {
          setInput(question);
          setShowCrystallization(false);
        }}
        onRequestApproval={handleAgentWorkRequest}
      />

      {/* 🆕 PANEL AKCEPTACJI AGENTA */}
      <AgentApprovalPanel
        isOpen={showAgentApproval}
        onClose={() => setShowAgentApproval(false)}
        workItems={agentWorkItems}
        onApprove={handleApproveWork}
        onReject={handleRejectWork}
        onApproveAll={() => {
          setAgentWorkItems(prev => 
            prev.map(item => item.status === 'pending' ? { ...item, status: 'approved' as const } : item)
          );
        }}
        onModify={(id, newData) => {
          setAgentWorkItems(prev =>
            prev.map(item => item.id === id ? { ...item, data: newData, status: 'modified' as const } : item)
          );
        }}
      />

      {/* 🆕 AGENT ACTIVITY OVERLAY - pokazuje co agent robi */}
      <AgentActivityOverlay isVisible={true} />
    </div>
  );
};

export default App;
