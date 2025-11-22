import React, { useState, useRef } from 'react';
import { generateStep, fileToBase64, enhancePrompt, generateBoostSuggestions, generateMorphGif } from './services/geminiService';
import { AspectRatio, GenerationStep, GeneratedImage, StylePreset, IntensityMode } from './types';
import { ASPECT_RATIO_OPTIONS, STYLE_PRESETS, INTENSITY_MODES } from './constants';
import { UploadIcon, SparklesIcon, LoaderIcon, ArrowRightIcon, ImageIcon, MagicWandIcon, LightbulbIcon, CompareIcon, GifIcon, SlidersIcon, DownloadIcon, RefreshCcwIcon, MaximizeIcon, CloseIcon } from './components/Icons';
import ApiKeyModal from './components/ApiKeyModal';
import ComparisonModal from './components/ComparisonModal';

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

// Component to handle branding images with robust fallback
const HeaderBranding: React.FC = () => {
  const [logoError, setLogoError] = useState(false);
  const [textError, setTextError] = useState(false);

  return (
    <div className="flex items-center gap-3 select-none">
      {!logoError ? (
        <img 
          src="C4.png" 
          alt="C4 Logo" 
          className="w-12 h-12 object-contain drop-shadow-lg hover:scale-105 transition-transform duration-300" 
          onError={() => setLogoError(true)}
        />
      ) : (
        // Fallback Logo: Orange/Red Gradient Box with C4
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 via-red-500 to-orange-600 flex items-center justify-center shadow-lg shadow-orange-500/20 text-white font-black text-sm border border-white/10 relative overflow-hidden group">
          <div className="absolute inset-0 bg-white/20 rotate-45 transform translate-y-full group-hover:translate-y-[-150%] transition-transform duration-700 ease-in-out"></div>
          C4
        </div>
      )}

      {!textError ? (
        <img 
          src="C4text.png" 
          alt="Image C4" 
          className="h-9 object-contain" 
          onError={() => setTextError(true)}
        />
      ) : (
        // Fallback Text: Styled Image C4 text
        <div className="flex flex-col justify-center -space-y-0.5">
           <div className="text-2xl font-black tracking-tighter text-white leading-none flex items-center">
             Image<span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-red-500">C4</span>
           </div>
           <div className="text-[10px] font-bold text-slate-500 tracking-[0.15em] uppercase ml-0.5">
             Blow Up Your Concept
           </div>
        </div>
      )}
    </div>
  );
};

