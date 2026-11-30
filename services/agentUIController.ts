/**
 * ╔══════════════════════════════════════════════════════════════════════════════╗
 * ║                    AGENT UI CONTROLLER                                        ║
 * ║        System kontroli interfejsu przez AI - WIDZISZ CO AGENT ROBI!          ║
 * ╚══════════════════════════════════════════════════════════════════════════════╝
 * 
 * Agent może:
 * - Otwierać panele/podstrony
 * - Wpisywać dane w formularze
 * - Klikać przyciski
 * - Wybierać z list rozwijanych
 * - Scrollować
 * 
 * WSZYSTKO Z ANIMACJĄ - użytkownik WIDZI co agent robi!
 */

export type AgentActionType = 
  | 'open_panel'        // Otwórz panel
  | 'close_panel'       // Zamknij panel
  | 'fill_input'        // Wpisz tekst
  | 'select_option'     // Wybierz z listy
  | 'click_button'      // Kliknij przycisk
  | 'scroll_to'         // Przewiń do elementu
  | 'highlight'         // Podświetl element
  | 'wait'              // Poczekaj
  | 'speak'             // Agent "mówi" co robi
  | 'show_result';      // Pokaż wynik

export interface AgentAction {
  id: string;
  type: AgentActionType;
  target?: string;        // ID elementu lub nazwa panelu
  value?: string | number; // Wartość do wpisania/wybrania
  delay?: number;         // Opóźnienie przed akcją (ms)
  description?: string;   // Co agent mówi że robi
}

export interface AgentActionSequence {
  id: string;
  name: string;
  description: string;
  actions: AgentAction[];
}

// Callbacks do kontroli UI z App.tsx
type PanelController = {
  openCrystallization: () => void;
  closeCrystallization: () => void;
  openReactionLab: () => void;
  closeReactionLab: () => void;
  openNaturalMedicine: () => void;
  closeNaturalMedicine: () => void;
  openChemicalSearch: () => void;
  closeChemicalSearch: () => void;
  openToolsPanel: () => void;
  setActiveTab: (tab: string) => void;
  sendToChat: (message: string) => void;
};

class AgentUIController {
  private isExecuting: boolean = false;
  private currentAction: AgentAction | null = null;
  private actionQueue: AgentAction[] = [];
  private panelController: PanelController | null = null;
  private onActionCallback: ((action: AgentAction, status: 'start' | 'complete') => void) | null = null;
  private onSpeakCallback: ((text: string) => void) | null = null;

  // ═══════════════════════════════════════════════════════════════
  // 🔧 INICJALIZACJA
  // ═══════════════════════════════════════════════════════════════

  /**
   * Rejestruje kontroler paneli z App.tsx
   */
  registerPanelController(controller: PanelController) {
    this.panelController = controller;
    console.log('[AgentUI] Panel controller registered');
  }

  /**
   * Callback wywoływany gdy agent wykonuje akcję
   */
  onAction(callback: (action: AgentAction, status: 'start' | 'complete') => void) {
    this.onActionCallback = callback;
  }

  /**
   * Callback gdy agent "mówi"
   */
  onSpeak(callback: (text: string) => void) {
    this.onSpeakCallback = callback;
  }

  // ═══════════════════════════════════════════════════════════════
  // 🎬 WYKONYWANIE AKCJI
  // ═══════════════════════════════════════════════════════════════

  /**
   * Wykonuje sekwencję akcji
   */
  async executeSequence(sequence: AgentActionSequence): Promise<void> {
    if (this.isExecuting) {
      console.warn('[AgentUI] Already executing a sequence');
      return;
    }

    this.isExecuting = true;
    this.speak(`🤖 Rozpoczynam: ${sequence.description}`);

    try {
      for (const action of sequence.actions) {
        await this.executeAction(action);
      }
      this.speak('✅ Gotowe!');
    } catch (error) {
      this.speak(`❌ Błąd: ${error}`);
    } finally {
      this.isExecuting = false;
    }
  }

