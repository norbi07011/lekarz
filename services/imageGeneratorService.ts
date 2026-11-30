// ═══════════════════════════════════════════════════════════════════════════════
// Image Generator Service - Profesjonalne generowanie obrazów chemicznych
// Zoptymalizowany dla Stable Diffusion 2.1 + Pollinations.ai (FLUX)
// ═══════════════════════════════════════════════════════════════════════════════

export interface GeneratedImage {
  id: string;
  url: string;
  prompt: string;
  negativePrompt?: string;
  step: number;
  description: string;
  timestamp: number;
  source?: 'pollinations' | 'local';
}

export type ImageGeneratorMode = 'pollinations' | 'local' | 'auto';

// DOMYŚLNIE: local (lokalny) - wymaga uruchomionego local_image_server.py
let currentMode: ImageGeneratorMode = 'local';
const LOCAL_SERVER_URL = 'http://localhost:5002';

// ═══════════════════════════════════════════════════════════════════════════════
// PROFESJONALNY SYSTEM PROMPTÓW DLA STABLE DIFFUSION
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * ZASADY STABLE DIFFUSION:
 * 1. Prompty muszą być w języku ANGIELSKIM
 * 2. Używaj TAGÓW oddzielonych przecinkami, nie zdań
 * 3. Ważniejsze elementy NA POCZĄTKU promptu
 * 4. NEGATIVE PROMPT eliminuje niechciane elementy
 * 5. Dodawaj tagi jakości: "masterpiece, best quality, highly detailed"
 * 6. Unikaj: tekstu, liter, liczb w obrazie
 */

// Bazowe tagi jakości (ZAWSZE dodawane)
const QUALITY_TAGS = [
  'masterpiece',
  'best quality', 
  'highly detailed',
  'professional photograph',
  'sharp focus',
  '8k uhd',
  'high resolution',
  'realistic'
];

// Negatywne tagi - eliminują śmieci
const NEGATIVE_PROMPT_BASE = [
  'text', 'watermark', 'signature', 'logo', 'letters', 'numbers', 'words', 'label',
  'blurry', 'low quality', 'lowres', 'jpeg artifacts', 'compression artifacts',
  'ugly', 'deformed', 'disfigured', 'mutated', 'bad anatomy',
  'duplicate', 'error', 'cropped', 'out of frame',
  'worst quality', 'normal quality', 'amateur',
  'cartoon', 'anime', 'drawing', 'painting', 'sketch', 'illustration',
  'oversaturated', 'overexposed', 'underexposed',
  'cgi', '3d render', 'digital art'
].join(', ');

// Tagi dla chemii
const CHEMISTRY_CONTEXT = [
  'chemistry laboratory',
  'scientific equipment',
  'laboratory glassware',
  'clean lab environment',
  'professional lab setup',
  'borosilicate glass',
  'laboratory bench'
];

const SAFETY_TAGS = [
  'scientist wearing safety goggles',
  'white lab coat',
  'protective gloves',
  'proper safety equipment'
];

const LIGHTING_TAGS = [
  'professional studio lighting',
  'soft diffused light',
  'bright laboratory lighting',
  'natural daylight'
];

// Style renderowania
const STYLE_PRESETS: Record<string, string[]> = {
  photorealistic: [
    'photorealistic',
    'photograph',
    'realistic',
    'professional photography',
    'stock photo',
    'DSLR photo',
    'depth of field'
  ],
  scientific: [
    'scientific illustration',
    'medical illustration',
    'textbook illustration',
    'educational',
    'technical drawing',
    'detailed diagram'
  ],
  '3d-render': [
    '3d render',
    'octane render',
    'unreal engine 5',
    'physically based rendering',
    'ray tracing',
    'volumetric lighting',
    'cinematic'
  ],
  diagram: [
    'technical diagram',
    'schematic',
    'infographic',
    'clean design',
    'minimal',
    'white background'
  ]
};

