import React, { useState, useRef, useEffect } from 'react';
import { generateStep, fileToBase64, enhancePrompt, generateBoostSuggestions, generateMorphGif } from './services/geminiService';
import { AspectRatio, GenerationStep, GeneratedImage, StylePreset, IntensityMode } from './types';
import { ASPECT_RATIO_OPTIONS, STYLE_PRESETS, INTENSITY_MODES } from './constants';
import { UploadIcon, SparklesIcon, LoaderIcon, ArrowRightIcon, ImageIcon, MagicWandIcon, LightbulbIcon, CompareIcon, GifIcon, SlidersIcon, DownloadIcon, RefreshCcwIcon, MaximizeIcon, CloseIcon, TargetIcon, CrosshairIcon, TerminalIcon, BookIcon } from './components/Icons';
import ApiKeyModal from './components/ApiKeyModal';
import ComparisonModal from './components/ComparisonModal';
import DocsModal from './components/DocsModal';
import AIAssistant from './components/AIAssistant';
import DynamicBackground from './components/DynamicBackground';

interface ResultCardProps {
  title: string;
  subtitle: string;
  image?: string;
  loading?: boolean;
  waiting?: boolean;
  completed?: boolean;
  isFinal?: boolean;
  onDownload?: () => void;
  onUseAsSource?: () => void;
  onEnlarge?: () => void;
}

const HeaderBranding: React.FC = () => {
  const [logoError, setLogoError] = useState(false);
  const [textError, setTextError] = useState(false);

  return (
    <div className="flex items-center gap-3 select-none">
      {!logoError ? (
        <img 
          src="C4.png" 
          alt="C4 Logo" 
          className="w-10 h-10 md:w-12 md:h-12 object-contain drop-shadow-[0_0_15px_rgba(249,115,22,0.5)] hover:scale-105 transition-transform duration-300" 
          onError={() => setLogoError(true)}
        />
      ) : (
        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-orange-500 via-red-500 to-orange-600 flex items-center justify-center shadow-[0_0_20px_rgba(249,115,22,0.4)] text-white font-black text-sm border border-white/20 relative overflow-hidden group">
          <div className="absolute inset-0 bg-white/30 rotate-45 transform translate-y-full group-hover:translate-y-[-150%] transition-transform duration-700 ease-in-out"></div>
          <span className="font-orbitron">C4</span>
        </div>
      )}

      {!textError ? (
        <img 
          src="C4text.png" 
          alt="Image C4" 
          className="h-7 md:h-9 object-contain drop-shadow-lg" 
          onError={() => setTextError(true)}
        />
      ) : (
        <div className="flex flex-col justify-center -space-y-0.5">
           <div className="text-xl md:text-2xl font-black tracking-tighter text-white leading-none flex items-center font-orbitron">
             IMAGE<span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-red-500">C4</span>
           </div>
        </div>
      )}
    </div>
  );
};

// --- Neural Terminal Component ---
const GenerationTerminal: React.FC<{ status: GenerationStep }> = ({ status }) => {
    const [log, setLog] = useState<string>("INITIALIZING NEURAL NET...");
    
    const logs = [
        "CALIBRATING LATENT VECTORS...",
        "OPTIMIZING TEXTURE MAPS...",
        "SYNTHESIZING DETAILS...",
        "ENHANCING RESOLUTION...",
        "APPLYING STYLE TRANSFER...",
        "CHECKING COHERENCE...",
        "FINALIZING OUTPUT..."
    ];

    useEffect(() => {
        if (status === GenerationStep.IDLE || status === GenerationStep.COMPLETED || status === GenerationStep.ERROR) return;
        
        let index = 0;
        const interval = setInterval(() => {
            setLog(logs[index % logs.length]);
            index++;
        }, 800);

        return () => clearInterval(interval);
    }, [status]);

    return (
        <div className="flex items-center gap-3 bg-black/40 border border-orange-500/20 px-4 py-2 rounded-lg font-mono text-[10px] text-orange-400 shadow-[0_0_15px_rgba(249,115,22,0.1)] min-w-[240px]">
             <TerminalIcon className="w-3 h-3 text-orange-500" />
             <div className="flex flex-col">
                 <span className="text-[8px] text-slate-500 uppercase tracking-widest">System Log</span>
                 <span className="typing-effect uppercase">{log}</span>
             </div>
             <div className="ml-auto flex gap-1">
                 <div className="w-1 h-1 bg-orange-500 rounded-full animate-pulse"></div>
                 <div className="w-1 h-1 bg-orange-500 rounded-full animate-pulse delay-75"></div>
                 <div className="w-1 h-1 bg-orange-500 rounded-full animate-pulse delay-150"></div>
             </div>
        </div>
    );
};


