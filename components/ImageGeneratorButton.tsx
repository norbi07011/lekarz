import React, { useState } from 'react';
import { 
  generateImageSeries, 
  extractStepsFromAIResponse, 
  GeneratedImage 
} from '../services/imageGeneratorService';

interface ImageGeneratorButtonProps {
  aiResponse: string;
  onImagesGenerated: (images: GeneratedImage[]) => void;
}

export const ImageGeneratorButton: React.FC<ImageGeneratorButtonProps> = ({
  aiResponse,
  onImagesGenerated
}) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [showOptions, setShowOptions] = useState(false);
  const [imageCount, setImageCount] = useState(10);
  const [style, setStyle] = useState<'photorealistic' | 'diagram' | 'scientific' | '3d-render'>('photorealistic');

  // Wyodrębnij etapy z odpowiedzi AI
  const extractedSteps = extractStepsFromAIResponse(aiResponse);
  
  // Jeśli nie ma kroków, nie pokazuj przycisku
  if (extractedSteps.length < 2) {
    return null;
  }

  const handleGenerate = async () => {
    setIsGenerating(true);
    setShowOptions(false);
    
    try {
      // Wybierz etapy do wygenerowania
      const stepsToGenerate = extractedSteps.slice(0, imageCount);
      
      const images = await generateImageSeries({
        basePrompt: 'Chemical synthesis process',
        steps: stepsToGenerate,
        style: style
      });
      
      onImagesGenerated(images);
    } catch (error) {
      console.error('Błąd generowania obrazów:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const styles = [
    { value: 'photorealistic', label: '📷 Fotorealistyczny', desc: 'Realistyczne zdjęcia laboratoryjne' },
    { value: 'diagram', label: '📊 Diagram', desc: 'Schematyczne ilustracje' },
    { value: 'scientific', label: '🔬 Naukowy', desc: 'Styl podręcznikowy' },
    { value: '3d-render', label: '🎨 3D Render', desc: 'Renderowania 3D' }
  ];

  return (
    <div className="relative mt-4">
      {/* Main button */}
      <button
        onClick={() => setShowOptions(!showOptions)}
        disabled={isGenerating}
        className={`
          w-full py-3 px-6 rounded-xl font-semibold text-white
          flex items-center justify-center gap-3
          transition-all duration-300 transform hover:scale-[1.02]
          ${isGenerating 
            ? 'bg-gray-600 cursor-wait' 
            : 'bg-gradient-to-r from-purple-600 via-pink-600 to-orange-500 hover:from-purple-500 hover:via-pink-500 hover:to-orange-400 shadow-lg hover:shadow-xl'
          }
        `}
      >
        {isGenerating ? (
          <>
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            <span>Generowanie {imageCount} obrazów...</span>
          </>
        ) : (
          <>
            <span className="text-2xl">🖼️</span>
            <span>Wygeneruj serię wizualizacji ({extractedSteps.length} etapów)</span>
            <span className="text-xl">✨</span>
          </>
        )}
      </button>

      {/* Options panel */}
      {showOptions && !isGenerating && (
        <div className="absolute bottom-full left-0 right-0 mb-2 bg-gray-800 rounded-xl border border-gray-700 shadow-2xl p-4 z-50 animate-fadeIn">
          <h4 className="text-white font-semibold mb-3 flex items-center gap-2">
            <span>⚙️</span> Opcje generowania
          </h4>

          {/* Image count slider */}
          <div className="mb-4">
            <label htmlFor="imageCountSlider" className="text-gray-400 text-sm mb-2 block">
              Liczba obrazów: <span className="text-white font-bold">{imageCount}</span>
            </label>
            <input
              id="imageCountSlider"
              type="range"
              min="3"
              max={Math.min(15, extractedSteps.length)}
              value={imageCount}
              onChange={(e) => setImageCount(parseInt(e.target.value))}
              className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-purple-500"
              aria-label="Liczba obrazów"
            />
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>3</span>
              <span>{Math.min(15, extractedSteps.length)}</span>
            </div>
          </div>

          {/* Style selection */}
          <div className="mb-4">
            <label className="text-gray-400 text-sm mb-2 block">Styl wizualizacji:</label>
            <div className="grid grid-cols-2 gap-2">
              {styles.map((s) => (
                <button
                  key={s.value}
                  onClick={() => setStyle(s.value as typeof style)}
                  className={`
                    p-2 rounded-lg text-left transition-all
                    ${style === s.value 
                      ? 'bg-purple-600 text-white ring-2 ring-purple-400' 
                      : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                    }
                  `}
                >
                  <div className="font-semibold text-sm">{s.label}</div>
                  <div className="text-xs opacity-75">{s.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Preview of steps */}
          <div className="mb-4">
            <label className="text-gray-400 text-sm mb-2 block">
              Wykryte etapy ({extractedSteps.length}):
            </label>
            <div className="max-h-32 overflow-y-auto bg-gray-900 rounded-lg p-2 space-y-1">
              {extractedSteps.slice(0, imageCount).map((step, idx) => (
                <div key={idx} className="flex items-start gap-2 text-xs">
                  <span className="bg-purple-600 text-white px-1.5 py-0.5 rounded-full font-bold shrink-0">
                    {idx + 1}
                  </span>
                  <span className="text-gray-300 line-clamp-1">{step}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Generate button */}
          <button
            onClick={handleGenerate}
            className="w-full py-2.5 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 text-white rounded-lg font-semibold flex items-center justify-center gap-2 transition-all"
          >
            <span>🚀</span> Generuj {imageCount} obrazów
          </button>

          <p className="text-gray-500 text-xs mt-2 text-center">
            ⚡ Generowanie zajmie około {imageCount * 3}-{imageCount * 5} sekund
          </p>
        </div>
      )}
    </div>
  );
};

export default ImageGeneratorButton;
