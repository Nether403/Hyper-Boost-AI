import React, { useState } from 'react';
import { CloseIcon, BookIcon, HelpCircleIcon, ExternalLinkIcon } from './Icons';

interface DocsModalProps {
  onClose: () => void;
}

const DocsModal: React.FC<DocsModalProps> = ({ onClose }) => {
  const [activeTab, setActiveTab] = useState<'guide' | 'faq'>('guide');

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-md p-4">
      <div className="bg-slate-900/90 border border-white/10 rounded-2xl w-full max-w-4xl h-[80vh] flex flex-col shadow-[0_0_50px_rgba(0,0,0,0.8)] overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-white/5 bg-black/20">
            <div className="flex items-center gap-3">
                <BookIcon className="w-6 h-6 text-orange-500" />
                <h2 className="text-xl font-bold font-orbitron text-white tracking-widest">SYSTEM MANUAL</h2>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full text-slate-400 hover:text-white transition-colors">
                <CloseIcon className="w-6 h-6" />
            </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-white/5 bg-black/10">
            <button 
                onClick={() => setActiveTab('guide')}
                className={`flex-1 py-4 text-xs font-bold font-orbitron uppercase tracking-widest transition-colors border-b-2 ${activeTab === 'guide' ? 'border-orange-500 text-orange-400 bg-white/5' : 'border-transparent text-slate-500 hover:text-slate-300'}`}
            >
                User Guide
            </button>
            <button 
                onClick={() => setActiveTab('faq')}
                className={`flex-1 py-4 text-xs font-bold font-orbitron uppercase tracking-widest transition-colors border-b-2 ${activeTab === 'faq' ? 'border-indigo-500 text-indigo-400 bg-white/5' : 'border-transparent text-slate-500 hover:text-slate-300'}`}
            >
                F.A.Q.
            </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
            {activeTab === 'guide' ? (
                <div className="space-y-8 max-w-3xl mx-auto">
                    <section>
                        <h3 className="text-lg font-bold text-white mb-4 font-orbitron flex items-center gap-2">
                            <span className="w-6 h-6 rounded bg-orange-500 text-black flex items-center justify-center text-xs">01</span>
                            Initialization
                        </h3>
                        <p className="text-slate-400 leading-relaxed mb-4">
                            Begin by uploading a source image. Image C4 accepts standard formats (PNG, JPG). Once uploaded, you can use the <strong className="text-orange-400">Targeting Mode</strong> to click specific areas of the image you want the AI to prioritize during enhancement.
                        </p>
                        <div className="p-4 bg-white/5 rounded-lg border border-white/5 text-sm text-slate-300">
                            <strong className="text-white block mb-1">Pro Tip:</strong>
                            Use high-quality source images for best results. The AI builds upon the existing pixels, so clearer inputs yield sharper outputs.
                        </div>
                    </section>

                    <section>
                        <h3 className="text-lg font-bold text-white mb-4 font-orbitron flex items-center gap-2">
                            <span className="w-6 h-6 rounded bg-orange-500 text-black flex items-center justify-center text-xs">02</span>
                            Configuration
                        </h3>
                        <p className="text-slate-400 leading-relaxed mb-4">
                            Define your vision in the <strong className="text-white">Concept Trigger</strong> box. Use the "Brainstorm" feature if you need creative ideas.
                        </p>
                        <ul className="list-disc list-inside space-y-2 text-slate-400 ml-2">
                            <li><strong className="text-indigo-400">Visual Style:</strong> Applies a global aesthetic filter (e.g., Cyberpunk, Ghibli).</li>
                            <li><strong className="text-indigo-400">Amplification Curve:</strong> Controls how aggressive the changes are. "Subtle" is good for touch-ups; "Absurd" completely reimagines the image.</li>
                            <li><strong className="text-indigo-400">Exclusion Filter:</strong> Use this (Negative Prompt) to prevent unwanted elements like text or blur.</li>
                        </ul>
                    </section>

                    <section>
                        <h3 className="text-lg font-bold text-white mb-4 font-orbitron flex items-center gap-2">
                            <span className="w-6 h-6 rounded bg-orange-500 text-black flex items-center justify-center text-xs">03</span>
                            Evolution & Export
                        </h3>
                        <p className="text-slate-400 leading-relaxed">
                            Click "Ignite Boost" to generate the 3-phase sequence. Once complete, you can:
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                            <div className="p-3 bg-black/40 rounded border border-white/10">
                                <strong className="text-white block text-xs uppercase mb-1">Analyze</strong>
                                <p className="text-xs text-slate-500">Use the slider tool to compare any generated level against the original.</p>
                            </div>
                            <div className="p-3 bg-black/40 rounded border border-white/10">
                                <strong className="text-white block text-xs uppercase mb-1">Morph GIF</strong>
                                <p className="text-xs text-slate-500">Export a seamless animation showing the transformation from start to finish.</p>
                            </div>
                        </div>
                    </section>
                </div>
            ) : (
                <div className="space-y-6 max-w-3xl mx-auto">
                    <div className="p-5 bg-white/5 rounded-xl border border-white/5">
                        <h4 className="font-bold text-white mb-2 flex items-center gap-2">
                            <HelpCircleIcon className="w-4 h-4 text-indigo-400" />
                            Why do I need an API Key?
                        </h4>
                        <p className="text-slate-400 text-sm leading-relaxed">
                            Image C4 runs on Google's enterprise-grade <strong>Gemini 3 Pro</strong> model. This requires a paid GCP project key for authentication and billing. Your key is stored locally in your browser session and never sent to our servers.
                        </p>
                    </div>

                    <div className="p-5 bg-white/5 rounded-xl border border-white/5">
                        <h4 className="font-bold text-white mb-2 flex items-center gap-2">
                            <HelpCircleIcon className="w-4 h-4 text-indigo-400" />
                            What does "Resource Exhausted" mean?
                        </h4>
                        <p className="text-slate-400 text-sm leading-relaxed">
                            This means the API rate limit has been reached. We have built-in auto-retry mechanisms, but if the network is busy, you might need to wait a minute before trying again.
                        </p>
                    </div>

                    <div className="p-5 bg-white/5 rounded-xl border border-white/5">
                        <h4 className="font-bold text-white mb-2 flex items-center gap-2">
                            <HelpCircleIcon className="w-4 h-4 text-indigo-400" />
                            Can I use the images commercially?
                        </h4>
                        <p className="text-slate-400 text-sm leading-relaxed">
                            Images generated by Gemini are generally yours to use, but you should review Google's Generative AI Terms of Service for specific commercial usage rights.
                        </p>
                        <a href="https://policies.google.com/terms/generative-ai" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs text-orange-400 hover:text-orange-300 mt-2">
                            Read Terms <ExternalLinkIcon className="w-3 h-3" />
                        </a>
                    </div>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default DocsModal;