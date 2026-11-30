import React, { useState } from 'react';

/**
 * 🎯 PANEL SZABLONÓW PROMPTÓW
 * Gotowe, precyzyjne prompty dla agenta chemicznego
 */

interface PromptTemplate {
  id: string;
  name: string;
  icon: string;
  description: string;
  template: string;
  placeholders: string[];
}

interface PromptCategory {
  id: string;
  name: string;
  icon: string;
  color: string;
  prompts: PromptTemplate[];
}

// ═══════════════════════════════════════════════════════════════
// 📚 KATEGORIE PROMPTÓW
// ═══════════════════════════════════════════════════════════════

const PROMPT_CATEGORIES: PromptCategory[] = [
  // ═══════════════════════════════════════════════════════════════
  // 🧪 KATEGORIA 1: SYNTEZA CHEMICZNA
  // ═══════════════════════════════════════════════════════════════
  {
    id: 'synthesis',
    name: 'Synteza Chemiczna',
    icon: '🧪',
    color: '#10b981',
    prompts: [
      {
        id: 'full-synthesis',
        name: 'Pełna Procedura Syntezy',
        icon: '📋',
        description: 'Kompletna procedura z wszystkimi etapami dla skali 1 kg',
        placeholders: ['NAZWA_ZWIĄZKU'],
        template: `═══════════════════════════════════════════════════════════════
🧪 SYNTEZA PRZEMYSŁOWA: {NAZWA_ZWIĄZKU}
═══════════════════════════════════════════════════════════════

Podaj KOMPLETNĄ procedurę syntezy dla skali 1 kg produktu końcowego.

📊 WYMAGANY FORMAT ODPOWIEDZI:

1️⃣ SUBSTRAT WYJŚCIOWY:
   - Prekursory/substraty początkowe (nazwy, wzory)
   - Źródła pozyskania (naturalne/syntetyczne)
   - Czystość wymagana [%]

2️⃣ ETAPY SYNTEZY (TABELA):
| Etap | Reakcja | Substrat [g] | Odczynnik [g/mL] | T [°C] | Czas [min] | Wydajność [%] |
|------|---------|--------------|------------------|--------|------------|---------------|
| 1 | | | | | | |
| 2 | | | | | | |
| ... | | | | | | |

3️⃣ RÓWNANIA REAKCJI:
   - Zbilansowane równania dla KAŻDEGO etapu
   - Mechanizm (nukleofilowa/elektrofilowa/rodnikowa/redoks)
   - Warunki specjalne (katalizator, atmosfera inertna)

4️⃣ OBLICZENIA STECHIOMETRYCZNE:
   | Reagent | M [g/mol] | n [mol] | m [g] dla 1kg produktu |
   |---------|-----------|---------|------------------------|
   | | | | |

5️⃣ WARUNKI KAŻDEGO ETAPU:
   - Temperatura [°C] ± tolerancja
   - Ciśnienie [atm]
   - pH środowiska
   - Rozpuszczalnik + objętość [mL]
   - Katalizator + ilość [g]
   - Atmosfera (powietrze/N₂/Ar)

6️⃣ HARMONOGRAM CZASOWY:
   | Etap | Czas reakcji | Czas obróbki | Suma |
   |------|--------------|--------------|------|
   | RAZEM | | | XX h XX min |

7️⃣ OCZYSZCZANIE PRODUKTU:
   - Metoda (destylacja/krystalizacja/chromatografia/ekstrakcja)
   - Rozpuszczalniki [nazwa + objętość mL]
   - Temperatura oczyszczania [°C]
   - Straty procesowe [%]

8️⃣ WYDAJNOŚĆ KOŃCOWA:
   - Teoretyczna: XXX g
   - Rzeczywista: XXX g (XX%)
   - Ile substratu na 1000g produktu: XXX g

⚠️ DOKŁADNOŚĆ: Wszystkie wartości do 2 miejsc po przecinku!`
      },
      {
        id: 'quick-synthesis',
        name: 'Szybka Synteza',
        icon: '⚡',
        description: 'Skrócona procedura - tylko najważniejsze dane',
        placeholders: ['NAZWA_ZWIĄZKU', 'ILOŚĆ_KG'],
        template: `🧪 SYNTEZA: {NAZWA_ZWIĄZKU} - skala {ILOŚĆ_KG} kg

Podaj w formie TABELI:

| Etap | Reagenty + ilości [g] | Warunki (T°C, czas) | Produkt pośredni |
|------|----------------------|---------------------|------------------|

Dodatkowo:
1. Zbilansowane równania reakcji
2. Masy molowe wszystkich substancji [g/mol]
3. Całkowity czas syntezy [h:min]
4. Wydajność końcowa [%]
5. Ile gramów KAŻDEGO substratu na {ILOŚĆ_KG} kg produktu

FORMAT: Tabelki, wartości dokładne do 0.01g`
      },
      {
        id: 'reaction-mechanism',
        name: 'Mechanizm Reakcji',
        icon: '🔬',
        description: 'Szczegółowy mechanizm krok po kroku',
        placeholders: ['REAKCJA'],
        template: `🔬 MECHANIZM REAKCJI: {REAKCJA}

Przedstaw SZCZEGÓŁOWY mechanizm reakcji:

1️⃣ KLASYFIKACJA REAKCJI:
   - Typ (substytucja/addycja/eliminacja/przegrupowanie)
   - Podtyp (SN1/SN2/E1/E2/nukleofilowa/elektrofilowa)
   - Stereospecyficzność (tak/nie)

2️⃣ ETAPY MECHANIZMU (dla każdego kroku):
   | Krok | Opis | Energia aktywacji | Szybkość |
   |------|------|-------------------|----------|
   
   Narysuj strzałki elektronowe (notacja Lewisa)

3️⃣ STANY PRZEJŚCIOWE:
   - Struktura każdego stanu przejściowego
   - Stabilność (czynniki stabilizujące/destabilizujące)

4️⃣ PRODUKTY POŚREDNIE:
   - Karbokation/karboanion/rodnik?
   - Stabilność i czas życia

5️⃣ DIAGRAM ENERGETYCZNY:
   - Energia substratów [kJ/mol]
   - Energia produktów [kJ/mol]  
   - ΔG reakcji [kJ/mol]
   - Ea (energia aktywacji) [kJ/mol]

6️⃣ CZYNNIKI WPŁYWAJĄCE NA PRZEBIEG:
   - Rozpuszczalnik (polarny/niepolarny)
   - Temperatura
   - Katalizator
   - Grupy funkcyjne`
      },
      {
        id: 'scale-up',
        name: 'Skalowanie Produkcji',
        icon: '📈',
        description: 'Przeliczenie z laboratorium na skalę przemysłową',
        placeholders: ['NAZWA_ZWIĄZKU', 'SKALA_POCZĄTKOWA_G', 'SKALA_DOCELOWA_KG'],
        template: `📈 SKALOWANIE PRODUKCJI: {NAZWA_ZWIĄZKU}
   Ze skali {SKALA_POCZĄTKOWA_G}g → {SKALA_DOCELOWA_KG} kg

PRZELICZ wszystkie parametry:

1️⃣ TABELA SKALOWANIA REAGENTÓW:
| Reagent | Skala lab [{SKALA_POCZĄTKOWA_G}g] | Skala przem. [{SKALA_DOCELOWA_KG}kg] | Współczynnik |
|---------|-----------------------------------|--------------------------------------|--------------|

2️⃣ ZMIANY W WARUNKACH:
| Parametr | Skala lab | Skala przemysłowa | Uwagi |
|----------|-----------|-------------------|-------|
| Temperatura | | | |
| Czas reakcji | | | |
| Mieszanie | | | |
| Chłodzenie | | | |

3️⃣ WYPOSAŻENIE:
   - Reaktor (typ, pojemność) [L]
   - Mieszadło (typ, obroty) [RPM]
   - System chłodzenia/grzania
   - Destylator/krystalizator

4️⃣ BEZPIECZEŃSTWO:
   - Wentylacja [m³/h]
   - Środki ochrony
   - Procedury awaryjne

5️⃣ KOSZTY SKALOWANIA:
| Pozycja | Jednostka | Cena/jedn. | Ilość | Koszt |
|---------|-----------|------------|-------|-------|
| SUMA | | | | PLN |`
      }
    ]
  },

  // ═══════════════════════════════════════════════════════════════
  // 🔄 KATEGORIA 2: ZAMIENNIKI I SUBSTYTUTY
  // ═══════════════════════════════════════════════════════════════
  {
    id: 'substitutes',
    name: 'Zamienniki',
    icon: '🔄',
    color: '#8b5cf6',
    prompts: [
      {
        id: 'find-substitutes',
        name: 'Znajdź Zamienniki',
        icon: '🔍',
        description: 'Łatwo dostępne zamienniki z identycznym efektem',
        placeholders: ['NAZWA_SUBSTANCJI'],
        template: `═══════════════════════════════════════════════════════════════
🔄 ANALIZA ZAMIENNIKÓW: {NAZWA_SUBSTANCJI}
═══════════════════════════════════════════════════════════════

Znajdź ŁATWO DOSTĘPNE zamienniki które odwzorują 1:1 właściwości oryginału.

1️⃣ PROFIL ORYGINAŁU:
| Właściwość | Wartość |
|------------|---------|
| Wzór chemiczny | |
| Masa molowa [g/mol] | |
| Konsystencja | |
| Gęstość [g/mL] | |
| T topnienia [°C] | |
| T wrzenia [°C] | |
| Rozpuszczalność H₂O | |
| pH | |
| Zapach | |
| Kolor | |
| Główne działanie | |

2️⃣ TABELA ZAMIENNIKÓW:
| Zamiennik | Wzór | Dostępność | Cena/kg | Zgodność efekt % | Zgodność zapach % | Proporcja |
|-----------|------|------------|---------|------------------|-------------------|-----------|
| [1] | | łatwa | ~PLN | 98% | 95% | 1.00:1.00 |
| [2] | | łatwa | ~PLN | 95% | 90% | 1.05:1.00 |
| [3] | | średnia | ~PLN | 90% | 85% | 0.95:1.00 |

3️⃣ NAJLEPSZY ZAMIENNIK - szczegóły:
   - Nazwa chemiczna i handlowa
   - Dlaczego jest najlepszy
   - Różnice do uwzględnienia
   - Modyfikacje procedury

4️⃣ GDZIE KUPIĆ:
| Zamiennik | Źródło | Link/Kontakt | Wymaga pozwolenia? |
|-----------|--------|--------------|-------------------|

5️⃣ UWAGI:
   - Czy zamiennik jest legalny?
   - Czy ma inne zastosowania?
   - Potencjalne problemy

PRIORYTET: IDENTYCZNY EFEKT > podobny zapach > podobna konsystencja`
      },
      {
        id: 'blend-recipe',
        name: 'Receptura Mieszanki',
        icon: '⚗️',
        description: 'Dokładny przepis na mieszankę zamienników',
        placeholders: ['NAZWA_ORYGINAŁU', 'ILOŚĆ_G'],
        template: `⚗️ RECEPTURA MIESZANKI ZAMIENNIKOWEJ
   Cel: Odtworzenie {ILOŚĆ_G}g "{NAZWA_ORYGINAŁU}"

Stwórz mieszankę z ŁATWO DOSTĘPNYCH składników która będzie
NIEROZRÓŻNIALNA od oryginału pod względem:
✓ Efektu/działania (100% zgodności)
✓ Zapachu (95%+ zgodności)
✓ Konsystencji (95%+ zgodności)
✓ Koloru (90%+ zgodności)

1️⃣ SKŁAD MIESZANKI (na {ILOŚĆ_G}g):
| Składnik | Funkcja | Ilość [g] | % całości |
|----------|---------|-----------|-----------|
| [główny] | efekt | XX.XX | XX% |
| [zapachowy] | zapach | XX.XX | XX% |
| [wypełniacz] | konsystencja | XX.XX | XX% |
| [korektor] | kolor/pH | XX.XX | XX% |
| SUMA | | {ILOŚĆ_G}.00 | 100% |

2️⃣ PROCEDURA MIESZANIA:
| Krok | Czynność | Składnik | T [°C] | Czas [min] |
|------|----------|----------|--------|------------|
| 1 | Odmierz | | - | 2 |
| 2 | Podgrzej | | XX | 5 |
| 3 | Dodaj | | XX | - |
| 4 | Mieszaj | wszystko | XX | XX |
| 5 | Schłodź | | 25 | XX |

3️⃣ SPRZĘT:
   - Naczynie (szkło/stal/plastik)
   - Mieszadło (typ, obroty)
   - Termometr
   - Waga (dokładność 0.01g)

4️⃣ TEST PORÓWNAWCZY:
| Cecha | Oryginał | Mieszanka | Ocena |
|-------|----------|-----------|-------|
| Zapach | ref | | ?/10 |
| Konsystencja | ref | | ?/10 |
| Kolor | ref | | ?/10 |
| Efekt | ref | | ?/10 |
| ŚREDNIA | 10/10 | | ?/10 |

5️⃣ KOREKTY (jeśli potrzebne):
   - Za słaby zapach → dodaj X g [składnik]
   - Za rzadka konsystencja → dodaj X g [zagęstnik]
   - Zły kolor → dodaj X g [barwnik]`
      },
      {
        id: 'chemical-equivalent',
        name: 'Równoważnik Chemiczny',
        icon: '⚖️',
        description: 'Funkcjonalny odpowiednik w reakcji chemicznej',
        placeholders: ['NAZWA_REAGENTA', 'REAKCJA'],
        template: `⚖️ RÓWNOWAŻNIK CHEMICZNY: {NAZWA_REAGENTA}
   W reakcji: {REAKCJA}

Znajdź FUNKCJONALNY ODPOWIEDNIK który da identyczny produkt.

1️⃣ ANALIZA ORYGINAŁU:
| Cecha | Wartość |
|-------|---------|
| Wzór | |
| Masa molowa | g/mol |
| Funkcja w reakcji | |
| Grupa funkcyjna | |

2️⃣ TABELA RÓWNOWAŻNIKÓW:
| Zamiennik | Wzór | M [g/mol] | Równoważność | Proporcja masowa |
|-----------|------|-----------|--------------|------------------|
| [1] | | | 1 mol = ? mol | Xg = Yg |
| [2] | | | 1 mol = ? mol | Xg = Yg |

3️⃣ OBLICZENIA DLA 1 KG ORYGINAŁU:
| Zamiennik | Ilość potrzebna [g] | Wzór obliczeń |
|-----------|---------------------|---------------|

4️⃣ ZMIANY W PROCEDURZE:
| Parametr | Z oryginałem | Z zamiennikiem |
|----------|--------------|----------------|
| Temperatura | | |
| Czas | | |
| Rozpuszczalnik | | |
| Katalizator | | |

5️⃣ PRODUKT KOŃCOWY:
   - Czy identyczny? TAK/NIE
   - Różnice (jeśli są)
   - Wydajność z zamiennikiem [%]`
      }
    ]
  },

  // ═══════════════════════════════════════════════════════════════
  // 📊 KATEGORIA 3: OBLICZENIA I KALKULACJE
  // ═══════════════════════════════════════════════════════════════
  {
    id: 'calculations',
    name: 'Obliczenia',
    icon: '📊',
    color: '#f59e0b',
    prompts: [
      {
        id: 'molar-mass',
        name: 'Masa Molowa',
        icon: '⚖️',
        description: 'Dokładne obliczenie masy molowej',
        placeholders: ['WZÓR_CHEMICZNY'],
        template: `📊 OBLICZENIE MASY MOLOWEJ: {WZÓR_CHEMICZNY}

Oblicz z użyciem DOKŁADNYCH mas atomowych:
| Pierwiastek | Masa atomowa [g/mol] |
|-------------|---------------------|
| H | 1.008 |
| C | 12.011 |
| N | 14.007 |
| O | 15.999 |
| S | 32.065 |
| P | 30.974 |
| Cl | 35.453 |
| Br | 79.904 |
| F | 18.998 |
| I | 126.904 |
| Na | 22.990 |
| K | 39.098 |
| Ca | 40.078 |
| Mg | 24.305 |
| Fe | 55.845 |
| Cu | 63.546 |
| Zn | 65.380 |

OBLICZENIA:
| Atom | Liczba | Masa atomowa | Suma cząstkowa |
|------|--------|--------------|----------------|
| | × | = | g/mol |
| | × | = | g/mol |
| SUMA | | | **M = X.XX g/mol** |

WERYFIKACJA: Czy wynik jest poprawny? ✓/✗`
      },
      {
        id: 'stoichiometry',
        name: 'Stechiometria Reakcji',
        icon: '🔢',
        description: 'Obliczenia stechiometryczne dla reakcji',
        placeholders: ['RÓWNANIE_REAKCJI', 'MASA_SUBSTRATU_G'],
        template: `🔢 STECHIOMETRIA: {RÓWNANIE_REAKCJI}
   Dla {MASA_SUBSTRATU_G}g substratu głównego

1️⃣ ZBILANSOWANE RÓWNANIE:
   [wpisz zbilansowane równanie]

2️⃣ MASY MOLOWE:
| Związek | Wzór | M [g/mol] |
|---------|------|-----------|

3️⃣ PROPORCJE MOLOWE:
| Reagent | Współczynnik | Stosunek do substratu |
|---------|--------------|----------------------|

4️⃣ OBLICZENIA:
   a) Liczba moli substratu:
      n = m/M = {MASA_SUBSTRATU_G}g ÷ Xg/mol = X.XX mol
   
   b) Liczba moli produktu (z proporcji):
      n(produkt) = n(substrat) × (współ. prod./współ. substr.)
      n(produkt) = X.XX mol
   
   c) Masa produktu:
      m = n × M = X.XX mol × Xg/mol = **XXX.XX g**

5️⃣ TABELA REAGENTÓW (dla {MASA_SUBSTRATU_G}g substratu):
| Reagent | Rola | n [mol] | m [g] | V [mL] (jeśli ciecz) |
|---------|------|---------|-------|---------------------|

6️⃣ WYDAJNOŚĆ:
   - Teoretyczna: XXX.XX g
   - Przy 85% wydajności: XXX.XX g
   - Przy 70% wydajności: XXX.XX g`
      },
      {
        id: 'concentration',
        name: 'Stężenia i Rozcieńczenia',
        icon: '💧',
        description: 'Obliczenia stężeń, rozcieńczeń, pH',
        placeholders: ['ZWIĄZEK', 'STĘŻENIE_POCZĄTKOWE', 'STĘŻENIE_KOŃCOWE', 'OBJĘTOŚĆ_ML'],
        template: `💧 ROZCIEŃCZENIE: {ZWIĄZEK}
   Z {STĘŻENIE_POCZĄTKOWE} do {STĘŻENIE_KOŃCOWE}, objętość końcowa: {OBJĘTOŚĆ_ML} mL

1️⃣ WZÓR: C₁V₁ = C₂V₂

2️⃣ DANE:
   - C₁ (stężenie początkowe) = {STĘŻENIE_POCZĄTKOWE}
   - C₂ (stężenie końcowe) = {STĘŻENIE_KOŃCOWE}
   - V₂ (objętość końcowa) = {OBJĘTOŚĆ_ML} mL

3️⃣ OBLICZENIA:
   V₁ = (C₂ × V₂) / C₁
   V₁ = ({STĘŻENIE_KOŃCOWE} × {OBJĘTOŚĆ_ML}) / {STĘŻENIE_POCZĄTKOWE}
   V₁ = **XX.XX mL**

4️⃣ PROCEDURA:
   1. Odmierz V₁ = XX.XX mL roztworu stężonego
   2. Przelej do kolby miarowej {OBJĘTOŚĆ_ML} mL
   3. Dopełnij wodą destylowaną do kreski
   4. Wymieszaj dokładnie

5️⃣ TABELA ROZCIEŃCZEŃ SERYJNYCH:
| Nr | C [M lub %] | V roztworu [mL] | V wody [mL] | V końcowa [mL] |
|----|-------------|-----------------|-------------|----------------|`
      },
      {
        id: 'yield-calc',
        name: 'Wydajność Reakcji',
        icon: '📈',
        description: 'Obliczenie wydajności teoretycznej i rzeczywistej',
        placeholders: ['REAKCJA', 'MASA_SUBSTRATU_G', 'MASA_PRODUKTU_G'],
        template: `📈 WYDAJNOŚĆ REAKCJI: {REAKCJA}
   Substrat: {MASA_SUBSTRATU_G}g → Produkt: {MASA_PRODUKTU_G}g

1️⃣ DANE:
   - Masa substratu (użyta): {MASA_SUBSTRATU_G} g
   - Masa produktu (otrzymana): {MASA_PRODUKTU_G} g

2️⃣ OBLICZENIE WYDAJNOŚCI TEORETYCZNEJ:
   a) Równanie reakcji: [zbilansowane]
   b) M(substrat) = X.XX g/mol
   c) M(produkt) = X.XX g/mol
   d) n(substrat) = {MASA_SUBSTRATU_G}/M = X.XX mol
   e) n(produkt)teoretyczne = X.XX mol (z proporcji)
   f) m(produkt)teoretyczne = n × M = **XXX.XX g**

3️⃣ WYDAJNOŚĆ PROCENTOWA:
   η = (m otrzymana / m teoretyczna) × 100%
   η = ({MASA_PRODUKTU_G} / XXX.XX) × 100%
   η = **XX.X%**

4️⃣ OCENA WYDAJNOŚCI:
   | Zakres | Ocena |
   |--------|-------|
   | >90% | Doskonała |
   | 70-90% | Dobra |
   | 50-70% | Przeciętna |
   | <50% | Niska |
   
   Twoja wydajność: [ocena]

5️⃣ PRZYCZYNY STRAT:
   - [ ] Niepełna konwersja substratu
   - [ ] Reakcje uboczne
   - [ ] Straty przy oczyszczaniu
   - [ ] Straty przy przesypywaniu/przelewaniu`
      }
    ]
  },

  // ═══════════════════════════════════════════════════════════════
  // 💊 KATEGORIA 4: FARMAKOLOGIA
  // ═══════════════════════════════════════════════════════════════
  {
    id: 'pharmacology',
    name: 'Farmakologia',
    icon: '💊',
    color: '#ef4444',
    prompts: [
      {
        id: 'drug-profile',
        name: 'Profil Leku',
        icon: '📋',
        description: 'Kompletny profil farmakologiczny substancji',
        placeholders: ['NAZWA_LEKU'],
        template: `💊 PROFIL FARMAKOLOGICZNY: {NAZWA_LEKU}

1️⃣ IDENTYFIKACJA:
| Cecha | Wartość |
|-------|---------|
| Nazwa międzynarodowa (INN) | |
| Nazwy handlowe | |
| Wzór chemiczny | |
| Masa molowa | g/mol |
| SMILES | |
| Klasa terapeutyczna | |
| Status prawny (PL) | |

2️⃣ FARMAKOKINETYKA (ADME):
| Parametr | Wartość | Jednostka |
|----------|---------|-----------|
| Biodostępność (F) | | % |
| Tmax | | h |
| Cmax | | ng/mL |
| Wiązanie z białkami | | % |
| Vd (objętość dystrybucji) | | L/kg |
| t½ (okres półtrwania) | | h |
| Klirens | | mL/min |
| Metabolizm (CYP) | | |
| Wydalanie | | |

3️⃣ FARMAKODYNAMIKA:
| Receptor/Cel | Działanie | Ki/IC50 | Efekt |
|--------------|-----------|---------|-------|
| | agonista/antagonista | nM | |

4️⃣ DAWKOWANIE:
| Wskazanie | Dawka | Częstość | Max/dobę |
|-----------|-------|----------|----------|
| | mg | ×/dzień | mg |

5️⃣ INTERAKCJE:
| Lek | Mechanizm | Efekt | Istotność |
|-----|-----------|-------|-----------|
| | induktor/inhibitor CYP | ↑/↓ stężenia | wysoka/średnia |

6️⃣ DZIAŁANIA NIEPOŻĄDANE:
| Objaw | Częstość | Mechanizm |
|-------|----------|-----------|
| | bardzo częste (>10%) | |
| | częste (1-10%) | |
| | niezbyt częste (<1%) | |

7️⃣ TOKSYKOLOGIA:
   - LD50 (doustnie, szczur): mg/kg
   - LD50 (człowiek, szacowane): mg/kg
   - Objawy przedawkowania:
   - Antidotum:`
      },
      {
        id: 'receptor-binding',
        name: 'Wiązanie Receptorowe',
        icon: '🎯',
        description: 'Profil wiązania z receptorami',
        placeholders: ['NAZWA_ZWIĄZKU'],
        template: `🎯 PROFIL RECEPTOROWY: {NAZWA_ZWIĄZKU}

Podaj WSZYSTKIE znane interakcje z receptorami:

1️⃣ TABELA POWINOWACTWA:
| Receptor | Ki [nM] | Działanie | Efekt kliniczny |
|----------|---------|-----------|-----------------|
| 5-HT1A | | agonista/antagonista | |
| 5-HT2A | | | |
| 5-HT2C | | | |
| D1 | | | |
| D2 | | | |
| D3 | | | |
| α1 | | | |
| α2 | | | |
| β1 | | | |
| β2 | | | |
| M1 | | | |
| M2 | | | |
| H1 | | | |
| H2 | | | |
| μ (opioidowy) | | | |
| κ (opioidowy) | | | |
| δ (opioidowy) | | | |
| CB1 | | | |
| CB2 | | | |
| GABA-A | | | |
| NMDA | | | |
| AMPA | | | |
| nACh | | | |

2️⃣ SELEKTYWNOŚĆ:
   - Najbardziej selektywny dla: [receptor]
   - Stosunek selektywności: X:1

3️⃣ WYKRES POWINOWACTWA:
   [Receptor] ████████████ (Ki = X nM) - najsilniejsze
   [Receptor] ████████ (Ki = X nM)
   [Receptor] ████ (Ki = X nM)
   [Receptor] ██ (Ki = X nM) - najsłabsze

4️⃣ PORÓWNANIE Z PODOBNYMI ZWIĄZKAMI:
| Związek | Główny cel | Ki [nM] | Selektywność |
|---------|------------|---------|--------------|`
      },
      {
        id: 'synthesis-precursors',
        name: 'Prekursory Syntezy',
        icon: '🔗',
        description: 'Szlak biosyntezy i prekursory',
        placeholders: ['NAZWA_ZWIĄZKU'],
        template: `🔗 BIOSYNTEZA I PREKURSORY: {NAZWA_ZWIĄZKU}

1️⃣ SZLAK BIOSYNTETYCZNY (w organizmie):
   [Prekursor 1] → [Enzym] → [Prekursor 2] → [Enzym] → [PRODUKT]

2️⃣ ETAPY BIOSYNTEZY:
| Etap | Substrat | Enzym | Produkt | Kofaktor |
|------|----------|-------|---------|----------|
| 1 | | | | |
| 2 | | | | |
| 3 | | | | |

3️⃣ PREKURSORY DIETETYCZNE:
| Prekursor | Źródło pokarmowe | Ilość potrzebna |
|-----------|------------------|-----------------|

4️⃣ SUPLEMENTACJA:
| Substancja | Wpływ na poziom | Dawka | Biodostępność |
|------------|-----------------|-------|---------------|

5️⃣ SYNTEZA LABORATORYJNA (główne metody):
| Metoda | Substraty | Wydajność | Trudność |
|--------|-----------|-----------|----------|
| 1 | | % | łatwa/średnia/trudna |
| 2 | | % | |

6️⃣ PREKURSORY PRAWNIE KONTROLOWANE:
| Prekursor | Status prawny | Dlaczego kontrolowany |
|-----------|---------------|---------------------|`
      }
    ]
  },

  // ═══════════════════════════════════════════════════════════════
  // ☠️ KATEGORIA 5: TOKSYKOLOGIA
  // ═══════════════════════════════════════════════════════════════
  {
    id: 'toxicology',
    name: 'Toksykologia',
    icon: '☠️',
    color: '#dc2626',
    prompts: [
      {
        id: 'toxicity-profile',
        name: 'Profil Toksyczności',
        icon: '⚠️',
        description: 'Kompletna analiza toksykologiczna',
        placeholders: ['NAZWA_ZWIĄZKU'],
        template: `☠️ PROFIL TOKSYKOLOGICZNY: {NAZWA_ZWIĄZKU}

⚠️ INFORMACJE WYŁĄCZNIE DO CELÓW NAUKOWYCH I BEZPIECZEŃSTWA

1️⃣ KLASYFIKACJA TOKSYCZNOŚCI:
| Parametr | Wartość | Klasa GHS |
|----------|---------|-----------|
| LD50 (doustnie, szczur) | mg/kg | |
| LD50 (skórnie, królik) | mg/kg | |
| LC50 (inhalacja, szczur, 4h) | mg/L | |
| LD50 (człowiek, szacowane) | mg/kg | |

2️⃣ SKALA TOKSYCZNOŚCI:
| Klasa | LD50 [mg/kg] | Przykłady |
|-------|--------------|-----------|
| 1 - Ekstremalnie toksyczny | <5 | ricyna, VX |
| 2 - Bardzo toksyczny | 5-50 | cyjanek, nikotyna |
| 3 - Toksyczny | 50-300 | kofeina (wysoka dawka) |
| 4 - Szkodliwy | 300-2000 | aspiryna |
| 5 - Nieszkodliwy | >2000 | sól kuchenna |

   {NAZWA_ZWIĄZKU} należy do klasy: [X]

3️⃣ DAWKA ŚMIERTELNA DLA CZŁOWIEKA (70 kg):
   - Minimalna śmiertelna: ~XXX mg (X.X mg/kg)
   - LD50 szacowane: ~XXX mg (X.X mg/kg)
   - Przeliczenie: ~X [jednostka] czystej substancji

4️⃣ OBJAWY ZATRUCIA (wg dawki):
| Dawka | Objawy | Czas wystąpienia |
|-------|--------|------------------|
| Niska (X mg) | | |
| Średnia (X mg) | | |
| Wysoka (X mg) | | |
| Śmiertelna | | |

5️⃣ MECHANIZM TOKSYCZNOŚCI:
   - Cel molekularny:
   - Mechanizm działania:
   - Narządy docelowe:

6️⃣ PIERWSZA POMOC:
   - Droga narażenia: [doustna/wziewna/skórna]
   - Natychmiastowe działania:
   - Antidotum (jeśli istnieje):
   - Leczenie wspomagające:

7️⃣ DEKONTAMINACJA:
| Droga | Procedura | Skuteczność do [h] |
|-------|-----------|-------------------|
| Doustna | | |
| Skórna | | |
| Wziewna | | |`
      },
      {
        id: 'antidote',
        name: 'Antidotum',
        icon: '💉',
        description: 'Informacje o antidotum i leczeniu',
        placeholders: ['NAZWA_TRUCIZNY'],
        template: `💉 ANTIDOTUM I LECZENIE: {NAZWA_TRUCIZNY}

1️⃣ ANTIDOTUM SWOISTE:
| Antidotum | Mechanizm | Dawka | Droga podania |
|-----------|-----------|-------|---------------|
| | | mg/kg | i.v./i.m./p.o. |

2️⃣ SCHEMAT DAWKOWANIA:
| Czas od zatrucia | Dawka | Powtórzenie |
|------------------|-------|-------------|
| 0-1h | mg | co X h |
| 1-4h | mg | |
| >4h | mg | |

3️⃣ SKUTECZNOŚĆ ANTIDOTUM:
| Czas podania | Skuteczność | Przeżywalność |
|--------------|-------------|---------------|
| <30 min | | % |
| 30-60 min | | % |
| >60 min | | % |

4️⃣ LECZENIE WSPOMAGAJĄCE:
   - Podtrzymanie funkcji życiowych:
   - Monitorowanie:
   - Dializa (czy skuteczna?):

5️⃣ GDZIE DOSTĘPNE ANTIDOTUM:
   - Apteka szpitalna: TAK/NIE
   - Ośrodki toksykologiczne: TAK
   - Czy wymaga recepty: TAK/NIE

6️⃣ CZAS NA REAKCJĘ:
   - Okno terapeutyczne: X minut/godzin
   - Po tym czasie: [rokowanie]`
      }
    ]
  },

  // ═══════════════════════════════════════════════════════════════
  // 🌿 KATEGORIA 6: SUBSTANCJE NATURALNE
  // ═══════════════════════════════════════════════════════════════
  {
    id: 'natural',
    name: 'Substancje Naturalne',
    icon: '🌿',
    color: '#22c55e',
    prompts: [
      {
        id: 'extraction',
        name: 'Ekstrakcja z Rośliny',
        icon: '🧫',
        description: 'Procedura izolacji związku z materiału roślinnego',
        placeholders: ['NAZWA_ZWIĄZKU', 'ŹRÓDŁO_ROŚLINNE', 'MASA_MATERIAŁU_G'],
        template: `🌿 EKSTRAKCJA: {NAZWA_ZWIĄZKU} z {ŹRÓDŁO_ROŚLINNE}
   Skala: {MASA_MATERIAŁU_G}g materiału roślinnego

1️⃣ MATERIAŁ WYJŚCIOWY:
| Parametr | Wartość |
|----------|---------|
| Roślina (łac.) | |
| Część używana | liście/korzenie/kwiaty/nasiona |
| Zawartość związku | % suchej masy |
| Oczekiwana wydajność | g z {MASA_MATERIAŁU_G}g |

2️⃣ PRZYGOTOWANIE MATERIAŁU:
| Krok | Czynność | Parametry | Czas |
|------|----------|-----------|------|
| 1 | Suszenie | T=XX°C | Xh |
| 2 | Mielenie | do rozmiaru X mm | |
| 3 | Odtłuszczanie | heksan, X mL | |

3️⃣ EKSTRAKCJA:
| Etap | Rozpuszczalnik | Objętość [mL] | T [°C] | Czas | Powtórzenia |
|------|---------------|---------------|--------|------|-------------|
| 1 | | | | | |
| 2 | | | | | |

4️⃣ OCZYSZCZANIE:
| Metoda | Parametry | Czystość po |
|--------|-----------|-------------|
| Ekstrakcja L-L | | % |
| Chromatografia | faza: | % |
| Krystalizacja | rozpuszczalnik: | % |

5️⃣ BILANS MATERIAŁOWY:
| Etap | Masa [g] | Wydajność [%] |
|------|----------|---------------|
| Materiał wyjściowy | {MASA_MATERIAŁU_G} | 100 |
| Po ekstrakcji | | |
| Po oczyszczaniu | | |
| Produkt końcowy | | |

6️⃣ CHARAKTERYSTYKA PRODUKTU:
   - Wygląd:
   - Czystość (HPLC): %
   - Identyfikacja (NMR/MS):`
      },
      {
        id: 'phytochemistry',
        name: 'Skład Fitochemiczny',
        icon: '🧬',
        description: 'Analiza składu chemicznego rośliny',
        placeholders: ['NAZWA_ROŚLINY'],
        template: `🧬 SKŁAD FITOCHEMICZNY: {NAZWA_ROŚLINY}

1️⃣ IDENTYFIKACJA ROŚLINY:
| Cecha | Wartość |
|-------|---------|
| Nazwa łacińska | |
| Rodzina | |
| Części użytkowe | |
| Pochodzenie | |

2️⃣ GŁÓWNE ZWIĄZKI AKTYWNE:
| Związek | Klasa | Zawartość [%] | Działanie |
|---------|-------|---------------|-----------|
| | alkaloidy | | |
| | terpenoidy | | |
| | flawonoidy | | |
| | glikozydy | | |
| | olejki eteryczne | | |

3️⃣ PROFIL ALKALOIDOWY (jeśli dotyczy):
| Alkaloid | Wzór | % całkowitych | Aktywność |
|----------|------|---------------|-----------|

4️⃣ PROFIL TERPENOWY (jeśli dotyczy):
| Terpen | Typ | % olejku | Zapach | Działanie |
|--------|-----|----------|--------|-----------|

5️⃣ ZASTOSOWANIA TRADYCYJNE:
| Region | Zastosowanie | Przygotowanie |
|--------|--------------|---------------|

6️⃣ DZIAŁANIE FARMAKOLOGICZNE:
| Efekt | Związek odpowiedzialny | Dawka |
|-------|------------------------|-------|

7️⃣ TOKSYCZNOŚĆ:
   - Części trujące:
   - Związki toksyczne:
   - LD50:`
      }
    ]
  },

  // ═══════════════════════════════════════════════════════════════
  // 🔬 KATEGORIA 7: ANALIZA STRUKTURY
  // ═══════════════════════════════════════════════════════════════
  {
    id: 'structure',
    name: 'Analiza Struktury',
    icon: '🔬',
    color: '#6366f1',
    prompts: [
      {
        id: 'full-analysis',
        name: 'Pełna Analiza Związku',
        icon: '📊',
        description: 'Kompletna charakterystyka chemiczna',
        placeholders: ['NAZWA_LUB_SMILES'],
        template: `🔬 PEŁNA ANALIZA: {NAZWA_LUB_SMILES}

1️⃣ IDENTYFIKACJA:
| Cecha | Wartość |
|-------|---------|
| Nazwa IUPAC | |
| Nazwa zwyczajowa | |
| Wzór sumaryczny | |
| Wzór strukturalny | [narysuj] |
| SMILES | |
| InChI | |
| CAS | |
| Masa molowa | g/mol |

2️⃣ STRUKTURA:
| Element | Liczba | Masa [%] |
|---------|--------|----------|
| C | | |
| H | | |
| N | | |
| O | | |
| inne | | |

3️⃣ GRUPY FUNKCYJNE:
| Grupa | Obecność | Pozycja |
|-------|----------|---------|
| -OH (hydroksylowa) | TAK/NIE | |
| -COOH (karboksylowa) | | |
| -NH2 (aminowa) | | |
| C=O (karbonylowa) | | |
| -NO2 (nitrowa) | | |
| Halogen | | |
| Pierścień aromatyczny | | |
| Heterocykl | | |

4️⃣ WŁAŚCIWOŚCI FIZYKOCHEMICZNE:
| Właściwość | Wartość | Jednostka |
|------------|---------|-----------|
| T topnienia | | °C |
| T wrzenia | | °C |
| Gęstość | | g/mL |
| pKa | | |
| LogP | | |
| Rozpuszczalność H₂O | | g/L |
| PSA (TPSA) | | Ų |

5️⃣ REGUŁA LIPIŃSKIEGO (Drug-likeness):
| Parametr | Wartość | Limit | Spełniony |
|----------|---------|-------|-----------|
| MW | | ≤500 | ✓/✗ |
| LogP | | ≤5 | |
| HBD | | ≤5 | |
| HBA | | ≤10 | |
| WYNIK | | | Drug-like: TAK/NIE |

6️⃣ REAKTYWNOŚĆ:
   - Centra nukleofilowe:
   - Centra elektrofilowe:
   - Możliwe reakcje:`
      },
      {
        id: 'sar',
        name: 'Zależność Struktura-Aktywność',
        icon: '🎯',
        description: 'Analiza SAR - jak struktura wpływa na działanie',
        placeholders: ['KLASA_ZWIĄZKÓW'],
        template: `🎯 ANALIZA SAR: {KLASA_ZWIĄZKÓW}

1️⃣ FARMAKOFORA (elementy niezbędne dla aktywności):
| Element | Typ | Funkcja | Krytyczny? |
|---------|-----|---------|------------|
| | donor HB | wiązanie z receptorem | TAK/NIE |
| | akceptor HB | | |
| | hydrofobowy | | |
| | aromatyczny | | |
| | jonowy (+/-) | | |

2️⃣ MODYFIKACJE I ICH WPŁYW:
| Pozycja | Modyfikacja | Wpływ na aktywność | Wpływ na selektywność |
|---------|-------------|-------------------|----------------------|
| R1 | -H → -CH3 | ↑/↓/= | |
| R1 | -H → -F | | |
| R2 | -OH → -OCH3 | | |

3️⃣ SZEREG AKTYWNOŚCI:
| Związek | Modyfikacja | IC50/Ki [nM] | Poprawa × |
|---------|-------------|--------------|-----------|
| Lead | podstawowy | 100 | 1× |
| Analog 1 | | 50 | 2× |
| Analog 2 | | 10 | 10× |

4️⃣ WNIOSKI SAR:
   - Co zwiększa aktywność:
   - Co zmniejsza aktywność:
   - Co zwiększa selektywność:
   - Optymalna struktura:`
      }
    ]
  }
];

