import React, { useState, useRef, useEffect } from 'react';
import { CloseIcon } from './Icons';
import { GeneratedImage } from '../types';

interface ComparisonModalProps {
  sourceImage: string;
  results: GeneratedImage[];
  onClose: () => void;
}

const ComparisonModal: React.FC<ComparisonModalProps> = ({ 
  sourceImage, 
  results, 
  onClose,
}) => {
  // Unified list of comparable images
  const options = [
    { id: 'source', label: 'Original Source', shortLabel: 'Original', data: sourceImage },
    ...results.map((r, idx) => ({
      id: `level-${idx}`,
      label: `Level ${idx + 1}: ${r.level}`,
      shortLabel: `Level ${idx + 1}`,
      data: r.data
    }))
  ];

  // State for left (before) and right (after) images
  // Default Left: Source (index 0)
  // Default Right: Highest Level (last index)
  const [leftIndex, setLeftIndex] = useState(0);
  const [rightIndex, setRightIndex] = useState(options.length > 0 ? options.length - 1 : 0);
  
  const [sliderPosition, setSliderPosition] = useState(50);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isResizing, setIsResizing] = useState(false);

  const leftImage = options[leftIndex];
  const rightImage = options[rightIndex];

  const handleMouseMove = (e: React.MouseEvent | MouseEvent) => {
    if (!isResizing || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(e.clientX - rect.left, rect.width));
    const percent = Math.max(0, Math.min(100, (x / rect.width) * 100));
    setSliderPosition(percent);
  };

  const handleTouchMove = (e: React.TouchEvent | TouchEvent) => {
    if (!isResizing || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(e.touches[0].clientX - rect.left, rect.width));
    const percent = Math.max(0, Math.min(100, (x / rect.width) * 100));
    setSliderPosition(percent);
  };

  const handleMouseUp = () => setIsResizing(false);

  useEffect(() => {
    if (isResizing) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      window.addEventListener('touchmove', handleTouchMove);
      window.addEventListener('touchend', handleMouseUp);
    }
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleMouseUp);
    };
  }, [isResizing]);

  if (options.length === 0) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 backdrop-blur-sm p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-6xl overflow-hidden flex flex-col shadow-2xl h-[90vh]">
        
        {/* Header with Selectors */}
        <div className="flex flex-col sm:flex-row items-center justify-between p-4 border-b border-slate-800 bg-slate-900/50 gap-4">
          
          <div className="flex items-center gap-2 sm:gap-4 w-full sm:w-auto justify-center sm:justify-start">
            
            {/* Left Selector */}
            <div className="relative group flex-1 sm:flex-none">
                <select 
                    value={leftIndex}
                    onChange={(e) => setLeftIndex(Number(e.target.value))}
                    className="w-full sm:w-auto appearance-none bg-slate-800 text-white text-sm font-bold py-2.5 pl-4 pr-10 rounded-xl border border-slate-700 focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none cursor-pointer hover:bg-slate-750 transition-all shadow-sm text-center sm:text-left"
                >
                    {options.map((opt, idx) => (
                        <option key={idx} value={idx}>{opt.label}</option>
                    ))}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-400 group-hover:text-purple-400 transition-colors">
                    <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                </div>
            </div>

            <div className="text-slate-500 font-black text-xs uppercase tracking-widest mx-2">VS</div>
            
            {/* Right Selector */}
            <div className="relative group flex-1 sm:flex-none">
                <select 
                    value={rightIndex}
                    onChange={(e) => setRightIndex(Number(e.target.value))}
                    className="w-full sm:w-auto appearance-none bg-slate-800 text-white text-sm font-bold py-2.5 pl-4 pr-10 rounded-xl border border-slate-700 focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none cursor-pointer hover:bg-slate-750 transition-all shadow-sm text-center sm:text-left"
                >
                    {options.map((opt, idx) => (
                        <option key={idx} value={idx}>{opt.label}</option>
                    ))}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-400 group-hover:text-purple-400 transition-colors">
                    <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                </div>
            </div>
          </div>

          <button onClick={onClose} className="absolute top-4 right-4 sm:static p-2 hover:bg-slate-800 rounded-full text-slate-400 hover:text-white transition-colors">
            <CloseIcon className="w-6 h-6" />
          </button>
        </div>

        {/* Comparison Area */}
        <div className="relative flex-1 bg-black overflow-hidden select-none group" ref={containerRef}
          onMouseDown={() => setIsResizing(true)}
          onTouchStart={() => setIsResizing(true)}
        >
          {/* Background (Right Image) */}
          <div className="absolute inset-0 w-full h-full flex items-center justify-center">
             <img src={rightImage.data} className="max-w-full max-h-full object-contain" draggable={false} alt="Right side comparison" />
          </div>

          {/* Foreground (Left Image) - Clipped */}
          <div 
            className="absolute inset-0 w-full h-full overflow-hidden bg-black"
            style={{ clipPath: `inset(0 ${100 - sliderPosition}% 0 0)` }}
          >
             <div className="absolute inset-0 w-full h-full flex items-center justify-center border-r-2 border-white/50">
                 <img src={leftImage.data} className="max-w-full max-h-full object-contain" draggable={false} alt="Left side comparison" />
             </div>
          </div>

          {/* Slider Handle */}
          <div 
            className="absolute top-0 bottom-0 w-0.5 bg-white/80 cursor-ew-resize z-20 flex items-center justify-center hover:bg-white transition-colors"
            style={{ left: `${sliderPosition}%` }}
          >
            <div className="w-8 h-8 bg-white rounded-full shadow-[0_0_15px_rgba(0,0,0,0.5)] flex items-center justify-center text-slate-900 transform hover:scale-110 transition-transform">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <path d="m10 17 5-5-5-5"/>
                <path d="m14 17-5-5 5-5" className="hidden"/> 
              </svg>
            </div>
          </div>

          {/* Floating Labels */}
          <div className="absolute top-6 left-6 bg-slate-900/80 backdrop-blur-md px-4 py-1.5 rounded-full text-xs font-bold text-slate-200 pointer-events-none z-10 border border-white/10 shadow-lg">
            {leftImage.shortLabel}
          </div>
          <div className="absolute top-6 right-6 bg-purple-900/80 backdrop-blur-md px-4 py-1.5 rounded-full text-xs font-bold text-purple-100 pointer-events-none z-10 border border-purple-500/30 shadow-lg">
            {rightImage.shortLabel}
          </div>

        </div>
        
        <div className="p-3 text-center text-xs text-slate-500 bg-slate-950 border-t border-slate-800">
            Drag slider to compare • {leftImage.shortLabel} vs {rightImage.shortLabel}
        </div>
      </div>
    </div>
  );
};

export default ComparisonModal;