const App: React.FC = () => {
  const [apiKeyReady, setApiKeyReady] = useState(false);
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [sourcePreview, setSourcePreview] = useState<string | null>(null);
  
  const [prompt, setPrompt] = useState('');
  const [negativePrompt, setNegativePrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>(AspectRatio.PORTRAIT_9_16);
  const [selectedStyle, setSelectedStyle] = useState<StylePreset>(STYLE_PRESETS[0]);
  const [intensityMode, setIntensityMode] = useState<IntensityMode>(INTENSITY_MODES[1]);
  const [focusPoint, setFocusPoint] = useState<{x: number, y: number} | null>(null);
  const [targetMode, setTargetMode] = useState(false); 

  const [isEnhancing, setIsEnhancing] = useState(false);
  const [isBrainstorming, setIsBrainstorming] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showComparison, setShowComparison] = useState(false);
  const [showDocs, setShowDocs] = useState(false); // Docs state
  const [isGeneratingGif, setIsGeneratingGif] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  
  const [status, setStatus] = useState<GenerationStep>(GenerationStep.IDLE);
  const [results, setResults] = useState<GeneratedImage[]>([]);
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSourceFile(file);
      const base64 = await fileToBase64(file);
      setSourcePreview(`data:${file.type};base64,${base64}`);
      setResults([]);
      setStatus(GenerationStep.IDLE);
      setError(null);
      setSuggestions([]);
      setFocusPoint(null);
      setTargetMode(false);
    }
  };

  const handleImageClick = (e: React.MouseEvent<HTMLDivElement>) => {
      if (!sourcePreview || status !== GenerationStep.IDLE || !targetMode) return;
      
      const rect = e.currentTarget.getBoundingClientRect();
      const x = Math.round(((e.clientX - rect.left) / rect.width) * 100);
      const y = Math.round(((e.clientY - rect.top) / rect.height) * 100);
      setFocusPoint({ x, y });
  };

  const handleContainerClick = (e: React.MouseEvent<HTMLDivElement>) => {
      if (!sourcePreview) {
          fileInputRef.current?.click();
      } else if (targetMode && !isGenerating) {
          handleImageClick(e);
      }
  };

  const handleEnhancePrompt = async () => {
    if (!prompt) return;
    setIsEnhancing(true);
    try {
      const enhanced = await enhancePrompt(prompt);
      setPrompt(enhanced);
    } catch (e) {
      console.error("Enhancement failed", e);
    } finally {
      setIsEnhancing(false);
    }
  };

  const handleBrainstorm = async () => {
    if (!sourceFile) return;
    setIsBrainstorming(true);
    try {
      const base64 = await fileToBase64(sourceFile);
      const ideas = await generateBoostSuggestions(base64, sourceFile.type);
      setSuggestions(ideas);
    } catch (e) {
      console.error("Brainstorm failed", e);
      setSuggestions(["Make it cybernetic", "Turn into a sketch", "Explode with colors"]);
    } finally {
      setIsBrainstorming(false);
    }
  };

  const startGeneration = async () => {
    if (!sourceFile || !prompt) return;
    setStatus(GenerationStep.STEP_1);
    setResults([]);
    setError(null);

    try {
      const sourceBase64 = await fileToBase64(sourceFile);
      const commonOptions = { style: selectedStyle, negativePrompt, intensityMode, mimeType: sourceFile.type, focusPoint };

      // Step 1
      const result1Base64 = await generateStep(sourceBase64, prompt, 0, aspectRatio, commonOptions);
      const result1: GeneratedImage = {
        level: intensityMode.steps[0],
        stepIndex: 0,
        data: `data:image/png;base64,${result1Base64}`,
        description: `Level 1: ${intensityMode.steps[0]}`
      };
      setResults([result1]);

      // Step 2
      setStatus(GenerationStep.STEP_2);
      const result2Base64 = await generateStep(result1Base64, prompt, 1, aspectRatio, commonOptions);
      const result2: GeneratedImage = {
        level: intensityMode.steps[1],
        stepIndex: 1,
        data: `data:image/png;base64,${result2Base64}`,
        description: `Level 2: ${intensityMode.steps[1]}`
      };
      setResults(prev => [...prev, result2]);

      // Step 3
      setStatus(GenerationStep.STEP_3);
      const result3Base64 = await generateStep(result2Base64, prompt, 2, aspectRatio, commonOptions);
      const result3: GeneratedImage = {
        level: intensityMode.steps[2],
        stepIndex: 2,
        data: `data:image/png;base64,${result3Base64}`,
        description: `Level 3: ${intensityMode.steps[2]}`
      };
      setResults(prev => [...prev, result3]);
      setStatus(GenerationStep.COMPLETED);

    } catch (err: any) {
      console.error(err);
      setError(err.message || "An error occurred during generation.");
      setStatus(GenerationStep.ERROR);
    }
  };

  const handleDownloadGif = async () => {
      if (results.length < 3 || !sourcePreview) return;
      setIsGeneratingGif(true);
      try {
          const allFrames = [sourcePreview, results[0].data, results[1].data, results[2].data];
          const blob = await generateMorphGif(allFrames);
          if (blob) {
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = `c4-boost-sequence-${Date.now()}.gif`;
              document.body.appendChild(a);
              a.click();
              document.body.removeChild(a);
              URL.revokeObjectURL(url);
          }
      } catch (e) {
          alert("Error generating GIF");
      } finally {
          setIsGeneratingGif(false);
      }
  };

  const handleDownloadImage = (base64Data: string, filename: string) => {
    const link = document.createElement('a');
    link.href = base64Data;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDownloadAll = () => {
    results.forEach((result, index) => {
        setTimeout(() => {
            handleDownloadImage(result.data, `c4-level-${index + 1}-${Date.now()}.png`);
        }, index * 500);
    });
  };

  const handleUseAsSource = async (base64Data: string) => {
    try {
        const res = await fetch(base64Data);
        const blob = await res.blob();
        const file = new File([blob], "boosted-source.png", { type: "image/png" });
        setSourceFile(file);
        setSourcePreview(base64Data);
        setResults([]);
        setStatus(GenerationStep.IDLE);
        setError(null);
        setFocusPoint(null);
        setTargetMode(false);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (e) {
        alert("Could not use this image as source.");
    }
  };

  const isGenerating = status !== GenerationStep.IDLE && status !== GenerationStep.COMPLETED && status !== GenerationStep.ERROR;

  return (
    <div className="min-h-screen pb-20 relative">
      <DynamicBackground />
      <ApiKeyModal onKeySelected={() => setApiKeyReady(true)} />
      
      {/* Modals & Overlays */}
      {previewImage && (
          <div className="fixed inset-0 z-[150] bg-black/95 backdrop-blur flex items-center justify-center p-4" onClick={() => setPreviewImage(null)}>
              <button onClick={() => setPreviewImage(null)} className="absolute top-4 right-4 p-3 bg-white/10 hover:bg-white/20 rounded-full text-white transition-colors border border-white/10">
                  <CloseIcon className="w-6 h-6" />
              </button>
              <img src={previewImage} alt="Full preview" className="max-w-full max-h-full object-contain rounded-lg shadow-[0_0_50px_rgba(0,0,0,0.8)] border border-white/5" onClick={e => e.stopPropagation()} />
          </div>
      )}

      {showComparison && sourcePreview && results.length > 0 && (
        <ComparisonModal 
            sourceImage={sourcePreview} 
            results={results}
            onClose={() => setShowComparison(false)}
        />
      )}

      {showDocs && <DocsModal onClose={() => setShowDocs(false)} />}
      <AIAssistant />

      {/* Header */}
      <header className="border-b border-white/5 bg-black/30 backdrop-blur-xl sticky top-0 z-40 shadow-lg shadow-black/50">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <HeaderBranding />
          <div className="flex items-center gap-4">
             {status === GenerationStep.COMPLETED && (
                 <button 
                    onClick={() => setShowComparison(true)}
                    className="hidden md:flex items-center gap-2 text-xs font-bold font-orbitron text-slate-400 hover:text-white transition-colors bg-white/5 border border-white/10 hover:border-white/30 px-4 py-2 rounded-lg uppercase tracking-wide"
                 >
                    <CompareIcon className="w-4 h-4" />
                    Analyze
                 </button>
             )}
             
             <button
                onClick={() => setShowDocs(true)}
                className="flex items-center gap-2 text-xs font-bold font-orbitron text-slate-400 hover:text-orange-400 transition-colors bg-white/5 border border-white/10 hover:border-orange-500/30 px-3 py-2 rounded-lg uppercase tracking-wide"
             >
                 <BookIcon className="w-4 h-4" />
                 <span className="hidden sm:inline">Help / Docs</span>
             </button>

             <div className="text-[10px] font-bold font-orbitron text-orange-500/80 border border-orange-500/20 bg-orange-500/5 px-3 py-1 rounded tracking-wider shadow-[0_0_10px_rgba(249,115,22,0.1)]">
                GEMINI 3 PRO
             </div>
          </div>
        </div>
      </header>

      <main className={`max-w-7xl mx-auto px-4 py-8 transition-all duration-700 ${apiKeyReady ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-12">
          
          {/* --- Left Column: Controls --- */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* Panel: Upload */}
            <div className="bg-slate-900/40 backdrop-blur-md border border-white/5 rounded-2xl p-1 relative overflow-hidden group">
              <div className="absolute top-0 left-0 w-10 h-10 border-t-2 border-l-2 border-white/20 rounded-tl-xl"></div>
              <div className="absolute top-0 right-0 w-10 h-10 border-t-2 border-r-2 border-white/20 rounded-tr-xl"></div>
              <div className="absolute bottom-0 left-0 w-10 h-10 border-b-2 border-l-2 border-white/20 rounded-bl-xl"></div>
              <div className="absolute bottom-0 right-0 w-10 h-10 border-b-2 border-r-2 border-white/20 rounded-br-xl"></div>
              
              <div className="p-5">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xs font-bold font-orbitron text-slate-400 uppercase tracking-widest flex items-center gap-2">
                        <span className="w-5 h-5 rounded bg-orange-500/20 text-orange-500 flex items-center justify-center text-[10px]">01</span>
                        Source Data
                    </h2>
                    {sourcePreview && !isGenerating && (
                        <button
                            onClick={() => setTargetMode(!targetMode)}
                            className={`flex items-center gap-2 text-[9px] font-bold px-3 py-1.5 rounded-lg border transition-all uppercase tracking-wider ${
                                targetMode 
                                ? 'bg-orange-500/20 border-orange-500 text-orange-400 shadow-[0_0_10px_rgba(249,115,22,0.2)]' 
                                : 'bg-white/5 border-white/10 text-slate-500 hover:text-slate-300 hover:bg-white/10'
                            }`}
                        >
                            <TargetIcon className={`w-3 h-3 ${targetMode ? 'animate-pulse' : ''}`} />
                            <span>{targetMode ? 'Targeting Active' : 'Enable Target'}</span>
                        </button>
                    )}
                </div>

                <div 
                  onClick={handleContainerClick}
                  className={`relative group rounded-xl border transition-all duration-500 h-64 flex flex-col items-center justify-center overflow-hidden
                    ${sourcePreview 
                        ? targetMode 
                            ? 'border-orange-500/50 cursor-crosshair bg-black/50 shadow-[0_0_20px_rgba(249,115,22,0.1)]' 
                            : 'border-orange-500/30 cursor-default bg-black/50 shadow-[0_0_20px_rgba(249,115,22,0.1)]' 
                        : 'border-white/10 hover:border-orange-500/40 hover:bg-white/5 border-dashed cursor-pointer'
                    }
                  `}
                >
                  {sourcePreview ? (
                    <>
                      <img src={sourcePreview} alt="Source" className="w-full h-full object-contain z-10 p-2 pointer-events-none select-none" />
                      
                      {/* Focus Point Reticle */}
                      {focusPoint && (
                          <div 
                            className="absolute w-10 h-10 -ml-5 -mt-5 text-red-500 z-30 pointer-events-none drop-shadow-[0_0_8px_rgba(220,38,38,0.8)] animate-pulse" 
                            style={{ left: `${focusPoint.x}%`, top: `${focusPoint.y}%` }}
                          >
                              <CrosshairIcon className="w-full h-full" />
                              <div className="absolute top-full left-1/2 transform -translate-x-1/2 mt-1 text-[8px] bg-red-900/80 text-red-100 px-1 rounded border border-red-500/30 whitespace-nowrap">
                                  {focusPoint.x}, {focusPoint.y}
                              </div>
                          </div>
                      )}

                      {/* Overlay - Only show if NOT generating AND NOT in Target Mode */}
                      {!isGenerating && !targetMode && (
                        <div className="absolute inset-0 bg-black/80 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-20 backdrop-blur-sm re-init-btn">
                            <div className="flex flex-col gap-3">
                                <button onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }} className="text-xs font-bold font-orbitron text-white bg-orange-600/90 px-6 py-3 rounded-lg border border-orange-400/30 shadow-lg uppercase tracking-wider transform translate-y-4 group-hover:translate-y-0 transition-transform">
                                    Re-Initialize
                                </button>
                                {focusPoint && (
                                    <button onClick={(e) => { e.stopPropagation(); setFocusPoint(null); }} className="text-[10px] font-bold text-red-400 hover:text-red-300 uppercase tracking-wider">
                                        Clear Target
                                    </button>
                                )}
                            </div>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="text-center p-6 relative z-10">
                      <div className="w-16 h-16 mx-auto bg-white/5 rounded-full flex items-center justify-center mb-4 text-slate-500 group-hover:text-orange-400 transition-colors border border-white/5 group-hover:border-orange-500/30 group-hover:shadow-[0_0_15px_rgba(249,115,22,0.3)]">
                        <UploadIcon />
                      </div>
                      <p className="text-sm text-slate-300 font-bold font-orbitron tracking-wide">UPLOAD IMAGE</p>
                      <p className="text-[10px] text-slate-500 mt-2 font-mono">PNG, JPG / MAX 5MB</p>
                    </div>
                  )}
                  <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/png, image/jpeg, image/webp" />
                </div>
              </div>
            </div>

            {/* Panel: Configuration */}
            <div className="bg-slate-900/40 backdrop-blur-md border border-white/5 rounded-2xl p-1 relative">
              <div className="p-5">
                <h2 className="text-xs font-bold font-orbitron text-slate-400 mb-4 uppercase tracking-widest flex items-center gap-2">
                  <span className="w-5 h-5 rounded bg-orange-500/20 text-orange-500 flex items-center justify-center text-[10px]">02</span>
                  Boost Parameters
                </h2>
                
                <div className="space-y-6">
                  {/* Prompt */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Concept Trigger</label>
                      <button
                        onClick={handleBrainstorm}
                        disabled={!sourceFile || isBrainstorming}
                        className={`text-[10px] font-bold px-2 py-1 rounded transition-colors flex items-center gap-1 uppercase tracking-wider border border-transparent
                          ${!sourceFile ? 'text-slate-700' : isBrainstorming ? 'text-orange-400 animate-pulse border-orange-500/20' : 'text-orange-500 hover:bg-orange-500/10 hover:border-orange-500/20'}`}
                      >
                        {isBrainstorming ? 'Analyzing...' : 'Brainstorm'} <LightbulbIcon className="w-3 h-3" />
                      </button>
                    </div>
                    
                    <div className="relative group">
                      <textarea
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        placeholder="Describe the desired evolution..."
                        className="w-full bg-black/40 border border-white/10 rounded-xl p-4 pr-10 text-sm text-white placeholder-slate-600 focus:ring-0 focus:border-orange-500/50 outline-none transition-all resize-none h-24 shadow-inner focus:shadow-[0_0_15px_rgba(249,115,22,0.1)] font-inter"
                      />
                      <button
                        onClick={handleEnhancePrompt}
                        disabled={!prompt || isEnhancing}
                        className={`absolute bottom-3 right-3 p-2 rounded-lg transition-all border border-transparent ${!prompt ? 'text-slate-800' : 'text-indigo-400 hover:bg-indigo-500/10 hover:border-indigo-500/30 hover:shadow-[0_0_10px_rgba(99,102,241,0.3)]'}`}
                        title="AI Enhance"
                      >
                        {isEnhancing ? <LoaderIcon className="w-4 h-4 animate-spin" /> : <MagicWandIcon className="w-4 h-4" />}
                      </button>
                    </div>
                    
                     {suggestions.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {suggestions.map((idea, idx) => (
                          <button key={idx} onClick={() => setPrompt(idea)} className="text-[9px] bg-white/5 hover:bg-white/10 text-slate-400 hover:text-orange-300 py-1.5 px-2.5 rounded border border-white/5 hover:border-orange-500/30 transition-colors uppercase tracking-wide">
                            {idea}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Controls Grid */}
                  <div className="grid grid-cols-2 gap-4">
                      <div>
                          <label className="block text-[10px] font-bold text-slate-400 mb-2 uppercase tracking-wider">Visual Style</label>
                          <div className="relative">
                            <select 
                                value={selectedStyle.id}
                                onChange={(e) => setSelectedStyle(STYLE_PRESETS.find(s => s.id === e.target.value) || STYLE_PRESETS[0])}
                                className="w-full appearance-none bg-black/40 border border-white/10 rounded-lg p-2.5 text-xs text-white font-medium focus:border-orange-500/50 outline-none hover:bg-white/5 transition-colors cursor-pointer"
                            >
                                {STYLE_PRESETS.map(s => <option key={s.id} value={s.id} className="bg-slate-900">{s.label}</option>)}
                            </select>
                          </div>
                      </div>

                      <div>
                          <label className="block text-[10px] font-bold text-slate-400 mb-2 uppercase tracking-wider">Canvas Ratio</label>
                          <div className="relative">
                            <select
                                value={aspectRatio}
                                onChange={(e) => setAspectRatio(e.target.value as AspectRatio)}
                                className="w-full appearance-none bg-black/40 border border-white/10 rounded-lg p-2.5 text-xs text-white font-medium focus:border-orange-500/50 outline-none hover:bg-white/5 transition-colors cursor-pointer"
                            >
                                {ASPECT_RATIO_OPTIONS.map(opt => <option key={opt.value} value={opt.value} className="bg-slate-900">{opt.label}</option>)}
                            </select>
                          </div>
                      </div>
                  </div>

                  {/* Intensity */}
                  <div>
                      <label className="block text-[10px] font-bold text-slate-400 mb-2 flex items-center gap-2 uppercase tracking-wider">
                          <SlidersIcon className="w-3 h-3" /> Amplification Curve
                      </label>
                      <div className="grid grid-cols-3 gap-2 bg-black/40 p-1.5 rounded-xl border border-white/5">
                          {INTENSITY_MODES.map(mode => (
                              <button
                                  key={mode.id}
                                  onClick={() => setIntensityMode(mode)}
                                  className={`py-2 text-[10px] font-bold rounded-lg transition-all uppercase tracking-wide ${intensityMode.id === mode.id ? 'bg-white/10 text-orange-400 shadow-sm border border-orange-500/20' : 'text-slate-600 hover:text-slate-300 hover:bg-white/5'}`}
                              >
                                  {mode.label.split(' ')[0]}
                              </button>
                          ))}
                      </div>
                      <div className="flex justify-between mt-2 text-[9px] text-slate-600 font-mono px-1">
                          {intensityMode.steps.map((step, i) => <span key={i} className="text-orange-500/60">{step}</span>)}
                      </div>
                  </div>

                  {/* Negative */}
                  <div>
                      <label className="block text-[10px] font-bold text-slate-400 mb-2 uppercase tracking-wider">Exclusion Filter</label>
                      <input 
                          type="text" 
                          value={negativePrompt}
                          onChange={(e) => setNegativePrompt(e.target.value)}
                          placeholder="blur, distortion, text..."
                          className="w-full bg-black/40 border border-white/10 rounded-lg p-2.5 text-xs text-white placeholder-slate-700 focus:border-red-500/50 outline-none transition-colors"
                      />
                  </div>

                  <button
                    onClick={startGeneration}
                    disabled={!sourceFile || !prompt || isGenerating}
                    className={`w-full py-4 rounded-xl font-bold font-orbitron text-sm uppercase tracking-wider flex items-center justify-center gap-3 transition-all duration-300 mt-4 relative overflow-hidden group
                      ${!sourceFile || !prompt 
                        ? 'bg-white/5 text-slate-600 cursor-not-allowed border border-white/5' 
                        : isGenerating 
                          ? 'bg-white/5 text-orange-400 cursor-wait border border-orange-500/20'
                          : 'bg-gradient-to-r from-orange-600 to-red-600 text-white shadow-[0_0_30px_rgba(249,115,22,0.4)] border border-orange-400/30 hover:scale-[1.02]'
                      }
                    `}
                  >
                    {/* Button Glow Animation */}
                    {!isGenerating && sourceFile && prompt && (
                        <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-[100%] group-hover:translate-x-[100%] transition-transform duration-700 ease-in-out"></div>
                    )}
                    
                    {isGenerating ? (
                      <>
                        <LoaderIcon className="animate-spin w-5 h-5" />
                        <span>Processing...</span>
                      </>
                    ) : (
                      <>
                        <SparklesIcon className="w-5 h-5" />
                        <span>Ignite Boost</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* --- Right Column: Results --- */}
          <div className="lg:col-span-8 space-y-6">
            <div className="flex items-center justify-between mb-2 min-h-[40px]">
              <h2 className="text-xs font-bold font-orbitron text-slate-400 uppercase tracking-widest flex items-center gap-2">
                 <span className="w-5 h-5 rounded bg-orange-500/20 text-orange-500 flex items-center justify-center text-[10px]">03</span>
                 Evolution Sequence
              </h2>
              
              <div className="flex items-center gap-3">
                {status === GenerationStep.COMPLETED && results.length === 3 && (
                    <>
                        <button 
                            onClick={handleDownloadAll}
                            className="flex items-center gap-2 text-xs font-bold bg-white/5 hover:bg-white/10 text-slate-300 px-4 py-2 rounded-lg transition-all border border-white/10 hover:border-white/30 uppercase tracking-wide"
                        >
                            <DownloadIcon className="w-4 h-4" />
                            <span className="hidden sm:inline">Download All</span>
                        </button>
                        <button 
                            onClick={handleDownloadGif}
                            disabled={isGeneratingGif}
                            className="flex items-center gap-2 text-xs font-bold bg-orange-500/10 hover:bg-orange-500/20 text-orange-400 px-4 py-2 rounded-lg transition-all border border-orange-500/20 hover:border-orange-500/50 uppercase tracking-wide"
                        >
                            {isGeneratingGif ? <LoaderIcon className="w-4 h-4 animate-spin"/> : <GifIcon className="w-4 h-4" />}
                            {isGeneratingGif ? "Rendering..." : "Export Morph GIF"}
                        </button>
                    </>
                )}
                
                {isGenerating && <GenerationTerminal status={status} />}
              </div>
            </div>

            {error && (
              <div className="p-4 bg-red-950/40 backdrop-blur border border-red-500/30 rounded-xl text-red-300 text-sm flex items-center gap-3 shadow-[0_0_20px_rgba(220,38,38,0.2)]">
                <span className="font-bold font-orbitron">SYSTEM ERROR:</span> {error}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 h-[600px] md:h-[550px]">
              {[0, 1, 2].map((index) => {
                  const result = results.find(r => r.stepIndex === index);
                  const isCompleted = !!result;
                  const isNext = !isCompleted && (index === 0 ? status === GenerationStep.STEP_1 : index === 1 ? status === GenerationStep.STEP_2 : status === GenerationStep.STEP_3);
                  const isWaiting = !isCompleted && !isNext;
                  
                  return (
                    <ResultCard 
                        key={index}
                        title={`Phase ${index + 1}`}
                        subtitle={intensityMode.steps[index]}
                        image={result?.data}
                        loading={isNext}
                        waiting={isWaiting}
                        completed={isCompleted}
                        isFinal={index === 2}
                        onDownload={() => result && handleDownloadImage(result.data, `c4-phase-${index+1}.png`)}
                        onUseAsSource={() => result && handleUseAsSource(result.data)}
                        onEnlarge={() => result && setPreviewImage(result.data)}
                    />
                  );
              })}
            </div>
          </div>

        </div>
      </main>
    </div>
  );
};

const ResultCard: React.FC<ResultCardProps> = ({ 
  title, 
  subtitle, 
  image, 
  loading, 
  waiting, 
  completed, 
  isFinal,
  onDownload,
  onUseAsSource,
  onEnlarge
}) => {
  return (
    <div className={`relative flex flex-col h-full rounded-2xl overflow-hidden border transition-all duration-700 group
      ${isFinal && completed 
        ? 'border-orange-500/50 shadow-[0_0_40px_rgba(249,115,22,0.15)] bg-slate-900/60' 
        : image 
            ? 'border-white/20 bg-slate-900/60 hover:border-orange-500/30' 
            : 'border-white/5 bg-white/5'
      }
      backdrop-blur-md
    `}>
      
      {/* Card Header */}
      <div className="absolute top-0 left-0 right-0 p-4 z-20 bg-gradient-to-b from-black/80 to-transparent pointer-events-none">
        <div className="flex justify-between items-start">
            <div>
                <h3 className={`text-[10px] font-bold font-orbitron uppercase tracking-widest ${isFinal ? 'text-orange-400' : 'text-slate-300'}`}>{title}</h3>
                <p className="text-[9px] font-mono text-slate-500 mt-0.5 uppercase tracking-wide">{subtitle}</p>
            </div>
            {completed && (
                <div className="w-1.5 h-1.5 bg-green-500 rounded-full shadow-[0_0_10px_rgba(34,197,94,0.8)]"></div>
            )}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 relative w-full h-full flex items-center justify-center overflow-hidden">
        {/* Scanner Line Animation */}
        {loading && (
            <div className="absolute inset-0 z-10 bg-gradient-to-b from-transparent via-orange-500/10 to-transparent h-full w-full animate-[scan_2s_linear_infinite]"></div>
        )}
        
        {image ? (
          <>
            <img 
              src={image} 
              alt={title} 
              className="w-full h-full object-cover md:object-contain transition-transform duration-700 group-hover:scale-110" 
            />
            
            {/* Dark Overlay on Hover */}
            <div className="absolute inset-0 bg-black/80 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col items-center justify-center gap-4 backdrop-blur-[2px] z-30">
                <div className="transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300 flex flex-col gap-3 w-full px-8">
                     <button 
                        onClick={(e) => { e.stopPropagation(); onEnlarge?.(); }}
                        className="w-full py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg uppercase text-[10px] font-bold tracking-wider border border-white/10 flex items-center justify-center gap-2 transition-colors"
                    >
                        <MaximizeIcon className="w-3 h-3" /> Enlarge
                    </button>
                    <button 
                        onClick={(e) => { e.stopPropagation(); onUseAsSource?.(); }}
                        className="w-full py-2 bg-orange-600 hover:bg-orange-500 text-white rounded-lg uppercase text-[10px] font-bold tracking-wider shadow-lg shadow-orange-900/50 flex items-center justify-center gap-2 transition-colors"
                    >
                        <RefreshCcwIcon className="w-3 h-3" /> Boost Next
                    </button>
                    <button 
                        onClick={(e) => { e.stopPropagation(); onDownload?.(); }}
                        className="w-full py-2 bg-transparent hover:bg-white/5 text-slate-300 hover:text-white rounded-lg uppercase text-[10px] font-bold tracking-wider border border-white/10 flex items-center justify-center gap-2 transition-colors"
                    >
                        <DownloadIcon className="w-3 h-3" /> Save
                    </button>
                </div>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center text-slate-600 gap-3 p-6 text-center w-full h-full relative">
             {/* Placeholder Grid */}
             <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>

            {loading ? (
              <div className="flex flex-col items-center text-orange-500">
                <div className="relative w-12 h-12 flex items-center justify-center mb-3">
                    <div className="absolute inset-0 border-t-2 border-orange-500 rounded-full animate-spin"></div>
                    <div className="absolute inset-2 border-b-2 border-orange-500/50 rounded-full animate-spin-reverse"></div>
                    <LoaderIcon className="w-5 h-5" />
                </div>
                <span className="text-[10px] font-bold font-orbitron uppercase tracking-[0.2em] animate-pulse">Synthesizing</span>
              </div>
            ) : waiting ? (
              <div className="flex flex-col items-center opacity-30">
                 <div className="w-12 h-12 border-2 border-slate-700 border-dashed rounded-full mb-3 flex items-center justify-center">
                     <div className="w-2 h-2 bg-slate-700 rounded-full"></div>
                 </div>
                 <span className="text-[9px] uppercase tracking-[0.2em] font-mono">Awaiting Data</span>
              </div>
            ) : (
              <ImageIcon className="opacity-10 w-12 h-12" />
            )}
          </div>
        )}
      </div>

      {/* Connector Line */}
      {!isFinal && (
        <div className="hidden md:flex absolute top-1/2 -right-7 z-0 text-white/10 transform -translate-y-1/2">
          <ArrowRightIcon />
        </div>
      )}
    </div>
  );
};

export default App;