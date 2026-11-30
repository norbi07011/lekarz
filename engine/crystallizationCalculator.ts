/**
 * ═══════════════════════════════════════════════════════════════
 * 🧮 CRYSTALLIZATION CALCULATOR - Czysty silnik matematyczny
 * ═══════════════════════════════════════════════════════════════
 * 
 * ZASADY TEGO PLIKU:
 * ❌ NIE zna UI
 * ❌ NIE zna AI
 * ❌ NIE interpretuje chemii
 * ❌ NIE zgaduje wartości
 * ❌ NIE dodaje "marginesów po swojemu"
 * 
 * ✅ TYLKO:
 * - Przyjmuje dane wejściowe
 * - Waliduje kompletność
 * - Liczy według SZTYWNYCH wzorów
 * - Zwraca wyniki
 * 
 * WZORY (deterministyczne):
 * 1. Objętość rozpuszczalnika: V = (masa × 100 / rozpuszczalność_gorąca) × margin
 * 2. Strata w cieczy: strata = (V × rozpuszczalność_zimna) / 100
 * 3. Wydajność: wydajność = masa - strata
 * 4. Procent: procent = (wydajność / masa) × 100
 */

import {
  Product,
  ProductInput,
  ProductResult,
  ProductState,
  CalculatorConfig,
  DEFAULT_CONFIG,
  REQUIRED_FIELDS,
} from './types';

// ═══════════════════════════════════════════════════════════════
// WALIDACJA - Sprawdź czy produkt jest kompletny
// ═══════════════════════════════════════════════════════════════

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
  state: ProductState;
}

/**
 * Waliduje dane wejściowe produktu
 * Zwraca stan i listę błędów
 */
export function validateProductInput(input: ProductInput): ValidationResult {
  const errors: string[] = [];

  // Sprawdź wymagane pola
  if (input.mass_g === null || input.mass_g === undefined) {
    errors.push('Brak masy substancji');
  } else if (input.mass_g <= 0) {
    errors.push('Masa musi być większa od 0');
  }

  if (!input.solvent || input.solvent.trim() === '') {
    errors.push('Nie wybrano rozpuszczalnika');
  }

  if (input.solubility_hot_g100ml === null || input.solubility_hot_g100ml === undefined) {
    errors.push('Brak rozpuszczalności na gorąco');
  } else if (input.solubility_hot_g100ml <= 0) {
    errors.push('Rozpuszczalność na gorąco musi być większa od 0');
  }

  if (input.solubility_cold_g100ml === null || input.solubility_cold_g100ml === undefined) {
    errors.push('Brak rozpuszczalności na zimno');
  } else if (input.solubility_cold_g100ml < 0) {
    errors.push('Rozpuszczalność na zimno nie może być ujemna');
  }

  // Logiczna walidacja
  if (
    input.solubility_hot_g100ml !== null &&
    input.solubility_cold_g100ml !== null &&
    input.solubility_cold_g100ml >= input.solubility_hot_g100ml
  ) {
    errors.push('Rozpuszczalność na zimno musi być mniejsza niż na gorąco');
  }

  // Określ stan
  let state: ProductState;
  if (errors.length > 0) {
    // Sprawdź czy to draft (niekompletne) czy error (błędne)
    const hasCriticalError = errors.some(e => 
      e.includes('musi być') || e.includes('nie może')
    );
    state = hasCriticalError ? 'error' : 'draft';
  } else {
    state = 'ready';
  }

  return {
    isValid: errors.length === 0,
    errors,
    state,
  };
}

// ═══════════════════════════════════════════════════════════════
// OBLICZENIA - Czysta matematyka
// ═══════════════════════════════════════════════════════════════

export interface CalculationResult {
  success: boolean;
  result: ProductResult | null;
  error?: string;
}

/**
 * Główna funkcja obliczeniowa
 * 
 * WZORY:
 * V = (m × 100 / S_hot) × margin
 * loss = (V × S_cold) / 100
 * yield = m - loss
 * percent = (yield / m) × 100
 */
