/**
 * ProjectService - zarządzanie projektami i rozmowami
 * 
 * Struktura:
 * - Projekt ma własne ustawienia (charakter AI)
 * - Projekt zawiera wiele rozmów
 * - AI pamięta kontekst z rozmów w projekcie
 */

import { Message } from '../types';
import { 
  Project, 
  Conversation, 
  ChatState, 
  ProjectSettings,
  DEFAULT_PROJECT_SETTINGS 
} from '../types/project';

const STORAGE_KEY = 'chemlab_chat_state';

export class ProjectService {
  
  // ========================================
  // ZARZĄDZANIE STANEM
  // ========================================
  
  /**
   * Pobiera cały stan aplikacji
   */
  static getState(): ChatState {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      if (!data) {
        return this.createInitialState();
      }
      const state = JSON.parse(data);
      return this.hydrateState(state);
    } catch {
      return this.createInitialState();
    }
  }

  /**
   * Zapisuje cały stan
   */
  static saveState(state: ChatState): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.error('Błąd zapisu stanu:', e);
    }
  }

  /**
   * Tworzy początkowy stan z domyślnym projektem
   */
  private static createInitialState(): ChatState {
    const defaultProject = this.createProject('ChemLab Studio', '🧪', '#3b82f6');
    const defaultConversation = this.createConversationForProject(defaultProject.id);
    
    const state: ChatState = {
      projects: [defaultProject],
      conversations: [defaultConversation],
      currentProjectId: defaultProject.id,
      currentConversationId: defaultConversation.id,
    };
    
    this.saveState(state);
    return state;
  }

  /**
   * Konwertuje daty ze stringów na obiekty Date
   */
  private static hydrateState(state: any): ChatState {
    return {
      ...state,
      projects: state.projects.map((p: any) => ({
        ...p,
        createdAt: new Date(p.createdAt),
        updatedAt: new Date(p.updatedAt),
      })),
      conversations: state.conversations.map((c: any) => ({
        ...c,
        createdAt: new Date(c.createdAt),
        updatedAt: new Date(c.updatedAt),
        messages: c.messages.map((m: any) => ({
          ...m,
          timestamp: new Date(m.timestamp),
        })),
      })),
    };
  }

  // ========================================
  // PROJEKTY
  // ========================================

  /**
   * Tworzy nowy projekt
   */
  static createProject(
    name: string = 'Nowy projekt',
    icon: string = '📁',
    color: string = '#6366f1',
    settings: Partial<ProjectSettings> = {}
  ): Project {
    const now = new Date();
    const project: Project = {
      id: `proj_${Date.now()}`,
      name,
      icon,
      color,
      settings: { ...DEFAULT_PROJECT_SETTINGS, ...settings },
      conversationIds: [],
      createdAt: now,
      updatedAt: now,
    };
    return project;
  }

  /**
   * Dodaje projekt do stanu
   */
  static addProject(project: Project): ChatState {
    const state = this.getState();
    state.projects.push(project);
    state.currentProjectId = project.id;
    
    // Stwórz pierwszą rozmowę w projekcie
    const conv = this.createConversationForProject(project.id);
    state.conversations.push(conv);
    project.conversationIds.push(conv.id);
    state.currentConversationId = conv.id;
    
    this.saveState(state);
    return state;
  }

  /**
   * Aktualizuje projekt
   */
  static updateProject(projectId: string, updates: Partial<Project>): ChatState {
    const state = this.getState();
    const index = state.projects.findIndex(p => p.id === projectId);
    if (index >= 0) {
      state.projects[index] = {
        ...state.projects[index],
        ...updates,
        updatedAt: new Date(),
      };
      this.saveState(state);
    }
    return state;
  }

  /**
   * Usuwa projekt i wszystkie jego rozmowy
   */
  static deleteProject(projectId: string): ChatState {
    const state = this.getState();
    const project = state.projects.find(p => p.id === projectId);
    
    if (project) {
      // Usuń wszystkie rozmowy projektu
      state.conversations = state.conversations.filter(
        c => c.projectId !== projectId
      );
      
      // Usuń projekt
      state.projects = state.projects.filter(p => p.id !== projectId);
      
      // Jeśli usunięto aktualny projekt, przełącz na inny
      if (state.currentProjectId === projectId) {
        if (state.projects.length > 0) {
          state.currentProjectId = state.projects[0].id;
          const projectConvs = state.conversations.filter(
            c => c.projectId === state.currentProjectId
          );
          state.currentConversationId = projectConvs[0]?.id || null;
        } else {
          // Stwórz nowy domyślny projekt
          return this.createInitialState();
        }
      }
      
      this.saveState(state);
    }
    return state;
  }

  /**
   * Pobiera projekt po ID
   */
  static getProject(projectId: string): Project | null {
    const state = this.getState();
    return state.projects.find(p => p.id === projectId) || null;
  }

  /**
   * Pobiera wszystkie projekty
   */
  static getAllProjects(): Project[] {
    return this.getState().projects;
  }

  // ========================================
  // ROZMOWY
  // ========================================

  /**
   * Tworzy nową rozmowę dla projektu
   */
  static createConversationForProject(
    projectId: string,
    model?: string
  ): Conversation {
    const now = new Date();
    const conversation: Conversation = {
      id: `conv_${Date.now()}`,
      projectId,
      title: `Rozmowa ${now.toLocaleDateString('pl-PL')} ${now.toLocaleTimeString('pl-PL', { hour: '2-digit', minute: '2-digit' })}`,
      messages: [{
        id: 'welcome',
        role: 'assistant',
        content: '🧪 **Dr. Chemikus** gotowy do pracy. Możesz kontynuować poprzednie badania lub rozpocząć nowe.\n\nO czym chcesz porozmawiać?',
        timestamp: now,
      }],
      model,
      createdAt: now,
      updatedAt: now,
    };
    return conversation;
  }

  /**
   * Dodaje nową rozmowę do projektu
   */
  static addConversation(projectId: string, model?: string): ChatState {
    const state = this.getState();
    const project = state.projects.find(p => p.id === projectId);
    
    if (project) {
      const conv = this.createConversationForProject(projectId, model);
      state.conversations.push(conv);
      project.conversationIds.push(conv.id);
      project.updatedAt = new Date();
      state.currentConversationId = conv.id;
      this.saveState(state);
    }
    
    return state;
  }

  /**
   * Aktualizuje rozmowę
   */
  static updateConversation(conversation: Conversation): ChatState {
    const state = this.getState();
    const index = state.conversations.findIndex(c => c.id === conversation.id);
    
    if (index >= 0) {
      // Auto-tytuł z pierwszej wiadomości użytkownika
      if (conversation.title.startsWith('Rozmowa ')) {
        const firstUserMsg = conversation.messages.find(m => m.role === 'user');
        if (firstUserMsg) {
          conversation.title = firstUserMsg.content.slice(0, 50) + 
            (firstUserMsg.content.length > 50 ? '...' : '');
        }
      }
      
      conversation.updatedAt = new Date();
      state.conversations[index] = conversation;
      this.saveState(state);
    }
    
    return state;
  }

  /**
   * Usuwa rozmowę
   */
  static deleteConversation(conversationId: string): ChatState {
    const state = this.getState();
    const conv = state.conversations.find(c => c.id === conversationId);
    
    if (conv) {
      // Usuń z listy projektu
      const project = state.projects.find(p => p.id === conv.projectId);
      if (project) {
        project.conversationIds = project.conversationIds.filter(
          id => id !== conversationId
        );
        project.updatedAt = new Date();
      }
      
      // Usuń rozmowę
      state.conversations = state.conversations.filter(c => c.id !== conversationId);
      
      // Jeśli usunięto aktualną, przełącz na inną
      if (state.currentConversationId === conversationId) {
        const projectConvs = state.conversations.filter(
          c => c.projectId === state.currentProjectId
        );
        if (projectConvs.length > 0) {
          state.currentConversationId = projectConvs[0].id;
        } else if (state.currentProjectId) {
          // Stwórz nową rozmowę w projekcie
          const newState = this.addConversation(state.currentProjectId);
          return newState;
        }
      }
      
      this.saveState(state);
    }
    
    return state;
  }

  /**
   * Pobiera rozmowę po ID
   */
  static getConversation(conversationId: string): Conversation | null {
    const state = this.getState();
    return state.conversations.find(c => c.id === conversationId) || null;
  }

  /**
   * Pobiera wszystkie rozmowy projektu
   */
  static getProjectConversations(projectId: string): Conversation[] {
    const state = this.getState();
    return state.conversations
      .filter(c => c.projectId === projectId)
      .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
  }

  // ========================================
  // KONTEKST MIĘDZY-ROZMOWOWY
  // ========================================

  /**
   * Pobiera kontekst ze wszystkich rozmów w projekcie
   * (dla AI, gdy shareContext = true)
   */
  static getProjectContext(projectId: string): string {
    const project = this.getProject(projectId);
    if (!project || !project.settings.shareContext) {
      return '';
    }

    const conversations = this.getProjectConversations(projectId);
    if (conversations.length <= 1) {
      return '';
    }

    // Zbierz podsumowania lub kluczowe wiadomości z innych rozmów
    const contextParts: string[] = [];
    
    for (const conv of conversations) {
      if (conv.summary) {
        contextParts.push(`[${conv.title}]: ${conv.summary}`);
      } else {
        // Weź ostatnie 2-3 wymiany z rozmowy
        const userMessages = conv.messages.filter(m => m.role === 'user').slice(-3);
        if (userMessages.length > 0) {
          contextParts.push(`[${conv.title}]: Tematy: ${userMessages.map(m => m.content.slice(0, 50)).join(', ')}`);
        }
      }
    }

    if (contextParts.length === 0) return '';

    return `\n\n# KONTEKST Z INNYCH ROZMÓW W PROJEKCIE
Użytkownik prowadził wcześniej następujące rozmowy w tym projekcie:
${contextParts.join('\n')}
---
Możesz odwoływać się do tych tematów jeśli są istotne.`;
  }

  /**
   * Generuje podsumowanie rozmowy (do wywołania po dłuższej rozmowie)
   */
  static generateConversationSummary(conversation: Conversation): string {
    const userMessages = conversation.messages.filter(m => m.role === 'user');
    const topics = userMessages.slice(0, 5).map(m => m.content.slice(0, 100));
    return `Tematy: ${topics.join('; ')}`;
  }

  // ========================================
  // NAWIGACJA
  // ========================================

  /**
   * Ustawia aktualny projekt i rozmowę
   */
  static setCurrentProject(projectId: string): ChatState {
    const state = this.getState();
    state.currentProjectId = projectId;
    
    // Znajdź ostatnią rozmowę w projekcie
    const projectConvs = this.getProjectConversations(projectId);
    state.currentConversationId = projectConvs[0]?.id || null;
    
    // Jeśli projekt nie ma rozmów, stwórz jedną
    if (!state.currentConversationId) {
      const conv = this.createConversationForProject(projectId);
      state.conversations.push(conv);
      const project = state.projects.find(p => p.id === projectId);
      if (project) {
        project.conversationIds.push(conv.id);
      }
      state.currentConversationId = conv.id;
    }
    
    this.saveState(state);
    return state;
  }

  /**
   * Ustawia aktualną rozmowę
   */
  static setCurrentConversation(conversationId: string): ChatState {
    const state = this.getState();
    const conv = state.conversations.find(c => c.id === conversationId);
    
    if (conv) {
      state.currentConversationId = conversationId;
      state.currentProjectId = conv.projectId;
      this.saveState(state);
    }
    
    return state;
  }

  // ========================================
  // MIGRACJA ZE STAREGO FORMATU
  // ========================================

  /**
   * Migruje stare rozmowy do nowego systemu projektów
   */
  static migrateOldConversations(): void {
    try {
      const oldData = localStorage.getItem('chemlab_conversations');
      if (!oldData) return;

      const oldConversations = JSON.parse(oldData);
      if (!Array.isArray(oldConversations) || oldConversations.length === 0) return;

      console.log(`Migracja ${oldConversations.length} starych rozmów...`);

      const state = this.getState();
      const defaultProjectId = state.projects[0]?.id;
      
      if (!defaultProjectId) return;

      for (const oldConv of oldConversations) {
        // Sprawdź czy już nie zmigrowano
        if (state.conversations.some(c => c.id === oldConv.id)) continue;

        const newConv: Conversation = {
          id: oldConv.id,
          projectId: defaultProjectId,
          title: oldConv.title || 'Zmigrowana rozmowa',
          messages: oldConv.messages.map((m: any) => ({
            ...m,
            timestamp: new Date(m.timestamp),
          })),
          model: oldConv.model,
          createdAt: new Date(oldConv.createdAt),
          updatedAt: new Date(oldConv.updatedAt),
        };

        state.conversations.push(newConv);
        const project = state.projects.find(p => p.id === defaultProjectId);
        if (project && !project.conversationIds.includes(newConv.id)) {
          project.conversationIds.push(newConv.id);
        }
      }

      this.saveState(state);
      
      // Usuń stare dane po migracji
      localStorage.removeItem('chemlab_conversations');
      localStorage.removeItem('chemlab_current_conversation');
      
      console.log('Migracja zakończona!');
    } catch (e) {
      console.error('Błąd migracji:', e);
    }
  }
}