  /**
   * Wykonuje pojedynczą akcję
   */
  async executeAction(action: AgentAction): Promise<void> {
    this.currentAction = action;
    
    // Opóźnienie przed akcją (dla widoczności)
    const delay = action.delay ?? 500;
    await this.sleep(delay);

    // Callback: start
    this.onActionCallback?.(action, 'start');

    // Komunikat
    if (action.description) {
      this.speak(action.description);
    }

    // Wykonaj akcję
    switch (action.type) {
      case 'open_panel':
        await this.handleOpenPanel(action);
        break;
      case 'close_panel':
        await this.handleClosePanel(action);
        break;
      case 'fill_input':
        await this.handleFillInput(action);
        break;
      case 'select_option':
        await this.handleSelectOption(action);
        break;
      case 'click_button':
        await this.handleClickButton(action);
        break;
      case 'scroll_to':
        await this.handleScrollTo(action);
        break;
      case 'highlight':
        await this.handleHighlight(action);
        break;
      case 'wait':
        await this.sleep(action.value as number || 1000);
        break;
      case 'speak':
        this.speak(action.value as string || '');
        break;
      case 'show_result':
        await this.handleShowResult(action);
        break;
    }

    // Callback: complete
    this.onActionCallback?.(action, 'complete');
    this.currentAction = null;
  }

  // ═══════════════════════════════════════════════════════════════
  // 🚪 OTWIERANIE/ZAMYKANIE PANELI
  // ═══════════════════════════════════════════════════════════════

  private async handleOpenPanel(action: AgentAction): Promise<void> {
    if (!this.panelController) {
      console.error('[AgentUI] Panel controller not registered');
      return;
    }

    const panel = action.target?.toLowerCase();
    
    switch (panel) {
      case 'crystallization':
      case 'krystalizacja':
        this.panelController.openCrystallization();
        break;
      case 'reaction':
      case 'reakcja':
      case 'reactionlab':
        this.panelController.openReactionLab();
        break;
      case 'natural':
      case 'naturalne':
      case 'naturalmedicine':
        this.panelController.openNaturalMedicine();
        break;
      case 'search':
      case 'szukaj':
      case 'chemicalsearch':
        this.panelController.openChemicalSearch();
        break;
      case 'tools':
      case 'narzedzia':
        this.panelController.openToolsPanel();
        break;
      default:
        console.warn(`[AgentUI] Unknown panel: ${panel}`);
    }

    // Poczekaj na animację otwarcia i renderowanie React
    await this.sleep(800);
    console.log('[AgentUI] Panel otwarty, czekam na DOM...');
  }

  private async handleClosePanel(action: AgentAction): Promise<void> {
    if (!this.panelController) return;

    const panel = action.target?.toLowerCase();
    
    switch (panel) {
      case 'crystallization':
      case 'krystalizacja':
        this.panelController.closeCrystallization();
        break;
      case 'reaction':
      case 'reactionlab':
        this.panelController.closeReactionLab();
        break;
      case 'natural':
      case 'naturalmedicine':
        this.panelController.closeNaturalMedicine();
        break;
      case 'search':
      case 'chemicalsearch':
        this.panelController.closeChemicalSearch();
        break;
    }

    await this.sleep(200);
  }

  // ═══════════════════════════════════════════════════════════════
  // ⌨️ WYPEŁNIANIE FORMULARZY
  // ═══════════════════════════════════════════════════════════════

  private async waitForElement(selector: string, maxRetries: number = 10): Promise<Element | null> {
    for (let i = 0; i < maxRetries; i++) {
      const element = this.findElement(selector);
      if (element) return element;
      console.log(`[AgentUI] ⏳ Czekam na element "${selector}" (próba ${i + 1}/${maxRetries})...`);
      await this.sleep(200);
    }
    return null;
  }

