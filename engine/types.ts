/**
 * ═══════════════════════════════════════════════════════════════
 * 🧱 ENGINE TYPES - Modele danych dla kalkulatora
 * ═══════════════════════════════════════════════════════════════
 * 
 * ZASADY:
 * - To są CZYSTE typy danych
 * - Żadnej logiki, żadnej chemii
 * - Tylko struktura
 * 
 * AI NIE MOŻE:
 * - Zmieniać tych struktur
 * - Dodawać pól "po swojemu"
 * - Interpretować wartości
 */

// ═══════════════════════════════════════════════════════════════
// STANY PRODUKTU
// ═══════════════════════════════════════════════════════════════

export type ProductState = 
  | 'draft'       // Wpisywany - niekompletny
  | 'ready'       // Kompletne dane - gotowy do obliczeń
  | 'calculated'  // Policzony - ma wyniki
  | 'error';      // Błąd logiczny (np. brak danych)

// ═══════════════════════════════════════════════════════════════
// DANE WEJŚCIOWE PRODUKTU (to co użytkownik wpisuje)
// ═══════════════════════════════════════════════════════════════

export interface ProductInput {
  id: string;                    // Unikalny identyfikator
  name: string;                  // Nazwa produktu (np. "Kofeina")
  mass_g: number | null;         // Masa w gramach (UŻYTKOWNIK WPISUJE)
  solvent: string;               // Nazwa rozpuszczalnika
  solubility_hot_g100ml: number | null;   // Rozpuszczalność na gorąco (g/100mL)
  solubility_cold_g100ml: number | null;  // Rozpuszczalność na zimno (g/100mL)
  method: CrystallizationMethod; // Metoda krystalizacji
  notes?: string;                // Opcjonalne notatki
}

// ═══════════════════════════════════════════════════════════════
// WYNIKI OBLICZEŃ (to co kalkulator zwraca)
// ═══════════════════════════════════════════════════════════════

export interface ProductResult {
  solvent_volume_ml: number;     // Obliczona objętość rozpuszczalnika
  expected_yield_g: number;      // Oczekiwana wydajność (masa produktu)
  loss_in_mother_liquor_g: number; // Strata w cieczy macierzystej
  yield_percent: number;         // Wydajność procentowa
  calculated_at: Date;           // Kiedy policzono
}

// ═══════════════════════════════════════════════════════════════
// PEŁNY PRODUKT (Input + State + Result)
// ═══════════════════════════════════════════════════════════════

export interface Product {
  input: ProductInput;
  state: ProductState;
  result: ProductResult | null;  // null jeśli nie policzono
  validation_errors: string[];   // Lista błędów walidacji
}

// ═══════════════════════════════════════════════════════════════
// METODY KRYSTALIZACJI (enum - sztywna lista)
// ═══════════════════════════════════════════════════════════════

export type CrystallizationMethod = 
  | 'cooling'       // Chłodzenie
  | 'evaporation'   // Odparowanie
  | 'antisolvent'   // Antyrozpuszczalnik
  | 'seeding';      // Zaszczepienie

// ═══════════════════════════════════════════════════════════════
// ROZPUSZCZALNIKI (predefiniowana lista)
// ═══════════════════════════════════════════════════════════════

export interface SolventData {
  name: string;
  boiling_point_c: number;
  density_g_ml: number;
}

export const SOLVENTS: Record<string, SolventData> = {
  'Woda': { name: 'Woda', boiling_point_c: 100, density_g_ml: 1.0 },
  'Etanol': { name: 'Etanol', boiling_point_c: 78, density_g_ml: 0.789 },
  'Metanol': { name: 'Metanol', boiling_point_c: 65, density_g_ml: 0.791 },
  'Aceton': { name: 'Aceton', boiling_point_c: 56, density_g_ml: 0.784 },
  'Izopropanol': { name: 'Izopropanol', boiling_point_c: 82, density_g_ml: 0.786 },
  'Heksan': { name: 'Heksan', boiling_point_c: 69, density_g_ml: 0.659 },
  'Toluen': { name: 'Toluen', boiling_point_c: 111, density_g_ml: 0.867 },
  'Chloroform': { name: 'Chloroform', boiling_point_c: 61, density_g_ml: 1.489 },
  'Dichlorometan': { name: 'Dichlorometan', boiling_point_c: 40, density_g_ml: 1.325 },
  'Octan etylu': { name: 'Octan etylu', boiling_point_c: 77, density_g_ml: 0.902 },
  'Eter dietylowy': { name: 'Eter dietylowy', boiling_point_c: 35, density_g_ml: 0.713 },
  'THF': { name: 'THF', boiling_point_c: 66, density_g_ml: 0.889 },
  'DMF': { name: 'DMF', boiling_point_c: 153, density_g_ml: 0.944 },
  'DMSO': { name: 'DMSO', boiling_point_c: 189, density_g_ml: 1.100 },
};

// ═══════════════════════════════════════════════════════════════
// KONFIGURACJA KALKULATORA (stałe systemowe)
// ═══════════════════════════════════════════════════════════════

export interface CalculatorConfig {
  safety_margin: number;         // Margines bezpieczeństwa (domyślnie 1.1 = 10%)
  min_volume_ml: number;         // Minimalna objętość rozpuszczalnika
  max_volume_ml: number;         // Maksymalna objętość
}

export const DEFAULT_CONFIG: CalculatorConfig = {
  safety_margin: 1.1,            // 10% zapasu
  min_volume_ml: 1,
  max_volume_ml: 10000,
};

// ═══════════════════════════════════════════════════════════════
// WYMAGANE POLA DO WALIDACJI
// ═══════════════════════════════════════════════════════════════

export const REQUIRED_FIELDS: (keyof ProductInput)[] = [
  'mass_g',
  'solvent',
  'solubility_hot_g100ml',
  'solubility_cold_g100ml',
];
