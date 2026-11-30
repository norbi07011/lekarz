/**
 * ═══════════════════════════════════════════════════════════════
 * 🧪 TEST SILNIKA KALKULATORA
 * ═══════════════════════════════════════════════════════════════
 * 
 * Uruchom: npx ts-node engine/test.ts
 */

import { 
  CrystallizationCalculator,
  ProductInput,
  Product,
  createProduct,
  updateProductWithResult,
  AgentLogic,
} from './index';

console.log('═══════════════════════════════════════════════════════════════');
console.log('🧪 TEST SILNIKA KALKULATORA KRYSTALIZACJI');
console.log('═══════════════════════════════════════════════════════════════\n');

// ═══════════════════════════════════════════════════════════════
// TEST 1: Walidacja - produkt niekompletny
// ═══════════════════════════════════════════════════════════════

console.log('📋 TEST 1: Walidacja produktu niekompletnego');

const incompleteInput: ProductInput = {
  id: 'test-1',
  name: 'Kofeina',
  mass_g: null,  // BRAK
  solvent: 'Woda',
  solubility_hot_g100ml: null,  // BRAK
  solubility_cold_g100ml: null, // BRAK
  method: 'cooling',
};

const validation1 = CrystallizationCalculator.validate(incompleteInput);
console.log('  Stan:', validation1.state);
console.log('  Błędy:', validation1.errors);
console.log('  ✅ Oczekiwano: draft + lista braków\n');

// ═══════════════════════════════════════════════════════════════
// TEST 2: Walidacja - produkt kompletny
// ═══════════════════════════════════════════════════════════════

console.log('📋 TEST 2: Walidacja produktu kompletnego');

const completeInput: ProductInput = {
  id: 'test-2',
  name: 'Kofeina',
  mass_g: 5,
  solvent: 'Woda',
  solubility_hot_g100ml: 67,   // 67 g/100mL w 100°C
  solubility_cold_g100ml: 2.2, // 2.2 g/100mL w 20°C
  method: 'cooling',
};

const validation2 = CrystallizationCalculator.validate(completeInput);
console.log('  Stan:', validation2.state);
console.log('  Błędy:', validation2.errors);
console.log('  ✅ Oczekiwano: ready + brak błędów\n');

// ═══════════════════════════════════════════════════════════════
// TEST 3: Obliczenia
// ═══════════════════════════════════════════════════════════════

console.log('📋 TEST 3: Obliczenia krystalizacji kofeiny (5g w wodzie)');

const calcResult = CrystallizationCalculator.calculate(completeInput);

if (calcResult.success && calcResult.result) {
  console.log('  Objętość wody:', calcResult.result.solvent_volume_ml, 'mL');
  console.log('  Strata:', calcResult.result.loss_in_mother_liquor_g, 'g');
  console.log('  Wydajność:', calcResult.result.expected_yield_g, 'g');
  console.log('  Procent:', calcResult.result.yield_percent, '%');
  console.log('  ✅ Obliczenia wykonane!\n');
  
  // Weryfikacja wzorów:
  // V = (5 × 100 / 67) × 1.1 = 8.2 mL
  // loss = (8.2 × 2.2) / 100 = 0.18 g
  // yield = 5 - 0.18 = 4.82 g
  // percent = 4.82 / 5 × 100 = 96.4%
  console.log('  📐 Weryfikacja wzorów:');
  console.log('  V = (5 × 100 / 67) × 1.1 = 8.2 mL');
  console.log('  loss = (8.2 × 2.2) / 100 = 0.18 g');
  console.log('  yield = 5 - 0.18 = 4.82 g\n');
} else {
  console.log('  ❌ Błąd:', calcResult.error);
}

// ═══════════════════════════════════════════════════════════════
// TEST 4: Agent Logic
// ═══════════════════════════════════════════════════════════════

console.log('📋 TEST 4: Logika agenta');

// Stwórz produkty
const product1 = createProduct(incompleteInput);
const product2 = createProduct(completeInput);

console.log('\n  Produkt 1 (niekompletny):');
console.log('    Stan:', product1.state);

console.log('\n  Produkt 2 (kompletny):');
console.log('    Stan:', product2.state);

// Analiza produktów
const analysis = AgentLogic.analyzeProducts([product1, product2]);
console.log('\n  Analiza produktów:');
console.log('    Razem:', analysis.total);
console.log('    Gotowe:', analysis.ready.length);
console.log('    Niekompletne:', analysis.draft.length);
console.log('    Wszystkie gotowe:', analysis.all_ready);

// Decyzja agenta
const decision = AgentLogic.decideAgentAction([product1, product2], false);
console.log('\n  Decyzja agenta:', decision.action);
console.log('  Komunikat:', AgentLogic.generateAgentMessage(decision));

// ═══════════════════════════════════════════════════════════════
// TEST 5: Pełny workflow
// ═══════════════════════════════════════════════════════════════

console.log('\n📋 TEST 5: Pełny workflow (tylko gotowe produkty)');

const readyProducts = [product2]; // Tylko kompletny
const decision2 = AgentLogic.decideAgentAction(readyProducts, false);
console.log('  Decyzja (bez potwierdzenia):', decision2.action);

const decision3 = AgentLogic.decideAgentAction(readyProducts, true);
console.log('  Decyzja (z potwierdzeniem):', decision3.action);

if (decision3.action === 'run_calculator') {
  console.log('  🧮 Uruchamiam kalkulator...');
  const batchResult = CrystallizationCalculator.calculateBatch(decision3.products);
  console.log('  Policzono:', batchResult.calculated);
  console.log('  Błędy:', batchResult.failed);
}

console.log('\n═══════════════════════════════════════════════════════════════');
console.log('✅ WSZYSTKIE TESTY ZAKOŃCZONE');
console.log('═══════════════════════════════════════════════════════════════');