// ═══════════════════════════════════════════════════════════════
// 📦 KOMPONENT GŁÓWNY
// ═══════════════════════════════════════════════════════════════

interface PromptTemplatesPanelProps {
  onSelectPrompt: (prompt: string) => void;
  isOpen: boolean;
  onClose: () => void;
}

export const PromptTemplatesPanel: React.FC<PromptTemplatesPanelProps> = ({
  onSelectPrompt,
  isOpen,
  onClose
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedPrompt, setSelectedPrompt] = useState<PromptTemplate | null>(null);
  const [placeholderValues, setPlaceholderValues] = useState<Record<string, string>>({});

  if (!isOpen) return null;

  const handleCategoryClick = (categoryId: string) => {
    setSelectedCategory(selectedCategory === categoryId ? null : categoryId);
    setSelectedPrompt(null);
    setPlaceholderValues({});
  };

  const handlePromptClick = (prompt: PromptTemplate) => {
    setSelectedPrompt(prompt);
    // Inicjalizuj placeholdery
    const initial: Record<string, string> = {};
    prompt.placeholders.forEach(p => initial[p] = '');
    setPlaceholderValues(initial);
  };

  const handlePlaceholderChange = (key: string, value: string) => {
    setPlaceholderValues(prev => ({ ...prev, [key]: value }));
  };

  const handleUsePrompt = () => {
    if (!selectedPrompt) return;
    
    let finalPrompt = selectedPrompt.template;
    
    // Zastąp placeholdery wartościami
    Object.entries(placeholderValues).forEach(([key, value]) => {
      finalPrompt = finalPrompt.replace(new RegExp(`\\{${key}\\}`, 'g'), value || `[${key}]`);
    });
    
    onSelectPrompt(finalPrompt);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-900 rounded-xl w-full max-w-6xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-600 to-blue-600 p-4 flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold text-white flex items-center gap-2">
              📝 Generator Promptów
            </h2>
            <p className="text-purple-200 text-sm">
              Wybierz szablon i uzupełnij dane
            </p>
          </div>
          <button 
            onClick={onClose}
            className="text-white hover:bg-white/20 rounded-lg p-2 transition"
          >
            ✕
          </button>
        </div>

        <div className="flex flex-1 overflow-hidden">
          {/* Sidebar - Kategorie */}
          <div className="w-64 bg-gray-800 p-4 overflow-y-auto border-r border-gray-700">
            <h3 className="text-gray-400 text-sm uppercase mb-3">Kategorie</h3>
            {PROMPT_CATEGORIES.map(category => (
              <div key={category.id} className="mb-2">
                <button
                  onClick={() => handleCategoryClick(category.id)}
                  className={`w-full text-left p-3 rounded-lg transition flex items-center gap-2 ${
                    selectedCategory === category.id 
                      ? 'bg-gray-700 text-white' 
                      : 'hover:bg-gray-700/50 text-gray-300'
                  }`}
                  style={{ borderLeft: `4px solid ${category.color}` }}
                >
                  <span className="text-xl">{category.icon}</span>
                  <span>{category.name}</span>
                </button>
                
                {/* Lista promptów w kategorii */}
                {selectedCategory === category.id && (
                  <div className="ml-4 mt-2 space-y-1">
                    {category.prompts.map(prompt => (
                      <button
                        key={prompt.id}
                        onClick={() => handlePromptClick(prompt)}
                        className={`w-full text-left p-2 rounded text-sm transition ${
                          selectedPrompt?.id === prompt.id
                            ? 'bg-blue-600 text-white'
                            : 'hover:bg-gray-600 text-gray-400'
                        }`}
                      >
                        {prompt.icon} {prompt.name}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Main content - Preview */}
          <div className="flex-1 p-6 overflow-y-auto">
            {!selectedPrompt ? (
              <div className="text-center text-gray-500 mt-20">
                <div className="text-6xl mb-4">📝</div>
                <p>Wybierz kategorię i szablon promptu</p>
                <p className="text-sm mt-2">Prompty są zoptymalizowane dla precyzyjnych odpowiedzi</p>
              </div>
            ) : (
              <div>
                {/* Nagłówek promptu */}
                <div className="mb-6">
                  <h3 className="text-2xl font-bold text-white flex items-center gap-2">
                    {selectedPrompt.icon} {selectedPrompt.name}
                  </h3>
                  <p className="text-gray-400 mt-1">{selectedPrompt.description}</p>
                </div>

                {/* Placeholdery do uzupełnienia */}
                {selectedPrompt.placeholders.length > 0 && (
                  <div className="bg-gray-800 rounded-lg p-4 mb-6">
                    <h4 className="text-lg font-semibold text-white mb-3">
                      🔧 Uzupełnij dane:
                    </h4>
                    <div className="grid grid-cols-2 gap-4">
                      {selectedPrompt.placeholders.map(placeholder => (
                        <div key={placeholder}>
                          <label className="block text-sm text-gray-400 mb-1">
                            {placeholder.replace(/_/g, ' ')}:
                          </label>
                          <input
                            type="text"
                            value={placeholderValues[placeholder] || ''}
                            onChange={(e) => handlePlaceholderChange(placeholder, e.target.value)}
                            className="w-full bg-gray-700 text-white rounded px-3 py-2 border border-gray-600 focus:border-blue-500 focus:outline-none"
                            placeholder={`Wpisz ${placeholder.toLowerCase().replace(/_/g, ' ')}`}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Podgląd promptu */}
                <div className="bg-gray-950 rounded-lg p-4 mb-6">
                  <h4 className="text-sm text-gray-400 mb-2">PODGLĄD PROMPTU:</h4>
                  <pre className="text-green-400 text-sm whitespace-pre-wrap font-mono max-h-96 overflow-y-auto">
                    {selectedPrompt.template.replace(
                      /\{([^}]+)\}/g, 
                      (_, key) => placeholderValues[key] || `[${key}]`
                    )}
                  </pre>
                </div>

                {/* Przyciski */}
                <div className="flex gap-4">
                  <button
                    onClick={handleUsePrompt}
                    className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 text-white py-3 rounded-lg font-semibold transition flex items-center justify-center gap-2"
                  >
                    ✅ Użyj tego promptu
                  </button>
                  <button
                    onClick={() => {
                      const text = selectedPrompt.template.replace(
                        /\{([^}]+)\}/g,
                        (_, key) => placeholderValues[key] || `[${key}]`
                      );
                      navigator.clipboard.writeText(text);
                    }}
                    className="px-6 bg-gray-700 hover:bg-gray-600 text-white py-3 rounded-lg transition flex items-center gap-2"
                  >
                    📋 Kopiuj
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PromptTemplatesPanel;