  private async handleFillInput(action: AgentAction): Promise<void> {
    console.log(`[AgentUI] 🔍 Szukam elementu: ${action.target}`);
    
    // Czekaj na element z retry
    const element = await this.waitForElement(action.target || '');
    
    if (!element) {
      console.error(`[AgentUI] ❌ Element NIE ZNALEZIONY po 10 próbach: ${action.target}`);
      console.log('[AgentUI] Dostępne data-agent-id:', 
        Array.from(document.querySelectorAll('[data-agent-id]'))
          .map(el => el.getAttribute('data-agent-id'))
          .slice(0, 15)
      );
      return;
    }
    
    if (!(element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement)) {
      console.warn(`[AgentUI] ⚠️ Element nie jest inputem: ${action.target}`, element);
      return;
    }
    
    console.log(`[AgentUI] ✅ Znaleziono element:`, element);

    // Podświetl element
    this.highlightElement(element);

    // Focus na element
    element.focus();
    await this.sleep(100);

    // Wyczyść
    element.value = '';
    element.dispatchEvent(new Event('input', { bubbles: true }));

    // Wpisuj litera po literze (efekt pisania)
    const value = String(action.value || '');
    for (let i = 0; i < value.length; i++) {
      element.value = value.substring(0, i + 1);
      element.dispatchEvent(new Event('input', { bubbles: true }));
      await this.sleep(30); // Szybciej - 30ms między literami
    }

    // Blur i finalne zdarzenie
    element.dispatchEvent(new Event('change', { bubbles: true }));
    element.blur();

    // Usuń podświetlenie
    this.unhighlightElement(element);
  }

  private async handleSelectOption(action: AgentAction): Promise<void> {
    console.log(`[AgentUI] 🔽 Szukam selecta: ${action.target}`);
    const element = await this.waitForElement(action.target || '');
    
    if (!element || !(element instanceof HTMLSelectElement)) {
      console.warn(`[AgentUI] ❌ Select not found: ${action.target}`);
      return;
    }

    this.highlightElement(element);
    element.focus();

    // Znajdź opcję
    const value = String(action.value || '');
    console.log(`[AgentUI] Szukam opcji: "${value}"`);
    
    const option = Array.from(element.options).find(
      opt => opt.value.toLowerCase().includes(value.toLowerCase()) ||
             opt.text.toLowerCase().includes(value.toLowerCase())
    );

    if (option) {
      console.log(`[AgentUI] ✅ Znaleziono opcję: ${option.text}`);
      element.value = option.value;
      element.dispatchEvent(new Event('change', { bubbles: true }));
    } else {
      console.warn(`[AgentUI] ⚠️ Nie znaleziono opcji: ${value}`);
    }

    await this.sleep(200);
    this.unhighlightElement(element);
  }

  // ═══════════════════════════════════════════════════════════════
  // 🖱️ KLIKANIE PRZYCISKÓW
  // ═══════════════════════════════════════════════════════════════

  private async handleClickButton(action: AgentAction): Promise<void> {
    console.log(`[AgentUI] 🖱️ Szukam przycisku: ${action.target}`);
    const element = await this.waitForElement(action.target || '');
    
    if (!element) {
      console.warn(`[AgentUI] ❌ Button not found: ${action.target}`);
      // Spróbuj znaleźć przycisk "Przelicz" bezpośrednio
      const fallbackBtn = document.querySelector('button.bg-gradient-to-r');
      if (fallbackBtn) {
        console.log('[AgentUI] 🔄 Znaleziono przycisk Przelicz jako fallback');
        (fallbackBtn as HTMLElement).click();
      }
      return;
    }

    // Podświetl
    this.highlightElement(element as HTMLElement);
    await this.sleep(300);

    // Kliknij
    console.log(`[AgentUI] ✅ Klikam przycisk`);
    (element as HTMLElement).click();

    await this.sleep(200);
    this.unhighlightElement(element as HTMLElement);
  }

  // ═══════════════════════════════════════════════════════════════
  // 🎯 PODŚWIETLANIE I SCROLLOWANIE
  // ═══════════════════════════════════════════════════════════════

  private async handleScrollTo(action: AgentAction): Promise<void> {
    const element = this.findElement(action.target);
    if (!element) return;

    element.scrollIntoView({ behavior: 'smooth', block: 'center' });
    await this.sleep(500);
  }

  private async handleHighlight(action: AgentAction): Promise<void> {
    const element = this.findElement(action.target);
    if (!element) return;

    this.highlightElement(element as HTMLElement);
    await this.sleep(action.value as number || 1500);
    this.unhighlightElement(element as HTMLElement);
  }

  private highlightElement(element: HTMLElement): void {
    element.style.transition = 'all 0.3s ease';
    element.style.boxShadow = '0 0 0 3px #22d3ee, 0 0 20px rgba(34, 211, 238, 0.5)';
    element.style.transform = 'scale(1.02)';
    element.setAttribute('data-agent-highlight', 'true');
  }