// ═══════════════════════════════════════════════════════════════════════════════
// SŁOWNIKI TŁUMACZEŃ PL -> EN (wizualne opisy)
// ═══════════════════════════════════════════════════════════════════════════════

const LAB_EQUIPMENT: Record<string, string> = {
  'kolba': 'round bottom glass flask with liquid inside',
  'kolba kulista': 'spherical borosilicate glass flask',
  'kolba stożkowa': 'erlenmeyer conical flask',
  'kolba miarowa': 'volumetric flask with graduation marks',
  'zlewka': 'glass beaker with measurement markings',
  'cylinder': 'graduated cylinder with liquid',
  'cylinder miarowy': 'graduated measuring cylinder',
  'probówka': 'glass test tube in rack',
  'pipeta': 'laboratory pipette',
  'biureta': 'burette with stopcock valve',
  'lejek': 'glass funnel',
  'lejek rozdzielczy': 'separating funnel with two liquid layers',
  'palnik': 'bunsen burner with blue flame',
  'palnik bunsena': 'bunsen burner with bright blue flame',
  'łaźnia wodna': 'water bath with steam rising',
  'łaźnia': 'heating bath',
  'płyta grzewcza': 'hot plate magnetic stirrer',
  'chłodnica': 'liebig condenser with cooling water tubes',
  'chłodnica zwrotna': 'reflux condenser setup',
  'refluks': 'reflux apparatus with condenser',
  'mieszadło': 'magnetic stirrer with spinning stir bar',
  'mieszadło magnetyczne': 'magnetic stirrer plate with rotating bar',
  'wirówka': 'laboratory centrifuge machine',
  'destylator': 'complete distillation apparatus setup',
  'kolumna': 'fractional distillation column',
  'waga': 'analytical balance scale',
  'waga analityczna': 'precision analytical balance',
  'termometr': 'laboratory thermometer in liquid',
  'statyw': 'laboratory stand with clamps',
  'eksykator': 'desiccator with silica gel',
  'suszarka': 'laboratory drying oven'
};

const CHEMICAL_PROCESSES: Record<string, string> = {
  'mieszanie': 'swirling liquid mixture in flask',
  'ogrzewanie': 'heating flask over flame with rising steam',
  'gotowanie': 'boiling liquid with bubbles rising',
  'wrzenie': 'vigorously boiling liquid with vapor',
  'chłodzenie': 'flask cooling in ice bath with condensation',
  'destylacja': 'distillation process with vapor condensing',
  'filtracja': 'filtration through filter paper into flask',
  'filtrowanie': 'filtering solution through funnel',
  'ekstrakcja': 'liquid-liquid extraction with two layers separating',
  'krystalizacja': 'crystals forming in cooling solution',
  'wytrącanie': 'precipitate forming in cloudy solution',
  'osadzanie': 'sediment settling at bottom of vessel',
  'rozpuszczanie': 'solid dissolving in clear liquid',
  'reakcja': 'chemical reaction in progress with color change',
  'synteza': 'organic synthesis reaction setup',
  'dodawanie': 'adding reagent dropwise from pipette',
  'wlewanie': 'pouring liquid carefully into vessel',
  'odmierzanie': 'measuring liquid in graduated cylinder',
  'ważenie': 'weighing powder on analytical balance',
  'suszenie': 'drying crystals in oven',
  'przepłukiwanie': 'rinsing glassware with solvent',
  'wyparowanie': 'evaporating solvent from solution',
  'kondensacja': 'vapor condensing on cold surface'
};

