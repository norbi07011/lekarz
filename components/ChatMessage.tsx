
import React, { useState } from 'react';
import { Message } from '../types';
import { ImageGeneratorButton } from './ImageGeneratorButton';
import { ImageGallery } from './ImageGallery';
import { GeneratedImage } from '../services/imageGeneratorService';
import { OllamaAIService, VerificationResult, INSTALLED_MODELS } from '../services/ollamaAIService';

interface ChatMessageProps {
  message: Message;
  previousUserMessage?: string;  // Pytanie użytkownika na które odpowiada ta wiadomość
  aiService?: OllamaAIService | null;  // Serwis do weryfikacji
}

export const ChatMessage: React.FC<ChatMessageProps> = ({ message, previousUserMessage, aiService }) => {
  const isAssistant = message.role === 'assistant';
  const [generatedImages, setGeneratedImages] = useState<GeneratedImage[]>([]);
  const [showGallery, setShowGallery] = useState(false);
  
  // Stan weryfikacji
  const [isVerifying, setIsVerifying] = useState(false);
  const [verification, setVerification] = useState<VerificationResult | null>(null);
  const [verificationProgress, setVerificationProgress] = useState('');
  const [selectedVerifyModel, setSelectedVerifyModel] = useState('deepseek-r1:70b');
  const [showModelDropdown, setShowModelDropdown] = useState(false);

  const cleanContent = (text: string) => {
    return text
      .replace(/\[RAPORT:.*?\]/g, '')
      .replace(/\[SEKCJA:.*?\]/g, '')
      .replace(/\[ANALIZA\]/g, '🧪 **Logowanie danych naukowych:** \n\n')
      .replace(/\[\/ANALIZA\]/g, '')
      .trim();
  };

  /**
   * Zaznacza błędy na czerwono w tekście
   */
  const highlightErrors = (text: string, errors: VerificationResult['errors']) => {
    if (!errors || errors.length === 0) return text;
    
    let highlighted = text;
    for (const error of errors) {
      if (error.text && error.text.length > 5) {
        const escapedText = error.text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const regex = new RegExp(escapedText, 'gi');
        highlighted = highlighted.replace(regex, 
          `<span class="verification-error" title="❌ ${error.correction}">${error.text}</span>`
        );
      }
    }
    return highlighted;
  };

  /**
   * Zaznacza ostrzeżenia na żółto
   */
  const highlightWarnings = (text: string, warnings: VerificationResult['warnings']) => {
    if (!warnings || warnings.length === 0) return text;
    
    let highlighted = text;
    for (const warning of warnings) {
      if (warning.text && warning.text.length > 5) {
        const escapedText = warning.text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const regex = new RegExp(escapedText, 'gi');
        highlighted = highlighted.replace(regex,
          `<span class="verification-warning" title="⚠️ ${warning.note}">${warning.text}</span>`
        );
      }
    }
    return highlighted;
  };

  const renderContent = (content: string) => {
    let textToRender = isAssistant ? cleanContent(content) : content;
    if (!textToRender) return null;

    // Jeśli jest weryfikacja, zaznacz błędy i ostrzeżenia
    if (verification && isAssistant) {
      textToRender = highlightErrors(textToRender, verification.errors);
      textToRender = highlightWarnings(textToRender, verification.warnings);
    }

    return textToRender.split('\n').map((line, idx) => {
      if (line.includes('══════════════')) return <hr key={idx} className="my-4 border-slate-100" />;
      if (line.trim() === '') return <br key={idx} />;
      
      // Jeśli jest weryfikacja, użyj dangerouslySetInnerHTML dla kolorowych oznaczeń
      if (verification && isAssistant) {
        return (
          <p 
            key={idx} 
            className="mb-3 leading-relaxed serif-text text-lg text-slate-800"
            dangerouslySetInnerHTML={{ __html: line }}
          />
        );
      }
      
      return (
        <p key={idx} className={`mb-3 leading-relaxed ${isAssistant ? 'serif-text text-lg text-slate-800' : 'text-slate-600 font-mono text-sm'}`}>
          {line}
        </p>
      );
    });
  };

  const handleImagesGenerated = (images: GeneratedImage[]) => {
    setGeneratedImages(images);
    setShowGallery(true);
  };

  /**
   * Uruchom weryfikację odpowiedzi przez DeepSeek R1
   */
  const handleVerify = async () => {
    if (!aiService || !previousUserMessage) {
      console.warn('Brak AI service lub pytania do weryfikacji');
      return;
    }
    
    setIsVerifying(true);
    setShowModelDropdown(false);
    setVerificationProgress(`Ładowanie ${selectedVerifyModel}...`);
    
    try {
      const result = await aiService.verifyResponse(
        previousUserMessage,
        message.content,
        (progress) => {
          const lines = progress.split('\n').length;
          setVerificationProgress(`Analizuję... (${lines} linii)`);
        },
        selectedVerifyModel
      );
      
      setVerification(result);
      console.log('✅ Weryfikacja zakończona:', result);
    } catch (error) {
      console.error('❌ Błąd weryfikacji:', error);
      setVerification({
        overallScore: 0,
        errors: [],
        warnings: [],
        verified: [],
        summary: 'Nie udało się zweryfikować. Sprawdź czy Ollama działa.'
      });
    } finally {
      setIsVerifying(false);
      setVerificationProgress('');
    }
  };

  // Kolor dla oceny
  const getScoreColor = (score: number) => {
    if (score >= 8) return 'text-green-600 bg-green-50';
    if (score >= 5) return 'text-yellow-600 bg-yellow-50';
    return 'text-red-600 bg-red-50';
  };

  const content = renderContent(message.content);
  if (!content && isAssistant) return null;

  // Sprawdź czy odpowiedź zawiera kroki/etapy (dla przycisku generowania)
  const hasSteps = isAssistant && (
    /(?:krok|etap|step)\s*\d+/i.test(message.content) ||
    /^\s*\d+[.)]\s+/m.test(message.content) ||
    /[-•*]\s+.{10,}/m.test(message.content)
  );

  return (
    <div className={`flex gap-6 ${isAssistant ? '' : 'flex-row-reverse'} max-w-5xl mx-auto`}>
      {/* Style dla oznaczeń weryfikacji */}
      <style>{`
        .verification-error {
          background-color: #fee2e2;
          color: #dc2626;
          padding: 2px 4px;
          border-radius: 4px;
          border-bottom: 2px solid #dc2626;
          cursor: help;
        }
        .verification-warning {
          background-color: #fef3c7;
          color: #d97706;
          padding: 2px 4px;
          border-radius: 4px;
          border-bottom: 2px dashed #d97706;
          cursor: help;
        }
      `}</style>
      
      <div className={`w-10 h-10 rounded-xl flex-shrink-0 flex items-center justify-center text-lg shadow-sm ${
        isAssistant ? 'bg-blue-600 text-white' : 'bg-slate-200 text-slate-500'
      }`}>
        <i className={`fa-solid ${isAssistant ? 'fa-user-doctor' : 'fa-id-badge'}`}></i>
      </div>
      
      <div className={`flex-1 ${isAssistant ? '' : 'flex flex-col items-end'}`}>
        <div className={`rounded-2xl p-6 ${
          isAssistant 
            ? 'bg-white border border-slate-100 shadow-sm' 
            : 'bg-slate-800 text-slate-100 shadow-lg'
        }`}>
          {content}
          
          {/* Panel akcji dla asystenta */}
          {isAssistant && (
            <div className="mt-4 pt-4 border-t border-slate-100 flex flex-wrap gap-2">
              {/* Przycisk weryfikacji z wyborem modelu */}
              {aiService && previousUserMessage && !verification && (
                <div className="relative">
                  <div className="flex items-center gap-1">
                    <button
                      onClick={handleVerify}
                      disabled={isVerifying}
                      className={`text-xs px-3 py-1.5 rounded-l-lg flex items-center gap-2 transition-all ${
                        isVerifying 
                          ? 'bg-slate-100 text-slate-400 cursor-wait'
                          : 'bg-purple-50 text-purple-700 hover:bg-purple-100'
                      }`}
                      title={`Sprawdź poprawność odpowiedzi przez ${selectedVerifyModel}`}
                    >
                      <i className={`fa-solid ${isVerifying ? 'fa-spinner fa-spin' : 'fa-magnifying-glass-chart'}`}></i>
                      {isVerifying ? verificationProgress || 'Weryfikuję...' : '🔍 Sprawdź fakty'}
                    </button>
                    <button
                      onClick={() => setShowModelDropdown(!showModelDropdown)}
                      disabled={isVerifying}
                      className={`text-xs px-2 py-1.5 rounded-r-lg border-l transition-all ${
                        isVerifying
                          ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                          : 'bg-purple-50 text-purple-700 hover:bg-purple-100 border-purple-200'
                      }`}
                      title="Wybierz model weryfikacji"
                    >
                      <i className="fa-solid fa-caret-down"></i>
                    </button>
                  </div>
                  
                  {/* Dropdown wyboru modelu */}
                  {showModelDropdown && !isVerifying && (
                    <div className="absolute top-full left-0 mt-1 bg-white border border-slate-200 rounded-lg shadow-xl z-50 min-w-[280px]">
                      <div className="p-2 border-b border-slate-100">
                        <span className="text-xs font-bold text-slate-500">WYBIERZ MODEL WERYFIKACJI:</span>
                      </div>
                      {INSTALLED_MODELS.filter(m => !m.supportsVision).map((model) => (
                        <button
                          key={model.name}
                          onClick={() => {
                            setSelectedVerifyModel(model.name);
                            setShowModelDropdown(false);
                          }}
                          className={`w-full text-left px-3 py-2 text-xs hover:bg-slate-50 flex items-center justify-between gap-2 ${
                            selectedVerifyModel === model.name ? 'bg-purple-50 text-purple-700' : 'text-slate-700'
                          }`}
                        >
                          <div>
                            <div className="font-medium">{model.displayName}</div>
                            <div className="text-slate-500 text-[10px]">{model.description}</div>
                          </div>
                          {selectedVerifyModel === model.name && (
                            <i className="fa-solid fa-check text-purple-600"></i>
                          )}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
              
              {/* Przycisk generowania obrazów */}
              {hasSteps && (
                <ImageGeneratorButton 
                  aiResponse={message.content}
                  onImagesGenerated={handleImagesGenerated}
                />
              )}
            </div>
          )}
          
          {/* Panel wyników weryfikacji */}
          {verification && (
            <div className="mt-4 p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-sm font-bold text-slate-700 flex items-center gap-2">
                  <i className="fa-solid fa-clipboard-check text-purple-600"></i>
                  Weryfikacja przez {INSTALLED_MODELS.find(m => m.name === selectedVerifyModel)?.displayName || selectedVerifyModel}
                </h4>
                <div className={`px-3 py-1 rounded-full text-sm font-bold ${getScoreColor(verification.overallScore)}`}>
                  {verification.overallScore}/10
                </div>
              </div>
              
              {/* Błędy */}
              {verification.errors && verification.errors.length > 0 && (
                <div className="mb-3">
                  <h5 className="text-xs font-bold text-red-600 mb-2 flex items-center gap-1">
                    <i className="fa-solid fa-circle-xmark"></i>
                    Błędy ({verification.errors.length})
                  </h5>
                  <div className="space-y-2">
                    {verification.errors.map((error, idx) => (
                      <div key={idx} className="p-2 bg-red-50 border border-red-200 rounded-lg text-xs">
                        <div className="text-red-700 font-medium mb-1">
                          <span className={`px-1 rounded ${
                            error.severity === 'krytyczny' ? 'bg-red-600 text-white' :
                            error.severity === 'poważny' ? 'bg-red-400 text-white' :
                            'bg-red-200 text-red-800'
                          }`}>{error.severity}</span>
                        </div>
                        <div className="text-red-600 line-through">{error.text}</div>
                        <div className="text-green-700 mt-1">✓ {error.correction}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              
              {/* Ostrzeżenia */}
              {verification.warnings && verification.warnings.length > 0 && (
                <div className="mb-3">
                  <h5 className="text-xs font-bold text-yellow-600 mb-2 flex items-center gap-1">
                    <i className="fa-solid fa-triangle-exclamation"></i>
                    Wątpliwości ({verification.warnings.length})
                  </h5>
                  <div className="space-y-2">
                    {verification.warnings.map((warning, idx) => (
                      <div key={idx} className="p-2 bg-yellow-50 border border-yellow-200 rounded-lg text-xs">
                        <div className="text-yellow-700">{warning.text}</div>
                        <div className="text-slate-600 mt-1 italic">ℹ️ {warning.note}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              
              {/* Zweryfikowane fakty */}
              {verification.verified && verification.verified.length > 0 && (
                <div className="mb-3">
                  <h5 className="text-xs font-bold text-green-600 mb-2 flex items-center gap-1">
                    <i className="fa-solid fa-circle-check"></i>
                    Poprawne fakty
                  </h5>
                  <div className="flex flex-wrap gap-1">
                    {verification.verified.map((fact, idx) => (
                      <span key={idx} className="px-2 py-1 bg-green-50 text-green-700 rounded text-xs">
                        ✓ {fact}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              
              {/* Podsumowanie */}
              <div className="text-xs text-slate-600 italic border-t border-slate-200 pt-2 mt-2">
                {verification.summary}
              </div>
              
              {/* Przycisk zamknięcia */}
              <button
                onClick={() => setVerification(null)}
                className="mt-2 text-xs text-slate-400 hover:text-slate-600"
              >
                <i className="fa-solid fa-xmark"></i> Zamknij weryfikację
              </button>
            </div>
          )}
        </div>
        
        {/* Galeria wygenerowanych obrazów */}
        {showGallery && generatedImages.length > 0 && (
          <div className="mt-4 w-full">
            <ImageGallery 
              images={generatedImages}
              onClose={() => setShowGallery(false)}
            />
          </div>
        )}
        
        <div className="mt-2 px-3 text-[9px] text-slate-400 font-mono uppercase tracking-widest">
          {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
        </div>
      </div>
    </div>
  );
};