  private unhighlightElement(element: HTMLElement): void {
    element.style.boxShadow = '';
    element.style.transform = '';
    element.removeAttribute('data-agent-highlight');
  }

  private async handleShowResult(action: AgentAction): Promise<void> {
    // Znajdź element z wynikiem i podświetl go
    const element = this.findElement(action.target);
    if (element) {
      this.highlightElement(element as HTMLElement);
      await this.sleep(2000);
      this.unhighlightElement(element as HTMLElement);
    }
  }

  // ═══════════════════════════════════════════════════════════════
  // 🔍 POMOCNICZE
  // ═══════════════════════════════════════════════════════════════

  private findElement(selector?: string): Element | null {
    if (!selector) return null;
    
    console.log(`[AgentUI] 🔎 Szukam elementu: "${selector}"`);

    // 1. Po ID
    let element = document.getElementById(selector);
    if (element) {
      console.log(`[AgentUI] ✅ Znaleziono po ID`);
      return element;
    }

    // 2. Po data-agent-id (dokładne dopasowanie)
    element = document.querySelector(`[data-agent-id="${selector}"]`);
    if (element) {
      console.log(`[AgentUI] ✅ Znaleziono po data-agent-id (exact)`);
      return element;
    }

    // 3. Po data-agent-id z prefiksem (dla dynamicznych ID produktów)
    // np. "substance-name" znajdzie "substance-name-prod-123"
    element = document.querySelector(`[data-agent-id^="${selector}-"]`);
    if (element) {
      console.log(`[AgentUI] ✅ Znaleziono po data-agent-id (prefix z myślnikiem)`);
      return element;
    }
    
    // 3b. Szukaj bez myślnika - startsWith
    element = document.querySelector(`[data-agent-id^="${selector}"]`);
    if (element) {
      console.log(`[AgentUI] ✅ Znaleziono po data-agent-id (startsWith)`);
      return element;
    }
    
    // 4. Szukaj w OTWARTYM panelu krystalizacji (modal)
    const crystallizationPanel = document.querySelector('.fixed.inset-0'); // Modal overlay
    if (crystallizationPanel) {
      element = crystallizationPanel.querySelector(`[data-agent-id^="${selector}"]`);
      if (element) {
        console.log(`[AgentUI] ✅ Znaleziono w panelu krystalizacji`);
        return element;
      }
    }
    
    // 5. Szukaj w pierwszej karcie produktu
    const productCards = document.querySelectorAll('[data-agent-id^="product-card-"]');
    if (productCards.length > 0) {
      element = productCards[0].querySelector(`[data-agent-id^="${selector}"]`);
      if (element) {
        console.log(`[AgentUI] ✅ Znaleziono w pierwszej karcie produktu`);
        return element;
      }
    }

    // 6. Po nazwie
    element = document.querySelector(`[name="${selector}"]`);
    if (element) {
      console.log(`[AgentUI] ✅ Znaleziono po name`);
      return element;
    }

    // 7. Po placeholder
    element = document.querySelector(`[placeholder*="${selector}" i]`);
    if (element) {
      console.log(`[AgentUI] ✅ Znaleziono po placeholder`);
      return element;
    }

    // 8. Po tekście przycisku
    const buttons = document.querySelectorAll('button');
    for (const btn of buttons) {
      if (btn.textContent?.toLowerCase().includes(selector.toLowerCase())) {
        console.log(`[AgentUI] ✅ Znaleziono przycisk po tekście`);
        return btn;
      }
    }

    // 9. CSS selector fallback
    try {
      element = document.querySelector(selector);
      if (element) {
        console.log(`[AgentUI] ✅ Znaleziono po CSS selector`);
        return element;
      }
    } catch {}

    // 9. LAST RESORT: Szukaj przez łączenie z myślnikiem
    element = document.querySelector(`[data-agent-id^="${selector}"]`);
    if (element) {
      console.log(`[AgentUI] ✅ Znaleziono przez startsWith`);
      return element;
    }

    // NIE ZNALEZIONO - wypisz dostępne elementy
    const allAgentIds = Array.from(document.querySelectorAll('[data-agent-id]'))
      .map(el => el.getAttribute('data-agent-id'));
    console.warn(`[AgentUI] ❌ Element "${selector}" NIE ZNALEZIONY`);
    console.log(`[AgentUI] Dostępne data-agent-id (${allAgentIds.length}):`, allAgentIds.slice(0, 15));

    return null;
  }

