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
  const options = [
    { id: 'source', label: 'Original Source', shortLabel: 'SOURCE', data: sourceImage },
    ...results.map((r, idx) => ({
      id: `level-${idx}`,
      label: `Level ${idx + 1}: ${r.level}`,
      shortLabel: `LVL ${idx + 1}`,
      data: r.data
    }))
  ];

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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4">
      <div className="bg-slate-900/80 border border-white/10 rounded-2xl w-full max-w-6xl overflow-hidden flex flex-col shadow-[0_0_50px_rgba(0,0,0,0.8)] h-[90vh] relative">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-center justify-between p-4 border-b border-white/10 bg-black/40 backdrop-blur-sm gap-4 z-20">
          <div className="flex items-center gap-2 sm:gap-6 w-full sm:w-auto justify-center sm:justify-start">
            
            {/* Left Selector */}
            <div className="relative group flex-1 sm:flex-none min-w-[180px]">
                <div className="absolute -top-2 left-2 px-1 bg-slate-900 text-[9px] font-bold text-slate-500 uppercase tracking-widest z-10">Side A</div>
                <select 
                    value={leftIndex}
                    onChange={(e) => setLeftIndex(Number(e.target.value))}
                    className="w-full appearance-none bg-white/5 text-white text-xs font-bold py-3 pl-4 pr-10 rounded-lg border border-white/10 focus:ring-1 focus:ring-orange-500 focus:border-orange-500 outline-none cursor-pointer hover:bg-white/10 transition-all font-orbitron"
                >
                    {options.map((opt, idx) => (
                        <option key={idx} value={idx} className="bg-slate-900">{opt.label}</option>
                    ))}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-400 group-hover:text-orange-400 transition-colors">
                    <svg className="fill-current h-3 w-3" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                </div>
            </div>

            <div className="text-white/20 font-black text-xs uppercase tracking-widest mx-2 font-orbitron">VS</div>
            
            {/* Right Selector */}
            <div className="relative group flex-1 sm:flex-none min-w-[180px]">
                <div className="absolute -top-2 left-2 px-1 bg-slate-900 text-[9px] font-bold text-slate-500 uppercase tracking-widest z-10">Side B</div>
                <select 
                    value={rightIndex}
                    onChange={(e) => setRightIndex(Number(e.target.value))}
                    className="w-full appearance-none bg-white/5 text-white text-xs font-bold py-3 pl-4 pr-10 rounded-lg border border-white/10 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 outline-none cursor-pointer hover:bg-white/10 transition-all font-orbitron"
                >
                    {options.map((opt, idx) => (
                        <option key={idx} value={idx} className="bg-slate-900">{opt.label}</option>
                    ))}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-400 group-hover:text-indigo-400 transition-colors">
                    <svg className="fill-current h-3 w-3" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                </div>
            </div>
          </div>

          <button onClick={onClose} className="absolute top-4 right-4 sm:static p-2 hover:bg-white/10 rounded-full text-slate-400 hover:text-white transition-colors">
            <CloseIcon className="w-6 h-6" />
          </button>
        </div>

        {/* Comparison Area */}
        <div className="relative flex-1 bg-[#050505] overflow-hidden select-none group" ref={containerRef}
          onMouseDown={() => setIsResizing(true)}
          onTouchStart={() => setIsResizing(true)}
        >
          {/* Grid Pattern */}
          <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'linear-gradient(rgba(255, 255, 255, 0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 255, 255, 0.05) 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>

          {/* Background (Right Image) */}
          <div className="absolute inset-0 w-full h-full flex items-center justify-center">
             <img src={rightImage.data} className="max-w-full max-h-full object-contain" draggable={false} alt="Right side comparison" />
          </div>

          {/* Foreground (Left Image) - Clipped */}
          <div 
            className="absolute inset-0 w-full h-full overflow-hidden bg-[#050505]"
            style={{ clipPath: `inset(0 ${100 - sliderPosition}% 0 0)` }}
          >
             <div className="absolute inset-0 w-full h-full flex items-center justify-center border-r border-orange-500/50">
                 <img src={leftImage.data} className="max-w-full max-h-full object-contain" draggable={false} alt="Left side comparison" />
             </div>
          </div>

          {/* Slider Handle */}
          <div 
            className="absolute top-0 bottom-0 w-0.5 bg-orange-500/50 cursor-ew-resize z-20 flex items-center justify-center hover:bg-orange-400 transition-colors shadow-[0_0_15px_rgba(249,115,22,0.3)]"
            style={{ left: `${sliderPosition}%` }}
          >
            <div className="w-8 h-8 bg-slate-900 border border-orange-500 rounded-lg shadow-[0_0_20px_rgba(249,115,22,0.4)] flex items-center justify-center text-orange-500 transform hover:scale-110 transition-transform rotate-45">
              <div className="-rotate-45 flex items-center justify-center">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m10 17 5-5-5-5"/>
                    <path d="m14 17-5-5 5-5" className="hidden"/> 
                  </svg>
              </div>
            </div>
          </div>

          {/* Floating Labels */}
          <div className="absolute top-6 left-6 bg-black/60 backdrop-blur-md px-3 py-1 rounded border border-orange-500/30 text-[10px] font-bold text-orange-100 pointer-events-none z-10 shadow-lg font-orbitron tracking-widest uppercase">
            {leftImage.shortLabel}
          </div>
          <div className="absolute top-6 right-6 bg-black/60 backdrop-blur-md px-3 py-1 rounded border border-indigo-500/30 text-[10px] font-bold text-indigo-100 pointer-events-none z-10 shadow-lg font-orbitron tracking-widest uppercase">
            {rightImage.shortLabel}
          </div>

        </div>
        
        <div className="p-3 text-center text-[10px] text-slate-500 bg-slate-950 border-t border-white/10 font-mono uppercase tracking-widest">
            // Drag slider to analyze visual variance //
        </div>
      </div>
    </div>
  );
};

export default ComparisonModal;