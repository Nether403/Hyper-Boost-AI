import React, { useState, useRef, useEffect } from 'react';
import { CloseIcon } from './Icons';

interface ComparisonModalProps {
  sourceImage: string;
  resultImage: string;
  onClose: () => void;
  labelLeft?: string;
  labelRight?: string;
}

const ComparisonModal: React.FC<ComparisonModalProps> = ({ 
  sourceImage, 
  resultImage, 
  onClose,
  labelLeft = "Original",
  labelRight = "Boosted"
}) => {
  const [sliderPosition, setSliderPosition] = useState(50);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isResizing, setIsResizing] = useState(false);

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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 backdrop-blur-sm p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-4xl overflow-hidden flex flex-col shadow-2xl h-[80vh]">
        
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-800">
          <h3 className="text-lg font-bold text-white">Impact Comparison</h3>
          <button onClick={onClose} className="p-2 hover:bg-slate-800 rounded-full text-slate-400 hover:text-white transition-colors">
            <CloseIcon className="w-6 h-6" />
          </button>
        </div>

        {/* Comparison Area */}
        <div className="relative flex-1 bg-black overflow-hidden select-none group" ref={containerRef}
          onMouseDown={() => setIsResizing(true)}
          onTouchStart={() => setIsResizing(true)}
        >
          {/* Right Image (Background - Result) */}
          <img 
            src={resultImage} 
            alt="Result" 
            className="absolute inset-0 w-full h-full object-contain" 
            draggable={false}
          />

          {/* Left Image (Foreground - Source) - Clipped */}
          <div 
            className="absolute inset-0 overflow-hidden border-r-2 border-white/50"
            style={{ width: `${sliderPosition}%` }}
          >
            <img 
              src={sourceImage} 
              alt="Source" 
              className="absolute top-0 left-0 h-full max-w-none"
              style={{ width: containerRef.current ? containerRef.current.clientWidth : '100%' }} 
              // Note: The width logic here is tricky with object-contain. 
              // For strict object-contain comparison, CSS approach is better if images are identical aspect ratio.
              // Assuming generated image respects aspect ratio, we force cover or contain consistently.
            />
            {/* Actually, simpler approach for object-contain images: */}
            <div className="absolute inset-0 flex items-center justify-center bg-black" style={{zIndex: -1}}>
               {/* Spacer to ensure correct centering if we used background images */}
            </div>
          </div>
          
          {/* Re-implementing simpler CSS overlap for robust object-contain alignment */}
          <div className="absolute inset-0 w-full h-full">
             {/* Back Layer */}
             <img src={resultImage} className="w-full h-full object-contain" draggable={false} />
          </div>
          <div 
            className="absolute inset-0 w-full h-full overflow-hidden"
            style={{ clipPath: `inset(0 ${100 - sliderPosition}% 0 0)` }}
          >
             {/* Front Layer */}
             <img src={sourceImage} className="w-full h-full object-contain" draggable={false} />
          </div>


          {/* Slider Handle */}
          <div 
            className="absolute top-0 bottom-0 w-1 bg-white cursor-ew-resize shadow-[0_0_10px_rgba(0,0,0,0.5)] z-20 flex items-center justify-center"
            style={{ left: `${sliderPosition}%` }}
          >
            <div className="w-8 h-8 bg-white rounded-full shadow-lg flex items-center justify-center text-slate-900">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <path d="m9 18 6-6-6-6"/>
              </svg>
            </div>
          </div>

          {/* Labels */}
          <div className="absolute top-4 left-4 bg-black/50 backdrop-blur px-3 py-1 rounded-full text-xs font-bold text-white pointer-events-none z-10 border border-white/10">
            {labelLeft}
          </div>
          <div className="absolute top-4 right-4 bg-purple-900/50 backdrop-blur px-3 py-1 rounded-full text-xs font-bold text-purple-200 pointer-events-none z-10 border border-purple-500/30">
            {labelRight}
          </div>

        </div>
        
        <div className="p-4 text-center text-xs text-slate-500 bg-slate-950">
            Drag the slider to compare the transformation
        </div>
      </div>
    </div>
  );
};

export default ComparisonModal;