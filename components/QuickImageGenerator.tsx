import React, { useState, useEffect } from 'react';
import { 
  generateSingleImage, 
  generateMoleculeImageUrl, 
  generateReactionImageUrl,
  GeneratedImage,
  setImageGeneratorMode,
  getImageGeneratorMode,
  getLocalServerStatus,
  ImageGeneratorMode
} from '../services/imageGeneratorService';

interface QuickImageGeneratorProps {
  isOpen: boolean;
  onClose: () => void;
}

export const QuickImageGenerator: React.FC<QuickImageGeneratorProps> = ({ isOpen, onClose }) => {
  const [mode, setMode] = useState<'molecule' | 'reaction' | 'lab' | 'custom'>('molecule');
  const [moleculeName, setMoleculeName] = useState('');
  const [reactants, setReactants] = useState('');
  const [products, setProducts] = useState('');
  const [conditions, setConditions] = useState('');
  const [customPrompt, setCustomPrompt] = useState('');
  const [labDescription, setLabDescription] = useState('');
  const [style, setStyle] = useState<'photorealistic' | 'diagram' | 'scientific' | '3d-render'>('photorealistic');
  
  const [generatedImage, setGeneratedImage] = useState<GeneratedImage | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  
  // Nowe stany dla wyboru źródła
  const [generatorMode, setGeneratorMode] = useState<ImageGeneratorMode>(getImageGeneratorMode());
  const [localServerStatus, setLocalServerStatus] = useState<{
    available: boolean;
    gpu?: string;
    vram?: string;
  }>({ available: false });
  
  // Sprawdź status lokalnego serwera przy otwarciu
  useEffect(() => {
    if (isOpen) {
      getLocalServerStatus().then(setLocalServerStatus);
    }
  }, [isOpen]);
  
  // Aktualizuj tryb globalnie
  const handleModeChange = (newMode: ImageGeneratorMode) => {
    setGeneratorMode(newMode);
    setImageGeneratorMode(newMode);
  };

  if (!isOpen) return null;

  const handleGenerate = async () => {
    setIsLoading(true);
    setImageLoaded(false);
    setGeneratedImage(null);
    
    let imageUrl = '';
    let description = '';

    switch (mode) {
      case 'molecule':
        imageUrl = generateMoleculeImageUrl(moleculeName);
        description = `Struktura molekularna: ${moleculeName}`;
        break;
        
      case 'reaction':
        const reactantsList = reactants.split(',').map(r => r.trim());
        const productsList = products.split(',').map(p => p.trim());
        imageUrl = generateReactionImageUrl(reactantsList, productsList, conditions);
        description = `Reakcja: ${reactants} → ${products}`;
        break;
        
      case 'lab':
        const img = await generateSingleImage(labDescription, style);
        imageUrl = img.url;
        description = labDescription;
        break;
        
      case 'custom':
        const customImg = await generateSingleImage(customPrompt, style);
        imageUrl = customImg.url;
        description = customPrompt;
        break;
    }

    setGeneratedImage({
      id: `quick_${Date.now()}`,
      url: imageUrl,
      prompt: description,
      step: 1,
      description,
      timestamp: Date.now()
    });
    
    setIsLoading(false);
  };

  const downloadImage = () => {
    if (generatedImage) {
      window.open(generatedImage.url, '_blank');
    }
  };

  const examples = {
    molecule: ['Morfina', 'Kofeina', 'Aspiryna', 'Benzokaina', 'Ibuprofen', 'Paracetamol'],
    reaction: [
      { r: 'Etanol, Kwas octowy', p: 'Octan etylu, Woda', c: 'H2SO4, ogrzewanie' },
      { r: 'Benzen, HNO3', p: 'Nitrobenzen', c: 'H2SO4, 50°C' },
      { r: 'Acetanilid, Cl2', p: 'p-Chloroacetanilid', c: 'AlCl3' }
    ],
    lab: [
      'Destylacja pod próżnią z chłodnicą Liebiga',
      'Reakcja Grignarda w kolbie trójszyjnej',
      'Krystalizacja z roztworu w łaźni lodowej',
      'Ekstrakcja w rozdzielaczu',
      'Chromatografia kolumnowa na żelu krzemionkowym'
    ]
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
      <div className="bg-gray-900 rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-gradient-to-r from-purple-600 to-pink-600">
          <div className="flex items-center gap-3">
            <span className="text-3xl">🎨</span>
            <div>
              <h2 className="text-xl font-bold text-white">Generator Obrazów Chemicznych</h2>
              <p className="text-white/70 text-sm">Szybkie wizualizacje laboratoryjne AI</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/20 rounded-lg transition-colors text-white"
            title="Zamknij"
            aria-label="Zamknij"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left: Controls */}
            <div className="space-y-4">
              {/* Source selector - NOWE! */}
              <div className="bg-gray-800/50 rounded-xl p-3 border border-gray-700">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-gray-400 text-xs font-medium">🔌 Źródło obrazów:</span>
                  {localServerStatus.available && (
                    <span className="text-green-400 text-xs flex items-center gap-1">
                      <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                      {localServerStatus.gpu}
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    onClick={() => handleModeChange('auto')}
                    className={`px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                      generatorMode === 'auto'
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                    }`}
                  >
                    🔄 Auto
                  </button>
                  <button
                    onClick={() => handleModeChange('local')}
                    disabled={!localServerStatus.available}
                    className={`px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                      generatorMode === 'local'
                        ? 'bg-green-600 text-white'
                        : localServerStatus.available
                          ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                          : 'bg-gray-800 text-gray-500 cursor-not-allowed'
                    }`}
                  >
                    💻 Lokalny
                  </button>
                  <button
                    onClick={() => handleModeChange('pollinations')}
                    className={`px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                      generatorMode === 'pollinations'
                        ? 'bg-purple-600 text-white'
                        : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                    }`}
                  >
                    🌐 Online
                  </button>
                </div>
                {!localServerStatus.available && generatorMode !== 'pollinations' && (
                  <p className="text-yellow-400/80 text-xs mt-2">
                    💡 Dla lokalnego generowania uruchom w terminalu:<br/>
                    <code className="bg-gray-800 px-1 rounded block mt-1">python local_image_server.py</code>
                    <span className="text-gray-500 text-[10px]">Port: 5002 • Model: Stable Diffusion 2.1</span>
                  </p>
                )}
              </div>

              {/* Mode selector */}
              <div className="grid grid-cols-4 gap-2">
                {[
                  { id: 'molecule', icon: '🧬', label: 'Molekuła' },
                  { id: 'reaction', icon: '⚗️', label: 'Reakcja' },
                  { id: 'lab', icon: '🔬', label: 'Laboratorium' },
                  { id: 'custom', icon: '✨', label: 'Własny' }
                ].map((m) => (
                  <button
                    key={m.id}
                    onClick={() => setMode(m.id as typeof mode)}
                    className={`p-3 rounded-xl text-center transition-all ${
                      mode === m.id
                        ? 'bg-purple-600 text-white ring-2 ring-purple-400'
                        : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                    }`}
                  >
                    <div className="text-2xl mb-1">{m.icon}</div>
                    <div className="text-xs font-medium">{m.label}</div>
                  </button>
                ))}
              </div>

              {/* Mode-specific inputs */}
              {mode === 'molecule' && (
                <div className="space-y-3">
                  <label className="text-gray-400 text-sm">Nazwa związku chemicznego:</label>
                  <input
                    type="text"
                    value={moleculeName}
                    onChange={(e) => setMoleculeName(e.target.value)}
                    placeholder="np. Morphine, Caffeine, Aspirin..."
                    className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white focus:border-purple-500 focus:outline-none"
                  />
                  <div className="flex flex-wrap gap-2">
                    {examples.molecule.map((ex) => (
                      <button
                        key={ex}
                        onClick={() => setMoleculeName(ex)}
                        className="px-3 py-1.5 bg-gray-800 hover:bg-gray-700 text-gray-300 text-sm rounded-lg transition-colors"
                      >
                        {ex}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {mode === 'reaction' && (
                <div className="space-y-3">
                  <div>
                    <label className="text-gray-400 text-sm">Substraty (oddzielone przecinkiem):</label>
                    <input
                      type="text"
                      value={reactants}
                      onChange={(e) => setReactants(e.target.value)}
                      placeholder="np. Etanol, Kwas octowy"
                      className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-xl text-white focus:border-purple-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-gray-400 text-sm">Produkty:</label>
                    <input
                      type="text"
                      value={products}
                      onChange={(e) => setProducts(e.target.value)}
                      placeholder="np. Octan etylu, Woda"
                      className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-xl text-white focus:border-purple-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-gray-400 text-sm">Warunki (opcjonalnie):</label>
                    <input
                      type="text"
                      value={conditions}
                      onChange={(e) => setConditions(e.target.value)}
                      placeholder="np. H2SO4, 60°C"
                      className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-xl text-white focus:border-purple-500 focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-gray-400 text-xs">Przykłady:</label>
                    {examples.reaction.map((ex, idx) => (
                      <button
                        key={idx}
                        onClick={() => {
                          setReactants(ex.r);
                          setProducts(ex.p);
                          setConditions(ex.c);
                        }}
                        className="block w-full text-left px-3 py-2 bg-gray-800 hover:bg-gray-700 text-gray-300 text-xs rounded-lg transition-colors"
                      >
                        {ex.r} → {ex.p}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {mode === 'lab' && (
                <div className="space-y-3">
                  <label className="text-gray-400 text-sm">Opis sceny laboratoryjnej:</label>
                  <textarea
                    value={labDescription}
                    onChange={(e) => setLabDescription(e.target.value)}
                    placeholder="Opisz co chcesz zobaczyć w laboratorium..."
                    rows={3}
                    className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white focus:border-purple-500 focus:outline-none resize-none"
                  />
                  <div className="space-y-1">
                    {examples.lab.map((ex) => (
                      <button
                        key={ex}
                        onClick={() => setLabDescription(ex)}
                        className="block w-full text-left px-3 py-2 bg-gray-800 hover:bg-gray-700 text-gray-300 text-sm rounded-lg transition-colors"
                      >
                        {ex}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {mode === 'custom' && (
                <div className="space-y-3">
                  <label className="text-gray-400 text-sm">Własny prompt (po angielsku dla lepszych wyników):</label>
                  <textarea
                    value={customPrompt}
                    onChange={(e) => setCustomPrompt(e.target.value)}
                    placeholder="Describe what you want to see..."
                    rows={4}
                    className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white focus:border-purple-500 focus:outline-none resize-none"
                  />
                </div>
              )}

              {/* Style selector (for lab and custom) */}
              {(mode === 'lab' || mode === 'custom') && (
                <div className="space-y-2">
                  <label className="text-gray-400 text-sm">Styl obrazu:</label>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { value: 'photorealistic', label: '📷 Foto', desc: 'Realistyczne' },
                      { value: 'diagram', label: '📊 Diagram', desc: 'Schemat' },
                      { value: 'scientific', label: '🔬 Naukowy', desc: 'Podręcznik' },
                      { value: '3d-render', label: '🎨 3D', desc: 'Render' }
                    ].map((s) => (
                      <button
                        key={s.value}
                        onClick={() => setStyle(s.value as typeof style)}
                        className={`p-2 rounded-lg text-left transition-all ${
                          style === s.value
                            ? 'bg-purple-600 text-white'
                            : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                        }`}
                      >
                        <div className="font-medium text-sm">{s.label}</div>
                        <div className="text-xs opacity-75">{s.desc}</div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Generate button */}
              <button
                onClick={handleGenerate}
                disabled={isLoading}
                className={`w-full py-4 rounded-xl font-bold text-white flex items-center justify-center gap-3 transition-all ${
                  isLoading
                    ? 'bg-gray-700 cursor-wait'
                    : 'bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 shadow-lg hover:shadow-xl transform hover:scale-[1.02]'
                }`}
              >
                {isLoading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Generowanie...</span>
                  </>
                ) : (
                  <>
                    <span className="text-xl">🚀</span>
                    <span>Generuj obraz</span>
                  </>
                )}
              </button>
            </div>

            {/* Right: Preview */}
            <div className="bg-gray-800 rounded-xl p-4">
              <div className="text-gray-400 text-sm mb-3 flex items-center justify-between">
                <span>Podgląd:</span>
                {generatedImage && imageLoaded && (
                  <button
                    onClick={downloadImage}
                    className="px-3 py-1 bg-green-600 hover:bg-green-500 text-white text-xs rounded-lg flex items-center gap-1"
                  >
                    <span>📥</span> Otwórz
                  </button>
                )}
              </div>
              
              <div className="aspect-square bg-gray-900 rounded-xl overflow-hidden flex items-center justify-center">
                {!generatedImage && !isLoading && (
                  <div className="text-center text-gray-500 p-6">
                    <div className="text-5xl mb-3">🎨</div>
                    <p>Wygenerowany obraz pojawi się tutaj</p>
                  </div>
                )}
                
                {isLoading && (
                  <div className="text-center">
                    <div className="w-12 h-12 border-3 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                    <p className="text-gray-400">Generowanie obrazu AI...</p>
                    <p className="text-gray-500 text-sm mt-1">To może potrwać do 15 sekund</p>
                  </div>
                )}
                
                {generatedImage && (
                  <div className="relative w-full h-full">
                    {!imageLoaded && (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-10 h-10 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
                      </div>
                    )}
                    <img
                      src={generatedImage.url}
                      alt={generatedImage.description}
                      className={`w-full h-full object-contain transition-opacity duration-300 ${imageLoaded ? 'opacity-100' : 'opacity-0'}`}
                      onLoad={() => setImageLoaded(true)}
                      onError={() => setImageLoaded(true)}
                    />
                  </div>
                )}
              </div>
              
              {generatedImage && imageLoaded && (
                <p className="text-gray-400 text-xs mt-3 text-center">
                  {generatedImage.description}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 bg-gray-800/50 border-t border-gray-700 text-center">
          <p className="text-gray-500 text-xs">
            ⚡ Obrazy generowane przez Pollinations.ai (darmowe, bez limitu) • 
            Jakość zależy od szczegółowości opisu
          </p>
        </div>
      </div>
    </div>
  );
};

export default QuickImageGenerator;
