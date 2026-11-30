/**
 * ╔══════════════════════════════════════════════════════════════════════════════╗
 * ║                    AGENT ACTIVITY OVERLAY                                     ║
 * ║        Pokazuje co agent robi w czasie rzeczywistym!                          ║
 * ╚══════════════════════════════════════════════════════════════════════════════╝
 */

import React, { useState, useEffect } from 'react';
import { AgentAction, agentUI } from '../services/agentUIController';

interface AgentActivityOverlayProps {
  isVisible: boolean;
}

export const AgentActivityOverlay: React.FC<AgentActivityOverlayProps> = ({ isVisible }) => {
  const [currentMessage, setCurrentMessage] = useState<string>('');
  const [messageHistory, setMessageHistory] = useState<string[]>([]);
  const [isActive, setIsActive] = useState(false);
  const [currentAction, setCurrentAction] = useState<AgentAction | null>(null);

  useEffect(() => {
    // Nasłuchuj gdy agent mówi
    agentUI.onSpeak((text) => {
      setCurrentMessage(text);
      setMessageHistory(prev => [...prev.slice(-4), text]); // Ostatnie 5 wiadomości
    });

    // Nasłuchuj akcji
    agentUI.onAction((action, status) => {
      if (status === 'start') {
        setCurrentAction(action);
        setIsActive(true);
      } else {
        setCurrentAction(null);
      }
    });

    // Sprawdzaj stan
    const interval = setInterval(() => {
      setIsActive(agentUI.isActive());
    }, 100);

    return () => clearInterval(interval);
  }, []);

  if (!isVisible && !isActive) return null;

  return (
    <>
      {/* Overlay indicator w rogu */}
      <div 
        className={`fixed bottom-20 right-4 z-50 transition-all duration-300 ${
          isActive ? 'opacity-100 scale-100' : 'opacity-0 scale-95 pointer-events-none'
        }`}
      >
        <div className="bg-gradient-to-br from-cyan-900/95 to-slate-900/95 backdrop-blur-lg border border-cyan-500/50 rounded-2xl p-4 shadow-2xl shadow-cyan-500/20 max-w-sm">
          {/* Header */}
          <div className="flex items-center gap-3 mb-3">
            <div className="relative">
              <div className="w-10 h-10 bg-cyan-500/20 rounded-xl flex items-center justify-center">
                <i className="fa-solid fa-robot text-cyan-400 text-lg"></i>
              </div>
              {/* Pulsujący indicator */}
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
            </div>
            <div>
              <div className="font-bold text-white text-sm">Agent AI</div>
              <div className="text-xs text-cyan-400">Pracuję...</div>
            </div>
          </div>

          {/* Current action */}
          {currentMessage && (
            <div className="bg-slate-800/50 rounded-lg p-3 mb-2">
              <div className="text-sm text-white">{currentMessage}</div>
            </div>
          )}

          {/* Action type indicator */}
          {currentAction && (
            <div className="flex items-center gap-2 text-xs text-slate-400">
              {currentAction.type === 'fill_input' && (
                <>
                  <i className="fa-solid fa-keyboard text-yellow-400 animate-pulse"></i>
                  <span>Wpisuję dane...</span>
                </>
              )}
              {currentAction.type === 'click_button' && (
                <>
                  <i className="fa-solid fa-mouse-pointer text-blue-400 animate-bounce"></i>
                  <span>Klikam...</span>
                </>
              )}
              {currentAction.type === 'open_panel' && (
                <>
                  <i className="fa-solid fa-window-restore text-green-400 animate-pulse"></i>
                  <span>Otwieram panel...</span>
                </>
              )}
              {currentAction.type === 'select_option' && (
                <>
                  <i className="fa-solid fa-list text-purple-400 animate-pulse"></i>
                  <span>Wybieram opcję...</span>
                </>
              )}
            </div>
          )}

          {/* History */}
          {messageHistory.length > 1 && (
            <div className="mt-3 pt-3 border-t border-slate-700">
              <div className="text-xs text-slate-500 mb-2">Historia:</div>
              <div className="space-y-1 max-h-24 overflow-y-auto">
                {messageHistory.slice(0, -1).map((msg, i) => (
                  <div key={i} className="text-xs text-slate-400 truncate">
                    {msg}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Stop button */}
          <button
            onClick={() => agentUI.stop()}
            className="mt-3 w-full py-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 text-xs font-bold rounded-lg flex items-center justify-center gap-2"
          >
            <i className="fa-solid fa-stop"></i> Zatrzymaj
          </button>
        </div>
      </div>

      {/* Full screen typing cursor effect */}
      {isActive && currentAction?.type === 'fill_input' && (
        <div className="fixed inset-0 pointer-events-none z-40">
          <div 
            className="absolute w-5 h-5 bg-cyan-400 rounded-full opacity-50 animate-ping"
            style={{
              // Pozycja będzie aktualizowana gdy znajdziemy element
              left: '50%',
              top: '50%'
            }}
          />
        </div>
      )}
    </>
  );
};

/**
 * Hook do używania Agent UI w komponentach
 */
export const useAgentUI = () => {
  const [isAgentActive, setIsAgentActive] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setIsAgentActive(agentUI.isActive());
    }, 100);
    return () => clearInterval(interval);
  }, []);

  return {
    isAgentActive,
    executeSequence: agentUI.executeSequence.bind(agentUI),
    createCrystallizationSequence: agentUI.createCrystallizationSequence.bind(agentUI),
    createSearchSequence: agentUI.createSearchSequence.bind(agentUI),
    stop: agentUI.stop.bind(agentUI)
  };
};

export default AgentActivityOverlay;