export function calculateCrystallization(
  input: ProductInput,
  config: CalculatorConfig = DEFAULT_CONFIG
): CalculationResult {
  
  // Walidacja przed obliczeniami
  const validation = validateProductInput(input);
  if (!validation.isValid) {
    return {
      success: false,
      result: null,
      error: `Nie można obliczyć: ${validation.errors.join(', ')}`,
    };
  }

  // Wyciągnij wartości (już zwalidowane)
  const mass = input.mass_g!;
  const solHot = input.solubility_hot_g100ml!;
  const solCold = input.solubility_cold_g100ml!;
  const margin = config.safety_margin;

  // ═══════════════════════════════════════════════════════════════
  // WZÓR 1: Objętość rozpuszczalnika
  // V = (masa × 100 / rozpuszczalność_gorąca) × margines
  // ═══════════════════════════════════════════════════════════════
  let volume = (mass * 100 / solHot) * margin;
  
  // Ogranicz do min/max
  volume = Math.max(config.min_volume_ml, volume);
  volume = Math.min(config.max_volume_ml, volume);
  
  // Zaokrąglij do 1 miejsca po przecinku
  volume = Math.round(volume * 10) / 10;

  // ═══════════════════════════════════════════════════════════════
  // WZÓR 2: Strata w cieczy macierzystej
  // strata = (objętość × rozpuszczalność_zimna) / 100
  // ═══════════════════════════════════════════════════════════════
  let loss = (volume * solCold) / 100;
  loss = Math.round(loss * 100) / 100; // 2 miejsca po przecinku

  // ═══════════════════════════════════════════════════════════════
  // WZÓR 3: Wydajność (masa produktu)
  // wydajność = masa_wejściowa - strata
  // ═══════════════════════════════════════════════════════════════
  let yield_g = mass - loss;
  yield_g = Math.max(0, yield_g); // Nie może być ujemna
  yield_g = Math.round(yield_g * 100) / 100;

  // ═══════════════════════════════════════════════════════════════
  // WZÓR 4: Procent wydajności
  // procent = (wydajność / masa) × 100
  // ═══════════════════════════════════════════════════════════════
  let yield_percent = (yield_g / mass) * 100;
  yield_percent = Math.round(yield_percent * 10) / 10; // 1 miejsce po przecinku

  // Zbuduj wynik
  const result: ProductResult = {
    solvent_volume_ml: volume,
    expected_yield_g: yield_g,
    loss_in_mother_liquor_g: loss,
    yield_percent: yield_percent,
    calculated_at: new Date(),
  };

  return {
    success: true,
    result,
  };
}

// ═══════════════════════════════════════════════════════════════
// OBLICZENIA ZBIORCZE - Wiele produktów
// ═══════════════════════════════════════════════════════════════

export interface BatchCalculationResult {
  total_products: number;
  calculated: number;
  failed: number;
  results: Map<string, CalculationResult>;
}

/**
 * Oblicza wiele produktów naraz
 */
export function calculateBatch(
  products: ProductInput[],
  config: CalculatorConfig = DEFAULT_CONFIG
): BatchCalculationResult {
  
  const results = new Map<string, CalculationResult>();
  let calculated = 0;
  let failed = 0;

  for (const product of products) {
    const result = calculateCrystallization(product, config);
    results.set(product.id, result);
    
    if (result.success) {
      calculated++;
    } else {
      failed++;
    }
  }

  return {
    total_products: products.length,
    calculated,
    failed,
    results,
  };
}

// ═══════════════════════════════════════════════════════════════
// HELPER: Stwórz pełny obiekt Product z Input
// ═══════════════════════════════════════════════════════════════

export function createProduct(input: ProductInput): Product {
  const validation = validateProductInput(input);
  
  return {
    input,
    state: validation.state,
    result: null,
    validation_errors: validation.errors,
  };
}

/**
 * Zaktualizuj produkt po obliczeniu
 */
export function updateProductWithResult(
  product: Product,
  calcResult: CalculationResult
): Product {
  if (calcResult.success && calcResult.result) {
    return {
      ...product,
      state: 'calculated',
      result: calcResult.result,
      validation_errors: [],
    };
  } else {
    return {
      ...product,
      state: 'error',
      result: null,
      validation_errors: [calcResult.error || 'Nieznany błąd'],
    };
  }
}

// ═══════════════════════════════════════════════════════════════
// EKSPORT GŁÓWNY
// ═══════════════════════════════════════════════════════════════

export const CrystallizationCalculator = {
  validate: validateProductInput,
  calculate: calculateCrystallization,
  calculateBatch,
  createProduct,
  updateProductWithResult,
};

export default CrystallizationCalculator;
