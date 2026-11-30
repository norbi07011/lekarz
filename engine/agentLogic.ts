/**
 * ═══════════════════════════════════════════════════════════════
 * 🎯 AGENT LOGIC - Warstwa decyzyjna agenta
 * ═══════════════════════════════════════════════════════════════
 * 
 * Ta warstwa definiuje REGUŁY dla AI:
 * - Kiedy pytać użytkownika
 * - Kiedy można uruchomić kalkulator
 * - Co AI MOŻE a czego NIE MOŻE
 * 
 * AI NIE LICZY - tylko:
 * - Sprawdza stan produktów
 * - Zadaje pytania
 * - Wywołuje silnik (po zgodzie)
 * - Opisuje wyniki (bez zmieniania liczb)
 */

import { Product, ProductInput, ProductState } from './types';
import { validateProductInput, ValidationResult } from './crystallizationCalculator';

// ═══════════════════════════════════════════════════════════════
// DECYZJE AGENTA - Co agent powinien zrobić
// ═══════════════════════════════════════════════════════════════

export type AgentDecision = 
  | { action: 'ask_missing_data'; missing_fields: string[]; product_id: string }
  | { action: 'ask_confirmation'; message: string; ready_products: string[] }
  | { action: 'run_calculator'; products: ProductInput[] }
  | { action: 'show_error'; errors: string[] }
  | { action: 'describe_results'; /* AI opisuje wyniki */ };

// ═══════════════════════════════════════════════════════════════
// ANALIZA STANU - Sprawdź wszystkie produkty
// ═══════════════════════════════════════════════════════════════

export interface ProductsAnalysis {
  total: number;
  ready: string[];           // ID produktów gotowych
  draft: string[];           // ID produktów niekompletnych
  calculated: string[];      // ID produktów już policzonych
  errors: string[];          // ID produktów z błędami
  all_ready: boolean;        // Czy wszystkie są gotowe?
  any_ready: boolean;        // Czy którykolwiek jest gotowy?
}

/**
 * Analizuje stan wszystkich produktów
 */
export function analyzeProducts(products: Product[]): ProductsAnalysis {
  const ready: string[] = [];
  const draft: string[] = [];
  const calculated: string[] = [];
  const errors: string[] = [];

  for (const p of products) {
    switch (p.state) {
      case 'ready':
        ready.push(p.input.id);
        break;
      case 'draft':
        draft.push(p.input.id);
        break;
      case 'calculated':
        calculated.push(p.input.id);
        break;
      case 'error':
        errors.push(p.input.id);
        break;
    }
  }

  return {
    total: products.length,
    ready,
    draft,
    calculated,
    errors,
    all_ready: ready.length === products.length && products.length > 0,
    any_ready: ready.length > 0,
  };
}

// ═══════════════════════════════════════════════════════════════
// GŁÓWNA FUNKCJA DECYZYJNA
// ═══════════════════════════════════════════════════════════════

/**
 * Określa co agent powinien zrobić
 * 
 * REGUŁY:
 * 1. Jeśli są produkty z błędami → pokaż błędy
 * 2. Jeśli są niekompletne produkty → zapytaj o brakujące dane
 * 3. Jeśli są gotowe produkty → zapytaj o zgodę na obliczenia
 * 4. Po zgodzie → uruchom kalkulator
 */
export function decideAgentAction(
  products: Product[],
  userConfirmed: boolean = false
): AgentDecision {
  
  const analysis = analyzeProducts(products);

  // PRZYPADEK 1: Brak produktów
  if (analysis.total === 0) {
    return {
      action: 'show_error',
      errors: ['Nie ma żadnych produktów do obliczenia. Dodaj produkt najpierw.'],
    };
  }

  // PRZYPADEK 2: Są produkty z błędami
  if (analysis.errors.length > 0) {
    const errorMessages: string[] = [];
    for (const id of analysis.errors) {
      const product = products.find(p => p.input.id === id);
      if (product) {
        errorMessages.push(
          `Produkt "${product.input.name}": ${product.validation_errors.join(', ')}`
        );
      }
    }
    return {
      action: 'show_error',
      errors: errorMessages,
    };
  }

  // PRZYPADEK 3: Są niekompletne produkty
  if (analysis.draft.length > 0) {
    const firstDraft = products.find(p => p.input.id === analysis.draft[0]);
    if (firstDraft) {
      const validation = validateProductInput(firstDraft.input);
      return {
        action: 'ask_missing_data',
        missing_fields: validation.errors,
        product_id: firstDraft.input.id,
      };
    }
  }

  // PRZYPADEK 4: Są gotowe produkty
  if (analysis.any_ready) {
    // Jeśli użytkownik już potwierdził → uruchom kalkulator
    if (userConfirmed) {
      const readyProducts = products
        .filter(p => p.state === 'ready')
        .map(p => p.input);
      
      return {
        action: 'run_calculator',
        products: readyProducts,
      };
    }
    
    // Jeśli nie potwierdził → zapytaj
    const readyCount = analysis.ready.length;
    const message = readyCount === 1
      ? `Produkt jest gotowy do obliczeń. Czy uruchomić kalkulator krystalizacji?`
      : `${readyCount} produkty są gotowe do obliczeń. Czy uruchomić kalkulator krystalizacji?`;
    
    return {
      action: 'ask_confirmation',
      message,
      ready_products: analysis.ready,
    };
  }

  // PRZYPADEK 5: Wszystko już policzone
  if (analysis.calculated.length === analysis.total) {
    return {
      action: 'describe_results',
    };
  }

  // Fallback
  return {
    action: 'show_error',
    errors: ['Nieoczekiwany stan produktów.'],
  };
}

// ═══════════════════════════════════════════════════════════════
// GENEROWANIE KOMUNIKATÓW DLA AI
// ═══════════════════════════════════════════════════════════════

/**
 * Generuje komunikat który AI powinna pokazać użytkownikowi
 */
export function generateAgentMessage(decision: AgentDecision): string {
  switch (decision.action) {
    case 'ask_missing_data':
      return `⚠️ Produkt wymaga uzupełnienia:\n${decision.missing_fields.map(f => `• ${f}`).join('\n')}\n\nCzy chcesz podać brakujące dane?`;
    
    case 'ask_confirmation':
      return `✅ ${decision.message}\n\n👉 **Odpowiedz "tak" aby uruchomić kalkulator.**`;
    
    case 'show_error':
      return `❌ Błędy:\n${decision.errors.map(e => `• ${e}`).join('\n')}`;
    
    case 'run_calculator':
      return `🧮 Uruchamiam kalkulator dla ${decision.products.length} produktów...`;
    
    case 'describe_results':
      return `📊 Obliczenia zakończone. Wyniki są dostępne w kalkulatorze.`;
    
    default:
      return 'Nieznana akcja.';
  }
}

// ═══════════════════════════════════════════════════════════════
// EKSPORT
// ═══════════════════════════════════════════════════════════════

export const AgentLogic = {
  analyzeProducts,
  decideAgentAction,
  generateAgentMessage,
};

export default AgentLogic;
