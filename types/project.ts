/**
 * SYSTEM PROJEKTÓW I ROZMÓW
 * Struktura jak w ChatGPT:
 * - Projekt ma własne ustawienia (charakter AI, styl)
 * - Projekt może mieć wiele rozmów
 * - AI pamięta kontekst ze wszystkich rozmów w projekcie
 */

import { Message, ScienceConfig } from '../types';

// ===== USTAWIENIA PROJEKTU =====
export interface ProjectSettings {
  /** Nazwa modelu AI używanego w projekcie */
  defaultModel: string;
  
  /** Niestandardowa instrukcja systemowa - charakter AI */
  customInstruction?: string;
  
  /** Styl odpowiedzi (akademicki, praktyczny, etc.) */
  responseStyle: 'academic' | 'practical' | 'casual' | 'detailed';
  
  /** Czy AI ma pamiętać kontekst ze wszystkich rozmów w projekcie */
  shareContext: boolean;
  
  /** Język odpowiedzi */
  language: 'pl' | 'en';
  
  /** Dziedzina chemii */
  field?: string;
  
  /** Dodatkowe źródła wiedzy dla projektu */
  knowledgeBase?: string[];
}

// ===== PROJEKT =====
export interface Project {
  id: string;
  name: string;
  description?: string;
  icon?: string; // emoji
  color?: string; // hex color for UI
  settings: ProjectSettings;
  conversationIds: string[]; // lista ID rozmów w projekcie
  createdAt: Date;
  updatedAt: Date;
}

// ===== ROZMOWA =====
export interface Conversation {
  id: string;
  projectId: string; // do którego projektu należy
  title: string;
  messages: Message[];
  model?: string;
  createdAt: Date;
  updatedAt: Date;
  /** Podsumowanie rozmowy dla kontekstu między-rozmowowego */
  summary?: string;
}

// ===== STAN APLIKACJI =====
export interface ChatState {
  projects: Project[];
  conversations: Conversation[];
  currentProjectId: string | null;
  currentConversationId: string | null;
}

// ===== DOMYŚLNE WARTOŚCI =====
export const DEFAULT_PROJECT_SETTINGS: ProjectSettings = {
  defaultModel: 'qwen2.5:14b',
  responseStyle: 'academic',
  shareContext: true,
  language: 'pl',
};

export const DEFAULT_PROJECT: Omit<Project, 'id' | 'createdAt' | 'updatedAt'> = {
  name: 'Nowy projekt',
  icon: '🧪',
  color: '#f59e0b',
  settings: DEFAULT_PROJECT_SETTINGS,
  conversationIds: [],
};
