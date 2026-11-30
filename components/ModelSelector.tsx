import React, { useState, useEffect } from 'react';
import { OllamaAIService, INSTALLED_MODELS, OllamaModel, checkOllamaStatus } from '../services/ollamaAIService';

interface ModelSelectorProps {
  aiService: OllamaAIService | null;
  onModelChange: (model: string) => void;
}

export const ModelSelector: React.FC<ModelSelectorProps> = ({
  aiService,
  onModelChange
}) => {
  const [isRunning, setIsRunning] = useState(false);
  const [installedModels, setInstalledModels] = useState<string[]>([]);
  const [currentModel, setCurrentModel] = useState<string>('qwen2.5:14b');
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    checkStatus();
  }, [aiService]);

  const checkStatus = async () => {
    setIsLoading(true);
    try {
      const status = await checkOllamaStatus();
      setIsRunning(status.running);
      setInstalledModels(status.models);
      if (aiService) {
        setCurrentModel(aiService.getCurrentModel());
      }
    } catch (error) {
      console.error('Status check failed:', error);
    }
    setIsLoading(false);
  };

  const handleModelChange = (modelName: string) => {
    if (!aiService) return;
    aiService.setModel(modelName);
    setCurrentModel(modelName);
    onModelChange(modelName);
    setIsOpen(false);
  };

  const getModelInfo = (modelName: string): OllamaModel | undefined => {
    return INSTALLED_MODELS.find(m => m.name === modelName);
  };

  const currentModelInfo = getModelInfo(currentModel);

  if (isLoading) {
    return (
      <div className="flex items-center gap-2 px-3 py-2 bg-slate-800 rounded-lg text-xs text-slate-400">
        <i className="fa-solid fa-spinner fa-spin"></i>
        <span>Łączenie z Ollama...</span>
      </div>
    );
  }

  if (!isRunning) {
    return (
      <div className="flex items-center gap-2 px-3 py-2 bg-red-900/50 border border-red-700 rounded-lg text-xs text-red-300">
        <i className="fa-solid fa-exclamation-triangle"></i>
        <span>Ollama nie działa!</span>
        <button 
          onClick={checkStatus}
          className="ml-2 px-2 py-1 bg-red-800 hover:bg-red-700 rounded text-[10px]"
        >
          Sprawdź
        </button>
      </div>
    );
  }

  return (
    <div className="relative">
      {/* Main Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-white text-xs transition-all border border-slate-700"
      >
        <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></div>
        <span className="font-medium">
          {currentModelInfo?.displayName || currentModel}
        </span>
        <i className={`fa-solid fa-chevron-${isOpen ? 'up' : 'down'} text-[8px] text-slate-400`}></i>
      </button>

      {/* Dropdown */}
      {isOpen && (
        <>
          {/* Overlay */}
          <div 
            className="fixed inset-0 z-40" 
            onClick={() => setIsOpen(false)}
          />
          
          {/* Menu */}
          <div className="absolute top-full right-0 mt-2 w-80 bg-slate-900 rounded-xl shadow-2xl border border-slate-700 overflow-hidden z-50">
            {/* Header */}
            <div className="p-3 border-b border-slate-700 bg-slate-800">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                  <i className="fa-solid fa-robot mr-2 text-blue-400"></i>
                  Wybierz Model AI
                </h3>
                <span className="text-[9px] text-green-400 bg-green-400/10 px-2 py-1 rounded">
                  ● Ollama aktywna
                </span>
              </div>
              <p className="text-[10px] text-slate-400 mt-1">
                {installedModels.length} modeli zainstalowanych lokalnie
              </p>
            </div>

            {/* Models List */}
            <div className="max-h-80 overflow-y-auto">
              {INSTALLED_MODELS.map((model) => {
                const isInstalled = installedModels.some(m => 
                  m.startsWith(model.name.split(':')[0])
                );
                const isActive = currentModel === model.name;

                return (
                  <button
                    key={model.name}
                    onClick={() => isInstalled && handleModelChange(model.name)}
                    disabled={!isInstalled}
                    className={`w-full p-3 text-left border-b border-slate-800 transition-all ${
                      isActive 
                        ? 'bg-blue-900/40 border-l-2 border-l-blue-500' 
                        : isInstalled 
                          ? 'hover:bg-slate-800/50' 
                          : 'opacity-40 cursor-not-allowed'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-white text-sm font-medium">
                            {model.displayName}
                          </span>
                          {isActive && (
                            <span className="px-1.5 py-0.5 bg-blue-500 text-white text-[8px] rounded uppercase font-bold">
                              Aktywny
                            </span>
                          )}
                        </div>
                        <p className="text-slate-400 text-[10px] mt-1">
                          {model.description}
                        </p>
                        <div className="flex items-center gap-3 mt-2">
                          <span className="text-slate-500 text-[9px]">
                            <i className="fa-solid fa-hard-drive mr-1"></i>
                            {model.size}
                          </span>
                          <span className="text-blue-400 text-[9px]">
                            <i className="fa-solid fa-star mr-1"></i>
                            {model.bestFor}
                          </span>
                          {model.supportsVision && (
                            <span className="text-green-400 text-[9px]">
                              <i className="fa-solid fa-eye mr-1"></i>
                              Obrazy
                            </span>
                          )}
                        </div>
                      </div>
                      {isActive && (
                        <i className="fa-solid fa-check text-blue-400"></i>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Footer */}
            <div className="p-3 bg-slate-800 border-t border-slate-700">
              <div className="flex items-center justify-between text-[9px] text-slate-500">
                <span>
                  <i className="fa-solid fa-lightbulb mr-1 text-yellow-500"></i>
                  AI odpowiada, RDKit oblicza dokładne dane
                </span>
                <button 
                  onClick={checkStatus} 
                  className="hover:text-white transition-colors"
                  title="Odśwież"
                >
                  <i className="fa-solid fa-refresh"></i>
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