const SUBSTANCE_VISUALS: Record<string, string> = {
  'morfina': 'white crystalline powder in glass vial',
  'kofeina': 'white needle-like crystals',
  'aspiryna': 'white tablet and crystalline powder',
  'siarka': 'bright yellow sulfur powder',
  'jod': 'dark purple iodine crystals with vapor',
  'brom': 'dark red-brown bromine liquid',
  'chlor': 'yellowish green chlorine gas',
  'miedź': 'blue copper sulfate solution',
  'żelazo': 'rust orange iron compound',
  'srebro': 'silver metallic precipitate',
  'złoto': 'golden yellow solution',
  'kwas': 'colorless acid solution',
  'zasada': 'clear basic solution',
  'sól': 'white crystalline salt',
  'alkohol': 'clear alcohol solution',
  'eter': 'volatile clear ether liquid',
  'aceton': 'clear acetone solvent',
  'benzen': 'clear aromatic liquid',
  'toluen': 'clear toluene solvent'
};

// ═══════════════════════════════════════════════════════════════════════════════
// FUNKCJE POMOCNICZE
// ═══════════════════════════════════════════════════════════════════════════════

async function checkLocalServer(): Promise<boolean> {
  // Szybki timeout - nie blokuj jeśli serwer nie działa
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 500); // 500ms max
    
    const response = await fetch(`${LOCAL_SERVER_URL}/health`, { 
      method: 'GET',
      signal: controller.signal
    });
    
    clearTimeout(timeoutId);
    return response.ok;
  } catch {
    return false;
  }
}

export function setImageGeneratorMode(mode: ImageGeneratorMode): void {
  currentMode = mode;
  console.log(`🎨 Image Generator mode: ${mode}`);
}

export function getImageGeneratorMode(): ImageGeneratorMode {
  return currentMode;
}

export async function getLocalServerStatus(): Promise<{
  available: boolean;
  modelLoaded?: boolean;
  gpu?: string;
  vram?: string;
}> {
  try {
    const response = await fetch(`${LOCAL_SERVER_URL}/health`);
    if (response.ok) {
      const data = await response.json();
      return {
        available: true,
        modelLoaded: data.model_loaded,
        gpu: data.gpu,
        vram: data.vram_total
      };
    }
  } catch {}
  return { available: false };
}

export interface ImageGenerationRequest {
  basePrompt: string;
  steps: string[];
  style?: 'photorealistic' | 'diagram' | 'scientific' | '3d-render';
  equipment?: string[];
}

// ═══════════════════════════════════════════════════════════════════════════════
// BUDOWANIE PROMPTÓW
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Parsuje polski opis i wyciąga wizualne elementy
 */
function extractVisualElements(description: string): string[] {
  const elements: string[] = [];
  const lowerDesc = description.toLowerCase();
  
  // Szukaj sprzętu
  for (const [pl, en] of Object.entries(LAB_EQUIPMENT)) {
    if (lowerDesc.includes(pl)) {
      elements.push(en);
    }
  }
  
  // Szukaj procesów
  for (const [pl, en] of Object.entries(CHEMICAL_PROCESSES)) {
    if (lowerDesc.includes(pl)) {
      elements.push(en);
    }
  }
  
  // Szukaj substancji
  for (const [pl, en] of Object.entries(SUBSTANCE_VISUALS)) {
    if (lowerDesc.includes(pl)) {
      elements.push(en);
    }
  }
  
  return elements;
}

/**
 * Tłumaczy pozostałe polskie słowa
 */
function translatePolishTerms(text: string): string {
  const dict: Record<string, string> = {
    'dodaj': 'adding', 'wlej': 'pouring', 'wymieszaj': 'mixing',
    'podgrzej': 'heating', 'ochłodź': 'cooling', 'przefiltruj': 'filtering',
    'roztwór': 'solution', 'proszek': 'powder', 'kryształy': 'crystals',
    'ciecz': 'liquid', 'gaz': 'gas', 'para': 'vapor', 'osad': 'precipitate',
    'biały': 'white', 'żółty': 'yellow', 'czerwony': 'red', 'niebieski': 'blue',
    'zielony': 'green', 'czarny': 'black', 'brązowy': 'brown', 'pomarańczowy': 'orange',
    'bezbarwny': 'colorless', 'przezroczysty': 'transparent', 'mętny': 'cloudy',
    'etap': 'step', 'krok': 'step', 'faza': 'phase',
    'przygotowanie': 'preparation', 'oczyszczanie': 'purification',
    'produkt': 'product', 'substrat': 'reagent', 'katalizator': 'catalyst'
  };
  
  let result = text.toLowerCase();
  for (const [pl, en] of Object.entries(dict)) {
    result = result.replace(new RegExp(pl, 'gi'), en);
  }
  return result;
}

