/**
 * Serwis zarządzania rozmowami - zapisuje do localStorage
 */

import { Conversation, Message } from '../types';

const STORAGE_KEY = 'chemlab_conversations';
const CURRENT_CONV_KEY = 'chemlab_current_conversation';

export class ConversationService {
  
  /**
   * Pobiera wszystkie zapisane rozmowy
   */
  static getAllConversations(): Conversation[] {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      if (!data) return [];
      const conversations = JSON.parse(data);
      // Konwertuj daty
      return conversations.map((c: any) => ({
        ...c,
        createdAt: new Date(c.createdAt),
        updatedAt: new Date(c.updatedAt),
        messages: c.messages.map((m: any) => ({
          ...m,
          timestamp: new Date(m.timestamp)
        }))
      }));
    } catch {
      return [];
    }
  }

  /**
   * Zapisuje wszystkie rozmowy
   */
  static saveAllConversations(conversations: Conversation[]): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(conversations));
    } catch (e) {
      console.error('Błąd zapisu rozmów:', e);
    }
  }

  /**
   * Pobiera pojedynczą rozmowę
   */
  static getConversation(id: string): Conversation | null {
    const all = this.getAllConversations();
    return all.find(c => c.id === id) || null;
  }

  /**
   * Tworzy nową rozmowę
   */
  static createConversation(model?: string): Conversation {
    const now = new Date();
    const conversation: Conversation = {
      id: `conv_${Date.now()}`,
      title: `Rozmowa ${now.toLocaleDateString('pl-PL')} ${now.toLocaleTimeString('pl-PL', {hour: '2-digit', minute: '2-digit'})}`,
      messages: [{
        id: 'welcome',
        role: 'assistant',
        content: 'Dzień dobry. Jestem **Dr. Chemikus**. Twoje laboratorium jest gotowe. \n\nZaładuj dane w panelu biblioteki lub prześlij zdjęcie struktury do analizy.',
        timestamp: now
      }],
      createdAt: now,
      updatedAt: now,
      model
    };

    const all = this.getAllConversations();
    all.unshift(conversation); // Dodaj na początek
    this.saveAllConversations(all);
    this.setCurrentConversationId(conversation.id);

    return conversation;
  }

  /**
   * Aktualizuje rozmowę
   */
  static updateConversation(conversation: Conversation): void {
    const all = this.getAllConversations();
    const index = all.findIndex(c => c.id === conversation.id);
    
    conversation.updatedAt = new Date();
    
    // Automatycznie generuj tytuł z pierwszej wiadomości użytkownika
    if (conversation.title.startsWith('Rozmowa ')) {
      const firstUserMsg = conversation.messages.find(m => m.role === 'user');
      if (firstUserMsg) {
        conversation.title = firstUserMsg.content.slice(0, 40) + (firstUserMsg.content.length > 40 ? '...' : '');
      }
    }

    if (index >= 0) {
      all[index] = conversation;
    } else {
      all.unshift(conversation);
    }
    
    this.saveAllConversations(all);
  }

  /**
   * Usuwa rozmowę
   */
  static deleteConversation(id: string): void {
    const all = this.getAllConversations();
    const filtered = all.filter(c => c.id !== id);
    this.saveAllConversations(filtered);
  }

  /**
   * Pobiera ID aktualnej rozmowy
   */
  static getCurrentConversationId(): string | null {
    return localStorage.getItem(CURRENT_CONV_KEY);
  }

  /**
   * Ustawia aktualną rozmowę
   */
  static setCurrentConversationId(id: string): void {
    localStorage.setItem(CURRENT_CONV_KEY, id);
  }

  /**
   * Pobiera lub tworzy aktualną rozmowę
   */
  static getCurrentOrCreate(model?: string): Conversation {
    const currentId = this.getCurrentConversationId();
    if (currentId) {
      const conversation = this.getConversation(currentId);
      if (conversation) return conversation;
    }
    return this.createConversation(model);
  }

  /**
   * Eksportuje rozmowę jako tekst
   */
  static exportAsText(conversation: Conversation): string {
    let text = `# ${conversation.title}\n`;
    text += `Data: ${conversation.createdAt.toLocaleString('pl-PL')}\n`;
    text += `Model: ${conversation.model || 'nieznany'}\n\n`;
    text += '---\n\n';
    
    for (const msg of conversation.messages) {
      const role = msg.role === 'user' ? '👤 Ty' : '🤖 Dr. Chemikus';
      text += `### ${role}\n${msg.content}\n\n`;
    }
    
    return text;
  }
}
