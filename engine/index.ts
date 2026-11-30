/**
 * ═══════════════════════════════════════════════════════════════
 * 📦 ENGINE INDEX - Eksport wszystkich modułów silnika
 * ═══════════════════════════════════════════════════════════════
 */

// Typy danych
export * from './types';

// Kalkulator krystalizacji
export { 
  CrystallizationCalculator,
  validateProductInput,
  calculateCrystallization,
  calculateBatch,
  createProduct,
  updateProductWithResult,
} from './crystallizationCalculator';

// Logika agenta
export {
  AgentLogic,
  analyzeProducts,
  decideAgentAction,
  generateAgentMessage,
} from './agentLogic';

// Typy dla agenta
export type { AgentDecision, ProductsAnalysis } from './agentLogic';
export type { ValidationResult, CalculationResult, BatchCalculationResult } from './crystallizationCalculator';