  private speak(text: string): void {
    console.log(`[Agent] 🤖 ${text}`);
    this.onSpeakCallback?.(text);
  }

  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // ═══════════════════════════════════════════════════════════════
  // 📦 PREDEFINIOWANE SEKWENCJE
  // ═══════════════════════════════════════════════════════════════

  /**
   * Oblicza krystalizację
   */
  createCrystallizationSequence(
    substance: string,
    mass: number,
    solvent: string,
    solubilityHot: number,
    solubilityCold: number
  ): AgentActionSequence {
    return {
      id: `cryst-${Date.now()}`,
      name: 'Obliczanie krystalizacji',
      description: `Obliczam krystalizację ${substance} (${mass}g) w ${solvent}`,
      actions: [
        {
          id: '1',
          type: 'speak',
          value: `🧪 Otwieram kalkulator krystalizacji...`,
          delay: 0
        },
        {
          id: '2',
          type: 'open_panel',
          target: 'crystallization',
          description: '📂 Otwieram panel Krystalizacji'
        },
        {
          id: '3',
          type: 'fill_input',
          target: 'substance-name',
          value: substance,
          description: `⌨️ Wpisuję nazwę: ${substance}`
        },
        {
          id: '4',
          type: 'fill_input',
          target: 'initial-mass',
          value: mass,
          description: `⌨️ Wpisuję masę: ${mass}g`
        },
        {
          id: '5',
          type: 'select_option',
          target: 'solvent-select',
          value: solvent,
          description: `🔽 Wybieram rozpuszczalnik: ${solvent}`
        },
        {
          id: '6',
          type: 'fill_input',
          target: 'solubility-hot',
          value: solubilityHot,
          description: `⌨️ Rozpuszczalność na gorąco: ${solubilityHot} g/100mL`
        },
        {
          id: '7',
          type: 'fill_input',
          target: 'solubility-cold',
          value: solubilityCold,
          description: `⌨️ Rozpuszczalność na zimno: ${solubilityCold} g/100mL`
        },
        {
          id: '8',
          type: 'speak',
          value: '🖱️ Klikam przycisk obliczania...'
        },
        {
          id: '9',
          type: 'click_button',
          target: 'calculate-btn',
          description: '🖱️ Obliczam wynik!'
        },
        {
          id: '10',
          type: 'wait',
          value: 500
        },
        {
          id: '11',
          type: 'highlight',
          target: 'results-section',
          value: 2000,
          description: '📊 Oto wynik!'
        }
      ]
    };
  }

  /**
   * Wyszukuje związek chemiczny
   */
  createSearchSequence(query: string): AgentActionSequence {
    return {
      id: `search-${Date.now()}`,
      name: 'Wyszukiwanie związku',
      description: `Szukam: ${query}`,
      actions: [
        {
          id: '1',
          type: 'speak',
          value: `🔍 Szukam informacji o "${query}"...`,
          delay: 0
        },
        {
          id: '2',
          type: 'open_panel',
          target: 'chemicalsearch',
          description: '📂 Otwieram panel wyszukiwania'
        },
        {
          id: '3',
          type: 'fill_input',
          target: 'search-input',
          value: query,
          description: `⌨️ Wpisuję: ${query}`
        },
        {
          id: '4',
          type: 'click_button',
          target: 'search-btn',
          description: '🖱️ Szukam...'
        },
        {
          id: '5',
          type: 'wait',
          value: 1000
        },
        {
          id: '6',
          type: 'highlight',
          target: 'search-results',
          value: 2000,
          description: '📊 Znalezione wyniki!'
        }
      ]
    };
  }

  // ═══════════════════════════════════════════════════════════════
  // 🔌 STATUS
  // ═══════════════════════════════════════════════════════════════

  isActive(): boolean {
    return this.isExecuting;
  }

  getCurrentAction(): AgentAction | null {
    return this.currentAction;
  }

  stop(): void {
    this.isExecuting = false;
    this.actionQueue = [];
    this.currentAction = null;
    this.speak('⏹️ Zatrzymano');
  }
}

// Singleton
export const agentUI = new AgentUIController();

// Export klasy
export { AgentUIController };