/**
 * Buduje profesjonalny prompt dla Stable Diffusion
 * WAŻNE: Każdy krok MUSI mieć unikalny prompt!
 */
function buildSDPrompt(
  description: string,
  style: 'photorealistic' | 'scientific' | '3d-render' | 'diagram' = 'photorealistic',
  stepNum?: number,
  totalSteps?: number
): { prompt: string; negativePrompt: string } {
  
  const tags: string[] = [];
  
  // 1. JAKOŚĆ (krótsza lista - nowy API wymaga krótszych promptów)
  tags.push('masterpiece', 'best quality', 'highly detailed', '8k uhd');
  
  // 2. GŁÓWNY TEMAT - NAJPIERW! (najważniejsze dla unikalności)
  // Przetłumacz opis na angielski
  const translatedDesc = translatePolishTerms(description);
  
  // Wyciągnij wizualne elementy ze słowników
  const visualElements = extractVisualElements(description);
  
  // Dodaj przetłumaczony opis (skrócony do 50 znaków) - to daje UNIKALNOŚĆ
  const shortDesc = translatedDesc.substring(0, 60).trim();
  if (shortDesc.length > 5) {
    tags.push(shortDesc);
  }
  
  // Dodaj rozpoznane elementy
  if (visualElements.length > 0) {
    tags.push(...visualElements.slice(0, 3)); // Max 3 elementy
  }
  
  // 3. STYL (krótsza lista)
  const stylePreset = STYLE_PRESETS[style] || STYLE_PRESETS.photorealistic;
  tags.push(...stylePreset.slice(0, 2)); // Max 2 tagi stylu
  
  // 4. KONTEKST (minimalny)
  tags.push('chemistry laboratory', 'scientific equipment');
  
  // 5. FAZA PROCESU - dodaje unikalność per krok
  if (stepNum && totalSteps) {
    tags.push(`step ${stepNum} of ${totalSteps}`);
    const progress = stepNum / totalSteps;
    if (progress <= 0.25) {
      tags.push('preparation phase');
    } else if (progress <= 0.5) {
      tags.push('reaction in progress');
    } else if (progress <= 0.75) {
      tags.push('processing phase');
    } else {
      tags.push('final product');
    }
  }
  
  return {
    prompt: tags.join(', '),
    negativePrompt: NEGATIVE_PROMPT_BASE
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// GENEROWANIE OBRAZÓW
// ═══════════════════════════════════════════════════════════════════════════════

function generatePollinationsUrl(prompt: string, seed?: number): string {
  // Skróć prompt do max 300 znaków - nowy API wymaga krótszych
  const shortPrompt = prompt
    .split(', ')
    .slice(0, 12) // Max 12 tagów
    .join(', ')
    .substring(0, 300);
  
  const encodedPrompt = encodeURIComponent(shortPrompt);
  
  // SEED musi być <= 2147483647 (max int32)!
  // Date.now() daje ~1.7 biliona co jest za duże
  const safeSeed = seed 
    ? (seed % 2147483647) 
    : Math.floor(Math.random() * 2147483647);
  
  // Pollinations.ai - image.pollinations.ai działa bez autentykacji
  // gen.pollinations.ai wymaga auth - NIE UŻYWAĆ
  const url = `https://image.pollinations.ai/prompt/${encodedPrompt}?width=768&height=768&seed=${safeSeed}&nologo=true&model=flux`;
  
  console.log(`🖼️ URL: ${url.substring(0, 100)}...`);
  return url;
}

async function generateLocalImage(
  prompt: string, 
  negativePrompt: string,
  seed?: number
): Promise<string | null> {
  try {
    const response = await fetch(`${LOCAL_SERVER_URL}/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        prompt,
        negative_prompt: negativePrompt,
        width: 768,
        height: 768,
        steps: 25,
        guidance: 7.5,
        seed,
        format: 'base64'
      })
    });
    
    if (response.ok) {
      const data = await response.json();
      return data.image;
    }
  } catch (error) {
    console.error('Local image generation failed:', error);
  }
  return null;
}

async function smartGenerateImage(
  prompt: string, 
  negativePrompt: string,
  seed?: number
): Promise<{ url: string; source: 'pollinations' | 'local' }> {
  
  // Tryb lokalny - wymaga uruchomionego serwera
  if (currentMode === 'local') {
    const localAvailable = await checkLocalServer();
    
    if (localAvailable) {
      const localImage = await generateLocalImage(prompt, negativePrompt, seed);
      if (localImage) {
        return { url: localImage, source: 'local' };
      }
    }
    
    throw new Error('⚠️ Lokalny serwer obrazów niedostępny!\n\nUruchom w osobnym terminalu:\n  cd "c:\\AI PROJEKT\\chemlab-ai-studio"\n  python local_image_server.py\n\nSerwer musi nasłuchiwać na http://localhost:5002');
  }
  
  // Tryb auto - spróbuj lokalnego, jak nie to online
  if (currentMode === 'auto') {
    try {
      const localAvailable = await checkLocalServer();
      if (localAvailable) {
        const localImage = await generateLocalImage(prompt, negativePrompt, seed);
        if (localImage) {
          return { url: localImage, source: 'local' };
        }
      }
    } catch {
      // Ignoruj błąd lokalnego, użyj online
    }
  }
  
  // Domyślnie: Pollinations (online) - ZAWSZE działa
  return { url: generatePollinationsUrl(prompt, seed), source: 'pollinations' };
}

// ═══════════════════════════════════════════════════════════════════════════════
// GŁÓWNE FUNKCJE EKSPORTOWANE
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Generuj serię obrazów dla kroków syntezy
 */
export async function generateImageSeries(
  request: ImageGenerationRequest
): Promise<GeneratedImage[]> {
  const { steps, style = 'photorealistic' } = request;
  const images: GeneratedImage[] = [];
  
  // BEZPIECZNY SEED - max 2147483647 (int32)
  const baseSeed = Math.floor(Math.random() * 2000000000);
  
  for (let i = 0; i < steps.length; i++) {
    const stepNum = i + 1;
    const stepDesc = steps[i];
    
    // Zbuduj profesjonalny prompt - WAŻNE: stepDesc musi być unikalny!
    const { prompt, negativePrompt } = buildSDPrompt(stepDesc, style, stepNum, steps.length);
    
    // Debug: pokaż unikalny opis kroku
    console.log(`🎨 Step ${stepNum}/${steps.length}: "${stepDesc.substring(0, 50)}..."`);
    console.log(`   → Prompt: ${prompt.substring(0, 80)}...`);
    
    try {
      const { url, source } = await smartGenerateImage(prompt, negativePrompt, baseSeed + i);
      
      images.push({
        id: `img_${Date.now()}_${stepNum}`,
        url,
        prompt,
        negativePrompt,
        step: stepNum,
        description: stepDesc,
        timestamp: Date.now(),
        source
      });
    } catch (error) {
      console.error(`Failed to generate image for step ${stepNum}:`, error);
    }
    
    // Krótka pauza między generowaniami
    if (i < steps.length - 1) {
      await new Promise(resolve => setTimeout(resolve, 500));
    }
  }
  
  return images;
}

/**
 * Generuj pojedynczy obraz
 */
export async function generateSingleImage(
  description: string,
  style: 'photorealistic' | 'diagram' | 'scientific' | '3d-render' = 'photorealistic'
): Promise<GeneratedImage> {
  const { prompt, negativePrompt } = buildSDPrompt(description, style);
  
  console.log(`🎨 Generating: ${prompt.substring(0, 100)}...`);
  
  const { url, source } = await smartGenerateImage(prompt, negativePrompt);
  
  return {
    id: `img_${Date.now()}`,
    url,
    prompt,
    negativePrompt,
    step: 1,
    description,
    timestamp: Date.now(),
    source
  };
}

/**
 * Generuj obraz molekuły
 */
export async function generateMoleculeImage(
  moleculeName: string,
  style: 'photorealistic' | '3d-render' = '3d-render'
): Promise<GeneratedImage> {
  const prompt = [
    ...QUALITY_TAGS,
    ...STYLE_PRESETS[style],
    `${moleculeName} molecule`,
    '3D molecular structure',
    'ball and stick model',
    'atom bonds visible',
    'scientific visualization',
    'dark background',
    'glowing atoms',
    'colorful element spheres',
    'carbon atoms gray',
    'oxygen atoms red',
    'nitrogen atoms blue',
    'hydrogen atoms white'
  ].join(', ');
  
  const { url, source } = await smartGenerateImage(prompt, NEGATIVE_PROMPT_BASE);
  
  return {
    id: `mol_${Date.now()}`,
    url,
    prompt,
    negativePrompt: NEGATIVE_PROMPT_BASE,
    step: 1,
    description: `Molekuła ${moleculeName}`,
    timestamp: Date.now(),
    source
  };
}

/**
 * Generuj obraz reakcji chemicznej
 */
export async function generateReactionImage(
  reactants: string[],
  products: string[],
  conditions?: string
): Promise<GeneratedImage> {
  const reactionDesc = `${reactants.join(' + ')} → ${products.join(' + ')}`;
  
  const prompt = [
    ...QUALITY_TAGS,
    ...STYLE_PRESETS.photorealistic,
    'chemical reaction in progress',
    `reactants: ${reactants.join(', ')}`,
    `products forming: ${products.join(', ')}`,
    conditions ? `reaction conditions: ${conditions}` : '',
    ...CHEMISTRY_CONTEXT,
    ...LIGHTING_TAGS,
    'visible color change',
    'reaction flask',
    'bubbling solution'
  ].filter(Boolean).join(', ');
  
  const { url, source } = await smartGenerateImage(prompt, NEGATIVE_PROMPT_BASE);
  
  return {
    id: `rxn_${Date.now()}`,
    url,
    prompt,
    negativePrompt: NEGATIVE_PROMPT_BASE,
    step: 1,
    description: reactionDesc,
    timestamp: Date.now(),
    source
  };
}

/**
 * Generuj obraz sprzętu laboratoryjnego
 */
export async function generateEquipmentImage(
  equipmentList: string[],
  style: 'photorealistic' | 'diagram' = 'photorealistic'
): Promise<GeneratedImage> {
  const translatedEquipment = equipmentList.map(eq => 
    LAB_EQUIPMENT[eq.toLowerCase()] || eq
  );
  
  const prompt = [
    ...QUALITY_TAGS,
    ...STYLE_PRESETS[style],
    ...translatedEquipment,
    'laboratory setup',
    'clean glassware',
    'professional arrangement',
    ...LIGHTING_TAGS
  ].join(', ');
  
  const { url, source } = await smartGenerateImage(prompt, NEGATIVE_PROMPT_BASE);
  
  return {
    id: `equip_${Date.now()}`,
    url,
    prompt,
    negativePrompt: NEGATIVE_PROMPT_BASE,
    step: 1,
    description: `Sprzęt: ${equipmentList.join(', ')}`,
    timestamp: Date.now(),
    source
  };
}

// Eksport pomocniczy do testowania promptów
export function testPromptBuilder(description: string, style: 'photorealistic' | 'scientific' | '3d-render' | 'diagram' = 'photorealistic'): { prompt: string; negativePrompt: string } {
  return buildSDPrompt(description, style);
}

// ═══════════════════════════════════════════════════════════════════════════════
// FUNKCJE EKSTRAKCJI I POMOCNICZE URL
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Wyodrębnij kroki/etapy z odpowiedzi AI
 */
export function extractStepsFromAIResponse(aiResponse: string): string[] {
  const steps: string[] = [];
  
  // Szukaj numerowanych kroków (1. 2. 3. lub 1) 2) 3))
  const numberedPattern = /(?:^|\n)\s*(?:\d+[\.\)]\s*\*{0,2}|[\*\-]\s*(?:Krok|Step|Etap)\s*\d+[\:\.]?\s*\*{0,2})\s*(.+?)(?=\n|$)/gi;
  let match;
  
  while ((match = numberedPattern.exec(aiResponse)) !== null) {
    const step = match[1].replace(/\*{1,2}/g, '').trim();
    if (step.length > 10 && step.length < 500) {
      steps.push(step);
    }
  }
  
  // Jeśli nie znaleziono numerowanych, szukaj punktów
  if (steps.length < 2) {
    const bulletPattern = /(?:^|\n)\s*[\*\-•]\s*(.+?)(?=\n|$)/gi;
    while ((match = bulletPattern.exec(aiResponse)) !== null) {
      const step = match[1].replace(/\*{1,2}/g, '').trim();
      if (step.length > 15 && step.length < 500) {
        steps.push(step);
      }
    }
  }
  
  // Jeśli nadal mało, podziel na zdania z kluczowymi słowami
  if (steps.length < 2) {
    const keywords = ['dodaj', 'wlej', 'ogrzej', 'mieszaj', 'filtruj', 'destyluj', 'rozpuść', 
                      'add', 'pour', 'heat', 'mix', 'filter', 'distill', 'dissolve'];
    const sentences = aiResponse.split(/[.!?]+/);
    
    for (const sentence of sentences) {
      const lower = sentence.toLowerCase();
      if (keywords.some(kw => lower.includes(kw)) && sentence.length > 15) {
        steps.push(sentence.trim());
      }
    }
  }
  
  return steps.slice(0, 15); // Max 15 kroków
}

/**
 * Generuj URL dla molekuły (synchroniczne)
 */
export function generateMoleculeImageUrl(moleculeName: string): string {
  const prompt = [
    'masterpiece', 'best quality', 'highly detailed',
    '3d render', 'scientific visualization',
    `${moleculeName} molecule`,
    '3D molecular structure',
    'ball and stick model',
    'atom bonds visible',
    'dark background',
    'glowing atoms',
    'colorful element spheres'
  ].join(', ');
  
  return generatePollinationsUrl(prompt);
}

/**
 * Generuj URL dla reakcji (synchroniczne)
 */
export function generateReactionImageUrl(
  reactants: string[],
  products: string[],
  conditions?: string
): string {
  const prompt = [
    'masterpiece', 'best quality', 'highly detailed',
    'professional photograph', 'realistic',
    'chemistry laboratory',
    'chemical reaction in progress',
    'laboratory glassware',
    `reactants ${reactants.join(' and ')}`,
    'color change visible',
    'bubbling solution',
    'professional lighting'
  ].join(', ');
  
  return generatePollinationsUrl(prompt);
}

/**
 * Generuj URL dla opisu laboratorium (synchroniczne)
 */
export function generateLabImageUrl(description: string, style: 'photorealistic' | 'diagram' | 'scientific' | '3d-render' = 'photorealistic'): string {
  const { prompt } = buildSDPrompt(description, style);
  return generatePollinationsUrl(prompt);
}