const App: React.FC = () => {
  const [apiKeyReady, setApiKeyReady] = useState(false);
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [sourcePreview, setSourcePreview] = useState<string | null>(null);
  
  // Configuration State
  const [prompt, setPrompt] = useState('');
  const [negativePrompt, setNegativePrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>(AspectRatio.PORTRAIT_9_16);
  const [selectedStyle, setSelectedStyle] = useState<StylePreset>(STYLE_PRESETS[0]);
  const [intensityMode, setIntensityMode] = useState<IntensityMode>(INTENSITY_MODES[1]); // Default to Standard

  // Feature States
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [isBrainstorming, setIsBrainstorming] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showComparison, setShowComparison] = useState(false);
  const [isGeneratingGif, setIsGeneratingGif] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null); // For lightbox
  
  // State for the generation pipeline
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
    
    // Reset flow
    setStatus(GenerationStep.STEP_1);
    setResults([]);
    setError(null);

    try {
      const sourceBase64 = await fileToBase64(sourceFile);
      const commonOptions = {
          style: selectedStyle,
          negativePrompt,
          intensityMode,
          mimeType: sourceFile.type
      };

      // --- Step 1 ---
      const result1Base64 = await generateStep(sourceBase64, prompt, 0, aspectRatio, commonOptions);
      
      const result1: GeneratedImage = {
        level: intensityMode.steps[0],
        stepIndex: 0,
        data: `data:image/png;base64,${result1Base64}`,
        description: `Level 1: ${intensityMode.steps[0]}`
      };
      setResults([result1]);

      // --- Step 2 ---
      setStatus(GenerationStep.STEP_2);
      const result2Base64 = await generateStep(result1Base64, prompt, 1, aspectRatio, commonOptions);
      
      const result2: GeneratedImage = {
        level: intensityMode.steps[1],
        stepIndex: 1,
        data: `data:image/png;base64,${result2Base64}`,
        description: `Level 2: ${intensityMode.steps[1]}`
      };
      setResults(prev => [...prev, result2]);

      // --- Step 3 ---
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
              a.download = `hyper-boost-sequence-${Date.now()}.gif`;
              document.body.appendChild(a);
              a.click();
              document.body.removeChild(a);
              URL.revokeObjectURL(url);
          } else {
              alert("Could not generate GIF. Please try again.");
          }
      } catch (e) {
          console.error(e);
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
            handleDownloadImage(result.data, `hyper-boost-level-${index + 1}-${Date.now()}.png`);
        }, index * 500); // Stagger downloads
    });
  };

  const handleUseAsSource = async (base64Data: string) => {
    try {
        const res = await fetch(base64Data);
        const blob = await res.blob();
        const file = new File([blob], "boosted-source.png", { type: "image/png" });
        
        setSourceFile(file);
        setSourcePreview(base64Data);
        
        // Reset results for new run
        setResults([]);
        setStatus(GenerationStep.IDLE);
        setError(null);
        
        // Scroll to top smoothly
        window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (e) {
        console.error("Failed to reuse image", e);
        alert("Could not use this image as source.");
    }
  };

  const isGenerating = status !== GenerationStep.IDLE && status !== GenerationStep.COMPLETED && status !== GenerationStep.ERROR;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50 selection:bg-purple-500/30 pb-20">
      <ApiKeyModal onKeySelected={() => setApiKeyReady(true)} />
      
      {/* Lightbox Modal */}
      {previewImage && (
          <div className="fixed inset-0 z-[60] bg-slate-950/95 backdrop-blur flex items-center justify-center p-4" onClick={() => setPreviewImage(null)}>
              <button onClick={() => setPreviewImage(null)} className="absolute top-4 right-4 p-2 bg-slate-800 rounded-full text-white hover:bg-slate-700 transition-colors">
                  <CloseIcon className="w-6 h-6" />
              </button>
              <img src={previewImage} alt="Full preview" className="max-w-full max-h-full object-contain rounded-lg shadow-2xl" onClick={e => e.stopPropagation()} />
          </div>
      )}

      {showComparison && sourcePreview && results.length > 0 && (
        <ComparisonModal 
            sourceImage={sourcePreview} 
            results={results}
            onClose={() => setShowComparison(false)}
        />
      )}

      <header className="border-b border-slate-800 bg-slate-950/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <HeaderBranding />
          <div className="flex items-center gap-4">
             {status === GenerationStep.COMPLETED && (
                 <button 
                    onClick={() => setShowComparison(true)}
                    className="hidden md:flex items-center gap-2 text-xs font-medium text-slate-400 hover:text-white transition-colors bg-slate-800/50 px-3 py-1.5 rounded-full hover:bg-slate-800"
                 >
                    <CompareIcon className="w-4 h-4" />
                    Compare
                 </button>
             )}
             <div className="text-xs font-mono text-slate-600 border border-slate-800 px-2 py-1 rounded">
                GEMINI 3 PRO
             </div>
          </div>
        </div>
      </header>

      <main className={`max-w-7xl mx-auto px-4 py-8 transition-opacity duration-500 ${apiKeyReady ? 'opacity-100' : 'opacity-0'}`}>
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-12">
          
          {/* --- Left Column: Controls --- */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* Image Upload */}
            <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 transition-colors">
              <h2 className="text-xs font-bold text-slate-500 mb-4 uppercase tracking-wider flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-slate-800 text-slate-400 flex items-center justify-center text-[10px]">1</span>
                Source Image
              </h2>
              <div 
                onClick={() => fileInputRef.current?.click()}
                className={`relative group cursor-pointer rounded-xl border-2 border-dashed transition-all duration-300 h-64 flex flex-col items-center justify-center overflow-hidden
                  ${sourcePreview ? 'border-purple-500/30 bg-slate-900' : 'border-slate-700 hover:border-slate-500 hover:bg-slate-800/50'}
                `}
              >
                {sourcePreview ? (
                  <>
                    <img src={sourcePreview} alt="Source" className="w-full h-full object-contain z-10" />
                    <div className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-20">
                      <span className="text-xs font-bold text-white bg-slate-900/90 px-4 py-2 rounded-full border border-slate-700">Replace Image</span>
                    </div>
                  </>
                ) : (
                  <div className="text-center p-6">
                    <div className="w-12 h-12 mx-auto bg-slate-800 rounded-full flex items-center justify-center mb-3 text-slate-400 group-hover:text-purple-400 transition-colors">
                      <UploadIcon />
                    </div>
                    <p className="text-sm text-slate-300 font-medium">Click to upload</p>
                    <p className="text-xs text-slate-500 mt-1">PNG, JPG up to 5MB</p>
                  </div>
                )}
                <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/png, image/jpeg, image/webp" />
              </div>
            </div>

            {/* Configuration Panel */}
            <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6">
              <h2 className="text-xs font-bold text-slate-500 mb-4 uppercase tracking-wider flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-slate-800 text-slate-400 flex items-center justify-center text-[10px]">2</span>
                Boost Settings
              </h2>
              
              <div className="space-y-5">
                {/* Prompt Input */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-medium text-slate-300">Boost Concept</label>
                    <button
                      onClick={handleBrainstorm}
                      disabled={!sourceFile || isBrainstorming}
                      className={`text-[10px] font-medium px-2 py-1 rounded transition-colors flex items-center gap-1
                        ${!sourceFile ? 'text-slate-600' : isBrainstorming ? 'text-yellow-400 animate-pulse' : 'text-yellow-500 hover:bg-yellow-500/10'}`}
                    >
                      {isBrainstorming ? 'Thinking...' : 'Brainstorm'} <LightbulbIcon className="w-3 h-3" />
                    </button>
                  </div>
                  
                  <div className="relative">
                    <textarea
                      value={prompt}
                      onChange={(e) => setPrompt(e.target.value)}
                      placeholder="e.g., 'Cyberpunk warrior', 'Melting gold', 'Lego structure'"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 pr-10 text-sm text-white placeholder-slate-600 focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all resize-none h-20"
                    />
                    <button
                      onClick={handleEnhancePrompt}
                      disabled={!prompt || isEnhancing}
                      className={`absolute bottom-2 right-2 p-1.5 rounded-lg transition-all ${!prompt ? 'text-slate-700' : 'text-purple-400 hover:bg-purple-500/20'}`}
                      title="Enhance with Magic Wand"
                    >
                      {isEnhancing ? <LoaderIcon className="w-4 h-4 animate-spin" /> : <MagicWandIcon className="w-4 h-4" />}
                    </button>
                  </div>
                  
                   {/* Suggestions */}
                   {suggestions.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-2">
                      {suggestions.map((idea, idx) => (
                        <button key={idx} onClick={() => setPrompt(idea)} className="text-[10px] bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white py-1 px-2 rounded-md border border-slate-700 transition-colors">
                          {idea}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Advanced Settings Grid */}
                <div className="grid grid-cols-2 gap-4">
                    {/* Style */}
                    <div>
                        <label className="block text-xs font-medium text-slate-400 mb-1.5">Style Preset</label>
                        <select 
                            value={selectedStyle.id}
                            onChange={(e) => setSelectedStyle(STYLE_PRESETS.find(s => s.id === e.target.value) || STYLE_PRESETS[0])}
                            className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-white focus:ring-1 focus:ring-purple-500 outline-none"
                        >
                            {STYLE_PRESETS.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
                        </select>
                    </div>

                    {/* Aspect Ratio */}
                    <div>
                        <label className="block text-xs font-medium text-slate-400 mb-1.5">Aspect Ratio</label>
                        <select
                            value={aspectRatio}
                            onChange={(e) => setAspectRatio(e.target.value as AspectRatio)}
                            className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-white focus:ring-1 focus:ring-purple-500 outline-none"
                        >
                            {ASPECT_RATIO_OPTIONS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                        </select>
                    </div>
                </div>

                {/* Intensity Mode */}
                <div>
                    <label className="block text-xs font-medium text-slate-400 mb-2 flex items-center gap-2">
                        <SlidersIcon className="w-3 h-3" /> Intensity Curve
                    </label>
                    <div className="grid grid-cols-3 gap-2 bg-slate-950 p-1 rounded-lg border border-slate-800">
                        {INTENSITY_MODES.map(mode => (
                            <button
                                key={mode.id}
                                onClick={() => setIntensityMode(mode)}
                                className={`py-2 text-[10px] font-bold rounded transition-all ${intensityMode.id === mode.id ? 'bg-slate-800 text-white shadow-sm' : 'text-slate-500 hover:text-slate-300'}`}
                            >
                                {mode.label.split(' ')[0]}
                            </button>
                        ))}
                    </div>
                    <div className="flex justify-between mt-2 text-[10px] text-slate-600 font-mono px-1">
                        {intensityMode.steps.map((step, i) => <span key={i}>{step}</span>)}
                    </div>
                </div>

                {/* Negative Prompt */}
                <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1.5">Negative Prompt (Avoid)</label>
                    <input 
                        type="text" 
                        value={negativePrompt}
                        onChange={(e) => setNegativePrompt(e.target.value)}
                        placeholder="blur, distortion, text, watermark"
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-white placeholder-slate-700 focus:ring-1 focus:ring-red-900/50 outline-none"
                    />
                </div>

                <button
                  onClick={startGeneration}
                  disabled={!sourceFile || !prompt || isGenerating}
                  className={`w-full py-4 rounded-xl font-bold text-sm uppercase tracking-wide flex items-center justify-center gap-2 transition-all duration-300 mt-4
                    ${!sourceFile || !prompt 
                      ? 'bg-slate-800 text-slate-500 cursor-not-allowed' 
                      : isGenerating 
                        ? 'bg-slate-800 text-purple-400 cursor-wait border border-purple-500/20'
                        : 'bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white shadow-lg shadow-purple-900/25 hover:scale-[1.02]'
                    }
                  `}
                >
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

          {/* --- Right Column: Results --- */}
          <div className="lg:col-span-8 space-y-6">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-2">
                 <span className="w-5 h-5 rounded-full bg-slate-800 text-slate-400 flex items-center justify-center text-[10px]">3</span>
                 Evolution Sequence
              </h2>
              
              <div className="flex items-center gap-3">
                {status === GenerationStep.COMPLETED && results.length === 3 && (
                    <>
                        <button 
                            onClick={handleDownloadAll}
                            className="flex items-center gap-2 text-xs font-bold bg-slate-900 hover:bg-slate-800 text-slate-300 px-3 py-2 rounded-lg transition-all border border-slate-800 hover:border-slate-700"
                            title="Download all generated images"
                        >
                            <DownloadIcon className="w-4 h-4" />
                            <span className="hidden sm:inline">All</span>
                        </button>
                        <button 
                            onClick={handleDownloadGif}
                            disabled={isGeneratingGif}
                            className="flex items-center gap-2 text-xs font-bold bg-slate-800 hover:bg-slate-700 text-purple-400 px-4 py-2 rounded-lg transition-all border border-slate-700 hover:border-purple-500/50"
                        >
                            {isGeneratingGif ? <LoaderIcon className="w-4 h-4 animate-spin"/> : <GifIcon className="w-4 h-4" />}
                            {isGeneratingGif ? "Creating..." : "Export GIF"}
                        </button>
                    </>
                )}
                
                {status !== GenerationStep.IDLE && status !== GenerationStep.COMPLETED && (
                    <div className="flex items-center gap-2 bg-slate-900 px-3 py-1 rounded-full border border-slate-800">
                        <span className={`w-1.5 h-1.5 rounded-full ${status === GenerationStep.ERROR ? 'bg-red-500' : 'bg-purple-500 animate-pulse'}`}></span>
                        <span className="text-[10px] font-mono text-slate-400 uppercase">
                            PROCESSING
                        </span>
                    </div>
                )}
              </div>
            </div>

            {error && (
              <div className="p-4 bg-red-950/30 border border-red-900/50 rounded-xl text-red-300 text-sm flex items-center gap-3">
                <span className="font-bold">Error:</span> {error}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 h-[600px] md:h-[500px]">
              {/* Render Slots dynamically based on intensity mode labels */}
              {[0, 1, 2].map((index) => {
                  const result = results.find(r => r.stepIndex === index);
                  const isCompleted = !!result;
                  const isNext = !isCompleted && (index === 0 ? status === GenerationStep.STEP_1 : index === 1 ? status === GenerationStep.STEP_2 : status === GenerationStep.STEP_3);
                  const isWaiting = !isCompleted && !isNext;
                  
                  return (
                    <ResultCard 
                        key={index}
                        title={`Level ${index + 1}`}
                        subtitle={intensityMode.steps[index]}
                        image={result?.data}
                        loading={isNext}
                        waiting={isWaiting}
                        completed={isCompleted}
                        isFinal={index === 2}
                        onDownload={() => result && handleDownloadImage(result.data, `hyper-boost-level-${index+1}.png`)}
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
    <div className={`relative flex flex-col h-full rounded-2xl overflow-hidden border transition-all duration-500
      ${isFinal && completed ? 'border-purple-500/50 shadow-2xl shadow-purple-900/20' : 'border-slate-800 bg-slate-900/30'}
    `}>
      {/* Header Overlay */}
      <div className="absolute top-0 left-0 right-0 p-4 z-20 bg-gradient-to-b from-slate-950/90 to-transparent pointer-events-none">
        <h3 className={`text-xs font-bold uppercase tracking-wider ${isFinal ? 'text-purple-400' : 'text-slate-200'}`}>{title}</h3>
        <p className="text-xs font-mono text-slate-500 mt-0.5">{subtitle}</p>
      </div>

      {/* Content Area */}
      <div className="flex-1 relative w-full h-full bg-slate-950 flex items-center justify-center group">
        {image ? (
          <>
            <img 
              src={image} 
              alt={title} 
              className="w-full h-full object-contain transition-transform duration-700 group-hover:scale-105" 
            />
            {/* Hover Overlay with Actions */}
            <div className="absolute inset-0 bg-slate-950/60 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex flex-col items-center justify-center gap-4 backdrop-blur-[2px]">
                {/* Top Right Enlarge */}
                <button 
                    onClick={(e) => { e.stopPropagation(); onEnlarge?.(); }}
                    className="absolute top-3 right-3 p-2 bg-black/50 hover:bg-purple-600 text-white rounded-lg transition-colors"
                    title="Enlarge"
                >
                    <MaximizeIcon className="w-4 h-4" />
                </button>

                {/* Center Action: Boost Again */}
                <button 
                    onClick={(e) => { e.stopPropagation(); onUseAsSource?.(); }}
                    className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-purple-600 text-white rounded-full font-bold text-xs uppercase tracking-wide transition-all transform hover:scale-105 backdrop-blur-sm border border-white/10"
                >
                    <RefreshCcwIcon className="w-4 h-4" />
                    Boost Again
                </button>

                {/* Bottom Action: Download */}
                <button 
                    onClick={(e) => { e.stopPropagation(); onDownload?.(); }}
                    className="flex items-center gap-2 px-4 py-2 bg-black/50 hover:bg-slate-700 text-slate-200 rounded-full text-xs font-medium transition-colors"
                >
                    <DownloadIcon className="w-4 h-4" />
                    Download
                </button>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center text-slate-600 gap-3 p-6 text-center">
            {loading ? (
              <div className="flex flex-col items-center animate-pulse text-purple-400">
                <LoaderIcon className="animate-spin w-8 h-8 mb-2" />
                <span className="text-[10px] font-bold uppercase tracking-widest">Generating...</span>
              </div>
            ) : waiting ? (
              <div className="flex flex-col items-center opacity-30">
                 <div className="w-2 h-2 bg-slate-600 rounded-full mb-2"></div>
                 <span className="text-[10px] uppercase tracking-widest">Waiting</span>
              </div>
            ) : (
              <ImageIcon className="opacity-20" />
            )}
          </div>
        )}
      </div>

      {/* Connection Arrow */}
      {!isFinal && (
        <div className="hidden md:flex absolute top-1/2 -right-5 z-30 text-slate-800 transform -translate-y-1/2">
          <ArrowRightIcon />
        </div>
      )}
    </div>
  );
};

export default App;