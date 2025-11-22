import React, { useState, useEffect } from 'react';
import { KeyIcon } from './Icons';

interface ApiKeyModalProps {
  onKeySelected: () => void;
}

const ApiKeyModal: React.FC<ApiKeyModalProps> = ({ onKeySelected }) => {
  const [checking, setChecking] = useState(true);
  const [hasKey, setHasKey] = useState(false);

  const checkKey = async () => {
    setChecking(true);
    try {
      const selected = await (window as any).aistudio.hasSelectedApiKey();
      setHasKey(selected);
      if (selected) {
        onKeySelected();
      }
    } catch (e) {
      console.error("Error checking API key:", e);
    } finally {
      setChecking(false);
    }
  };

  useEffect(() => {
    checkKey();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSelectKey = async () => {
    try {
      await (window as any).aistudio.openSelectKey();
      setHasKey(true);
      onKeySelected();
    } catch (e) {
      console.error("User cancelled or failed to select key", e);
      alert("Failed to select API key. Please try again.");
    }
  };

  if (hasKey || checking) {
    if(checking) return <div className="fixed inset-0 bg-slate-950 z-50 flex items-center justify-center text-slate-400 font-orbitron animate-pulse">INITIALIZING SYSTEM...</div>;
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 backdrop-blur-md p-4">
      <div className="bg-slate-900/80 border border-white/10 rounded-2xl p-8 max-w-md w-full shadow-[0_0_50px_rgba(0,0,0,0.5)] text-center relative overflow-hidden">
        {/* Decorative glow */}
        <div className="absolute -top-20 -left-20 w-40 h-40 bg-orange-500/20 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-20 -right-20 w-40 h-40 bg-indigo-500/20 rounded-full blur-3xl"></div>

        <div className="relative z-10">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-white/5 border border-white/10 text-orange-400 mb-6 shadow-inner">
            <KeyIcon />
          </div>
          <h2 className="text-2xl font-bold text-white mb-3 font-orbitron tracking-wide">ACCESS REQUIRED</h2>
          <p className="text-slate-400 mb-8 leading-relaxed text-sm">
            Initialize the <span className="text-orange-400 font-semibold">Gemini 3 Pro</span> neural engine. A paid GCP project key is required for high-fidelity rendering.
          </p>
          
          <button
            onClick={handleSelectKey}
            className="w-full py-3.5 px-6 bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-500 hover:to-red-500 text-white font-bold uppercase tracking-wider rounded-xl transition-all duration-200 transform hover:scale-[1.02] shadow-lg shadow-orange-900/50 border border-white/10"
          >
            Connect Neural Link
          </button>
          
          <div className="mt-6 text-xs text-slate-500 font-mono">
            <a 
              href="https://ai.google.dev/gemini-api/docs/billing" 
              target="_blank" 
              rel="noopener noreferrer"
              className="hover:text-orange-400 underline decoration-slate-800 hover:decoration-orange-400 transition-colors"
            >
              [ View Billing Documentation ]
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ApiKeyModal;