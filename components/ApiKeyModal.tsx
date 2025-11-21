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
      // Assume success if the dialog closes without error, 
      // but re-check to be safe or just proceed.
      // The instructions say "assume the key selection was successful".
      setHasKey(true);
      onKeySelected();
    } catch (e) {
      console.error("User cancelled or failed to select key", e);
      alert("Failed to select API key. Please try again.");
    }
  };

  if (hasKey || checking) {
    // If we have a key or are checking, don't show the modal overlay yet (or return null if checking)
    if(checking) return <div className="fixed inset-0 bg-slate-950 z-50 flex items-center justify-center text-slate-400">Initializing...</div>;
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 backdrop-blur-sm p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 max-w-md w-full shadow-2xl shadow-purple-900/20 text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-purple-500/10 text-purple-400 mb-6">
          <KeyIcon />
        </div>
        <h2 className="text-2xl font-bold text-white mb-3">API Key Required</h2>
        <p className="text-slate-400 mb-8 leading-relaxed">
          To use the <strong>Gemini 3 Pro Image</strong> model for hyper-boosting, you must select a paid GCP project API key.
        </p>
        
        <button
          onClick={handleSelectKey}
          className="w-full py-3.5 px-6 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white font-semibold rounded-xl transition-all duration-200 transform hover:scale-[1.02] shadow-lg shadow-purple-500/25 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 focus:ring-offset-slate-900"
        >
          Connect with Google AI
        </button>
        
        <div className="mt-6 text-xs text-slate-500">
          <a 
            href="https://ai.google.dev/gemini-api/docs/billing" 
            target="_blank" 
            rel="noopener noreferrer"
            className="hover:text-slate-300 underline decoration-slate-700 hover:decoration-slate-300 transition-colors"
          >
            Learn more about billing and API keys
          </a>
        </div>
      </div>
    </div>
  );
};

export default ApiKeyModal;