# 🧪 PLAN ROZBUDOWY - ChemLab AI Agent
## Profesjonalna Architektura Agenta AI z Lokalnymi Modelami

---

## 📋 SPIS TREŚCI
1. [Analiza Obecnego Stanu](#1-analiza-obecnego-stanu)
2. [Architektura Docelowa](#2-architektura-docelowa)
3. [Komponenty Systemu](#3-komponenty-systemu)
4. [Plan Wdrożenia - Etapy](#4-plan-wdrożenia---etapy)
5. [Konfiguracja Modeli Ollama](#5-konfiguracja-modeli-ollama)
6. [Integracja z Kalkulatorem](#6-integracja-z-kalkulatorem)
7. [Testowanie i Walidacja](#7-testowanie-i-walidacja)

---

## 1. ANALIZA OBECNEGO STANU

### Co mamy:
- ✅ Frontend React/TypeScript (Vite)
- ✅ Ollama z lokalnymi modelami (qwen3:14b, nous-hermes2, dolphin-llama3:8b)
- ✅ Panel krystalizacji (`CrystallizationPanelV2.tsx`)
- ✅ Silnik obliczeń (`engine/crystallizationCalculator.ts`)
- ✅ Baza danych chemicznych (JSON files)
- ✅ Serwery Python (biolab_server, rdkit_server)
- ⚠️ Brak profesjonalnej architektury agenta

### Problem:
- AI "zgaduje" zamiast używać deterministycznych obliczeń
- Brak separacji: AI opis ≠ Kalkulator weryfikacja
- AI nie wie JAK prawidłowo prowadzić proces krystalizacji

---

## 2. ARCHITEKTURA DOCELOWA

```
┌─────────────────────────────────────────────────────────────────┐
│                        UŻYTKOWNIK                               │
│                     (Pytanie o krystalizację)                   │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                     🧠 AI AGENT (MÓZG)                          │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │  • Rozumie pytanie użytkownika                            │  │
│  │  • Ma dostęp do WIEDZY z PDF-ów o krystalizacji           │  │
│  │  • Planuje kroki procedury                                │  │
│  │  • OPISUJE wszystko szczegółowo:                          │  │
│  │    - Składniki i proporcje                                │  │
│  │    - Temperatury, czasy                                   │  │
│  │    - Sposób mieszania                                     │  │
│  │    - Oczekiwane wyniki                                    │  │
│  │  • NIE LICZY - tylko opisuje i przygotowuje dane          │  │
│  └───────────────────────────────────────────────────────────┘  │
│                              │                                  │
│                              ▼                                  │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │  "Oto moje obliczenia dla 5g kofeiny w wodzie:            │  │
│  │   Rozpuszczalność: 22g/L (80°C), 20g/L (20°C)             │  │
│  │   Objętość rozpuszczalnika: ~230mL                        │  │
│  │   Spodziewana strata: ~4.6g                               │  │
│  │   Teoretyczny uzysk: ~0.4g (8%)                           │  │
│  │                                                           │  │
│  │   Czy chcesz wkleić te dane do kalkulatora                │  │
│  │   aby ZWERYFIKOWAĆ obliczenia?"                           │  │
│  └───────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                              │
                    (Użytkownik: "Tak")
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                 📊 KALKULATOR KRYSTALIZACJI                     │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │  SILNIK OBLICZEŃ (deterministyczny)                       │  │
│  │  • Waliduje dane wejściowe                                │  │
│  │  • Wykonuje PRECYZYJNE obliczenia (bez halucynacji)       │  │
│  │  • Porównuje z wartościami AI                             │  │
│  └───────────────────────────────────────────────────────────┘  │
│                              │                                  │
│                              ▼                                  │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │  🔬 ANALIZATOR PROCESU (NOWY KOMPONENT)                   │  │
│  │  • Symuluje przebieg krystalizacji                        │  │
│  │  • Sprawdza czy się nie zżółci/zbrązowi                   │  │
│  │  • Sprawdza konsystencję (za miękko/za twardo)            │  │
│  │  • Sprawdza czy się zetnie/nie zetnie                     │  │
│  │  • Wizualizuje przebieg procesu                           │  │
│  │  • Zwraca ostrzeżenia i rekomendacje                      │  │
│  └───────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                     🧠 AI AGENT (INTERPRETACJA)                 │
│  "Kalkulator zweryfikował obliczenia:                           │
│   ✅ Objętość rozpuszczalnika: POPRAWNA                         │
│   ⚠️ Spodziewana strata: moje obliczenia były za niskie         │
│   ❌ Uzysk 8% jest za niski - woda nie jest dobrym wyborem     │
│                                                                 │
│   🔬 ANALIZA PROCESU:                                           │
│   ⚠️ Przy tej temperaturze może nastąpić zżółcenie              │
│   ⚠️ Mieszanie powinno trwać min. 15 minut                      │
│   ✅ Konsystencja powinna być prawidłowa                        │
│                                                                 │
│   REKOMENDACJA: Użyj etanolu zamiast wody"                      │
└─────────────────────────────────────────────────────────────────┘
```

---

## 3. KOMPONENTY SYSTEMU

### 3.1 Agent Brain (Mózg Agenta)
```typescript
// agent/AgentBrain.ts
interface AgentBrain {
  // Komponenty wg architektury LLM Agents (Lilian Weng)
  
  planning: PlanningModule;      // Planowanie kroków
  memory: MemoryModule;          // Pamięć krótko/długoterminowa
  tools: ToolsModule;            // Dostęp do narzędzi
  reflection: ReflectionModule;  // Samoocena i korekta
}
```

### 3.2 Moduł Planowania (ReAct Pattern)
```typescript
// Wzorzec ReAct: Thought → Action → Observation
interface ReActStep {
  thought: string;      // "Muszę sprawdzić rozpuszczalność kofeiny..."
  action: string;       // "SEARCH_DATABASE" | "CALCULATE" | "ASK_USER"
  actionInput: any;     // Parametry akcji
  observation: string;  // Wynik akcji
}
```

### 3.3 Moduł Pamięci
```typescript
interface AgentMemory {
  // Pamięć krótkoterminowa (kontekst konwersacji)
  shortTerm: {
    currentSession: Message[];
    currentTask: TaskState;
    pendingCalculations: PendingCalc[];
  };
  
  // Pamięć długoterminowa (zapisana wiedza)
  longTerm: {
    crystallizationKnowledge: KnowledgeBase;  // Z PDF-ów
    previousExperiments: ExperimentLog[];
    learnedPatterns: Pattern[];
  };
}
```

### 3.4 Moduł Narzędzi (Tools)
```typescript
interface AgentTools {
  // Narzędzia dostępne dla agenta
  tools: {
    'SEARCH_CHEMICAL_DB': SearchChemicalTool;
    'CALCULATE_CRYSTALLIZATION': CalculateTool;
    'ANALYZE_PROCESS': ProcessAnalyzerTool;
    'GENERATE_VISUALIZATION': VisualizationTool;
    'QUERY_PDF_KNOWLEDGE': PDFKnowledgeTool;
  };
}
```

### 3.5 Analizator Procesu Krystalizacji (NOWY)
```typescript
// engine/processAnalyzer.ts
interface ProcessAnalyzer {
  // Analizuje przebieg procesu - NIE AI, tylko reguły
  analyzeProcess(params: ProcessParams): ProcessAnalysis;
}

interface ProcessAnalysis {
  // Czy proces będzie udany?
  willSucceed: boolean;
  confidence: number;  // 0-100%
  
  // Potencjalne problemy
  warnings: Warning[];
  
  // Co sprawdzamy:
  colorPrediction: {
    expected: 'white' | 'off-white' | 'yellow' | 'brown';
    risk: 'low' | 'medium' | 'high';
    reason: string;
  };
  
  consistencyPrediction: {
    expected: 'powder' | 'crystals' | 'gel' | 'solid_mass';
    risk: 'low' | 'medium' | 'high';
    reason: string;
  };
  
  // Wizualizacja kroków
  steps: ProcessStep[];
}
```

---

## 4. PLAN WDROŻENIA - ETAPY

### ⬜ ETAP 0: PRZYGOTOWANIE WIEDZY (PRIORYTET!)
**Cel:** Załadować całą wiedzę z PDF-ów do systemu

**Zadania:**
1. Wgrać PDF-y z wiedzą o krystalizacji
2. Wyekstrahować kluczowe informacje:
   - Rozpuszczalności substancji
   - Temperatury procesu
   - Typowe problemy i ich przyczyny
   - Wskaźniki jakości (kolor, konsystencja)
3. Stworzyć strukturalną bazę wiedzy
4. Zintegrować z pamięcią agenta

**Pliki:**
- `knowledge/crystallization_knowledge.json`
- `knowledge/solubility_data.json`
- `knowledge/process_rules.json`
- `knowledge/quality_indicators.json`

---

### ⬜ ETAP 1: ARCHITEKTURA AGENTA
**Cel:** Zbudować profesjonalną strukturę agenta

**Zadania:**
1. Utworzyć folder `agent/`
2. Zaimplementować interfejsy:
   - `AgentBrain.ts` - główny kontroler
   - `PlanningModule.ts` - planowanie (ReAct)
   - `MemoryModule.ts` - pamięć
   - `ToolsModule.ts` - narzędzia
3. Skonfigurować połączenie z Ollama

**Pliki:**
```
agent/
├── types.ts           # Interfejsy
├── AgentBrain.ts      # Główny mózg
├── PlanningModule.ts  # Planowanie ReAct
├── MemoryModule.ts    # Pamięć
├── ToolsModule.ts     # Registry narzędzi
├── tools/
│   ├── SearchChemicalTool.ts
│   ├── CalculateTool.ts
│   ├── ProcessAnalyzerTool.ts
│   └── PDFKnowledgeTool.ts
└── prompts/
    ├── system_prompt.ts
    ├── crystallization_expert.ts
    └── react_template.ts
```

---

### ⬜ ETAP 2: INTEGRACJA Z OLLAMA (Tool Calling)
**Cel:** Podłączyć agenta do Ollama z prawidłowym tool calling

**Konfiguracja Ollama:**
```typescript
// Ollama Tool Calling (oficjalne API)
const response = await ollama.chat({
  model: 'llama3.1',  // lub qwen3:14b
  messages: [...],
  tools: [
    {
      type: 'function',
      function: {
        name: 'search_chemical_database',
        description: 'Wyszukaj informacje o substancji chemicznej',
        parameters: {
          type: 'object',
          properties: {
            substance: {
              type: 'string',
              description: 'Nazwa substancji (np. kofeina, mefedron)'
            }
          },
          required: ['substance']
        }
      }
    },
    {
      type: 'function',
      function: {
        name: 'run_crystallization_calculator',
        description: 'Uruchom kalkulator krystalizacji z podanymi danymi',
        parameters: {
          type: 'object',
          properties: {
            products: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  name: { type: 'string' },
                  mass: { type: 'number' },
                  solvent: { type: 'string' },
                  solubility_hot: { type: 'number' },
                  solubility_cold: { type: 'number' }
                }
              }
            }
          },
          required: ['products']
        }
      }
    },
    {
      type: 'function',
      function: {
        name: 'analyze_crystallization_process',
        description: 'Przeanalizuj przebieg procesu krystalizacji',
        parameters: {
          type: 'object',
          properties: {
            substance: { type: 'string' },
            solvent: { type: 'string' },
            temperature_hot: { type: 'number' },
            temperature_cold: { type: 'number' },
            cooling_rate: { type: 'string' }
          }
        }
      }
    }
  ]
});
```

---

### ⬜ ETAP 3: ANALIZATOR PROCESU
**Cel:** Stworzyć silnik analizy procesu krystalizacji

**Zadania:**
1. Zdefiniować reguły na podstawie PDF-ów
2. Implementacja logiki:
   - Predykcja koloru produktu
   - Predykcja konsystencji
   - Predykcja czy się zetnie
   - Wykrywanie potencjalnych problemów
3. Wizualizacja procesu (timeline)

**Plik: `engine/processAnalyzer.ts`**
```typescript
export class ProcessAnalyzer {
  // Reguły z PDF-ów
  private rules: ProcessRules;
  
  analyzeProcess(params: ProcessParams): ProcessAnalysis {
    return {
      colorPrediction: this.predictColor(params),
      consistencyPrediction: this.predictConsistency(params),
      willCrystallize: this.predictCrystallization(params),
      warnings: this.detectWarnings(params),
      steps: this.generateSteps(params)
    };
  }
  
  private predictColor(params: ProcessParams) {
    // Reguły:
    // - Za wysoka temp + długi czas = brązowienie
    // - Zanieczyszczenia = żółcenie
    // - Prawidłowy proces = biały/off-white
  }
  
  private predictConsistency(params: ProcessParams) {
    // Reguły:
    // - Szybkie chłodzenie = drobne kryształy/proszek
    // - Wolne chłodzenie = duże kryształy
    // - Za dużo rozpuszczalnika = żel
    // - Za mało rozpuszczalnika = twarda masa
  }
}
```

---

### ⬜ ETAP 4: PRZEPŁYW KONWERSACJI
**Cel:** Zdefiniować jak AI prowadzi rozmowę

**Flow:**
```
1. USER: "Jak przekrystalizować 5g kofeiny?"

2. AI (Thought): "Muszę sprawdzić właściwości kofeiny..."
   AI (Action): SEARCH_CHEMICAL_DB("kofeina")
   AI (Observation): "kofeina: rozpuszczalność woda 22g/L (80°C)..."

3. AI (Thought): "Mam dane, teraz opiszę procedurę..."
   AI (Response): "
   📋 PROCEDURA KRYSTALIZACJI KOFEINY (5g):
   
   1. ROZPUSZCZANIE:
      - Weź 230mL wody destylowanej
      - Ogrzej do 80°C
      - Dodaj 5g kofeiny
      - Mieszaj przez 10 minut do całkowitego rozpuszczenia
   
   2. FILTRACJA GORĄCA:
      - Przefiltruj przez sączek
      - Usuwa zanieczyszczenia nierozpuszczalne
   
   3. CHŁODZENIE:
      - Odstaw do ochłodzenia (powoli!)
      - Nie w lodówce - za szybkie chłodzenie
   
   4. KRYSTALIZACJA:
      - Kryształy zaczną wypadać przy ~40°C
      - Pełna krystalizacja po 2-4h
   
   📊 MOJE SZACUNKI:
   - Objętość wody: 230mL
   - Strata: ~4.6g (zostanie w roztworze)
   - Uzysk: ~0.4g (8%)
   
   ⚠️ Uwaga: Woda to słaby wybór dla kofeiny!
   Lepszy byłby etanol (uzysk ~90%)
   
   Czy chcesz wkleić te dane do KALKULATORA
   aby zweryfikować obliczenia?"

4. USER: "Tak"

5. AI (Action): RUN_CRYSTALLIZATION_CALCULATOR(...)
   AI (Action): ANALYZE_CRYSTALLIZATION_PROCESS(...)

6. AI (Response): "
   🔬 WYNIKI KALKULATORA:
   ┌─────────────────────────────────────┐
   │ Produkt: Kofeina                    │
   │ Masa: 5g                            │
   │ Rozpuszczalnik: Woda                │
   │ Objętość: 227.3mL (moje: 230mL) ✅  │
   │ Strata: 4.55g (moje: 4.6g) ✅       │
   │ Uzysk: 0.45g (9%) (moje: 8%) ✅     │
   └─────────────────────────────────────┘
   
   🔬 ANALIZA PROCESU:
   ├─ Kolor: Spodziewany BIAŁY ✅
   ├─ Konsystencja: Drobne kryształy ✅
   ├─ Ryzyko żółcenia: NISKIE ✅
   └─ Ryzyko zbrązowienia: NISKIE ✅
   
   ⚠️ OSTRZEŻENIE:
   Uzysk 9% jest bardzo niski!
   
   💡 REKOMENDACJA:
   Użyj 96% etanolu zamiast wody:
   - Uzysk wzrośnie do ~85-90%
   - Proces szybszy (1h vs 4h)
   - Kryształy będą większe i czystsze"
```

---

### ⬜ ETAP 5: INTEGRACJA UI
**Cel:** Połączyć agenta z interfejsem

**Zadania:**
1. Zaktualizować `ollamaAIService.ts` do nowej architektury
2. Dodać przycisk "Wklej do kalkulatora" w chacie
3. Dodać wizualizację analizy procesu
4. Synchronizacja chat ↔ kalkulator

---

### ⬜ ETAP 6: TESTOWANIE
**Cel:** Upewnić się że wszystko działa

**Testy:**
1. Test jednostkowy silnika obliczeń
2. Test jednostkowy analizatora procesu
3. Test integracyjny agent ↔ kalkulator
4. Test E2E pełnego flow konwersacji

---

## 5. KONFIGURACJA MODELI OLLAMA

### Rekomendowane modele z Tool Calling:
| Model | Rozmiar | Tool Calling | Uwagi |
|-------|---------|--------------|-------|
| `llama3.1:8b` | 4.7GB | ✅ TAK | Oficjalne wsparcie |
| `llama3.2:3b` | 2GB | ✅ TAK | Lżejszy, szybszy |
| `qwen2.5:7b` | 4.7GB | ✅ TAK | Dobry z kodem |
| `mistral-nemo` | 4.1GB | ✅ TAK | Szybki |
| `command-r` | 20GB | ✅ TAK | Bardzo dobry |

### Konfiguracja systemu:
```typescript
const AGENT_CONFIG = {
  model: 'llama3.1:8b',  // lub qwen2.5:7b
  options: {
    temperature: 0.3,     // Niska dla precyzji
    num_ctx: 8192,        // Duży kontekst
    num_predict: 2048,    // Długie odpowiedzi
  }
};
```

---

## 6. STRUKTURA PLIKÓW (DOCELOWA)

```
chemlab-ai-studio/
├── agent/                        # 🧠 AGENT AI
│   ├── types.ts
│   ├── AgentBrain.ts
│   ├── PlanningModule.ts
│   ├── MemoryModule.ts
│   ├── ToolsModule.ts
│   ├── tools/
│   │   ├── SearchChemicalTool.ts
│   │   ├── CalculateTool.ts
│   │   ├── ProcessAnalyzerTool.ts
│   │   └── PDFKnowledgeTool.ts
│   └── prompts/
│       ├── system_prompt.ts
│       └── react_template.ts
│
├── engine/                       # ⚙️ SILNIKI OBLICZEŃ
│   ├── types.ts
│   ├── crystallizationCalculator.ts
│   ├── processAnalyzer.ts        # NOWY!
│   └── index.ts
│
├── knowledge/                    # 📚 BAZA WIEDZY
│   ├── crystallization_knowledge.json
│   ├── solubility_data.json
│   ├── process_rules.json
│   └── quality_indicators.json
│
├── services/
│   ├── ollamaAIService.ts       # Zaktualizowany
│   └── agentService.ts          # NOWY!
│
├── components/
│   ├── CrystallizationPanelV2.tsx
│   ├── ProcessVisualization.tsx  # NOWY!
│   └── ...
│
└── databases/
    └── ... (istniejące)
```

---

## 7. NASTĘPNE KROKI

### CO POTRZEBUJĘ OD CIEBIE:

1. **📚 PDF-y z wiedzą o krystalizacji**
   - Wgraj je ponownie, jeśli masz
   - Lub opisz co powinny zawierać

2. **✅ Potwierdź architekturę**
   - Czy ten plan jest OK?
   - Coś dodać/zmienić?

3. **🎯 Wybierz od czego zaczynamy**
   - ETAP 0 (wiedza) - najpierw?
   - ETAP 1 (architektura agenta)?

---

## 📝 PODSUMOWANIE

### Kluczowe zasady:
1. **AI OPISUJE** - wszystko szczegółowo, z procedurami
2. **AI PROPONUJE** - "Czy wkleić do kalkulatora?"
3. **KALKULATOR WERYFIKUJE** - deterministyczne obliczenia
4. **ANALIZATOR SYMULUJE** - czy się zżółci, zetnie, etc.
5. **AI INTERPRETUJE** - wyniki z kalkulatora + rekomendacje

### Nie robimy:
- ❌ AI nie liczy (halucynacje)
- ❌ AI nie zmienia danych użytkownika
- ❌ Kalkulator nie opisuje (suche liczby)

### Robimy:
- ✅ Profesjonalna architektura agenta (ReAct pattern)
- ✅ Tool calling przez Ollama API
- ✅ Separacja obowiązków
- ✅ Wiedza z PDF-ów w bazie
- ✅ Wizualizacja procesu

---

*Data utworzenia: 21.01.2026*
*Wersja: 1.0*
