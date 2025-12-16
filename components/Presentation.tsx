import React, { useState, useEffect } from 'react';
import { Memory } from '../types';
import { ChevronLeft, ChevronRight, X, Play } from './ui/Icons';

interface PresentationProps {
  memories: Memory[];
  onClose: () => void;
}

export const Presentation: React.FC<PresentationProps> = ({ memories, onClose }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [showOriginal, setShowOriginal] = useState(false);

  // Filter only processed memories for the show
  const validMemories = memories.filter(m => m.transformedUrl);
  const currentMemory = validMemories[currentIndex];

  useEffect(() => {
    let interval: number;
    if (isPlaying && validMemories.length > 0) {
      interval = window.setInterval(() => {
        setCurrentIndex((prev) => (prev + 1) % validMemories.length);
        setShowOriginal(false); // Reset to drawing for new slide
      }, 6000); // 6 seconds per slide
    }
    return () => clearInterval(interval);
  }, [isPlaying, validMemories.length]);

  if (validMemories.length === 0) {
    return (
      <div className="fixed inset-0 z-50 bg-paper flex flex-col items-center justify-center">
        <h2 className="text-2xl font-serif text-ink mb-4">No magical memories yet!</h2>
        <button onClick={onClose} className="text-accent underline">Go back and create some</button>
      </div>
    );
  }

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % validMemories.length);
    setShowOriginal(false);
    setIsPlaying(false);
  };

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + validMemories.length) % validMemories.length);
    setShowOriginal(false);
    setIsPlaying(false);
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#fdfbf7] flex flex-col">
      {/* Progress Bar */}
      <div className="flex gap-1 p-4 absolute top-0 left-0 right-0 z-20">
        {validMemories.map((_, idx) => (
          <div 
            key={idx} 
            className={`h-1 flex-1 rounded-full transition-colors duration-300 ${
              idx === currentIndex ? 'bg-ink' : idx < currentIndex ? 'bg-stone-300' : 'bg-stone-200'
            }`} 
          />
        ))}
      </div>

      <button 
        onClick={onClose}
        className="absolute top-6 right-6 z-20 p-2 bg-white/50 backdrop-blur-md rounded-full hover:bg-white text-ink transition-all"
      >
        <X size={24} />
      </button>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col items-center justify-center p-6 sm:p-12 relative overflow-hidden">
        
        {/* Image Container */}
        <div 
          className="relative w-full max-w-4xl aspect-[4/3] md:aspect-[16/9] shadow-2xl bg-white p-4 sm:p-8 transform transition-transform duration-700"
          style={{ transform: `rotate(${currentIndex % 2 === 0 ? '1deg' : '-1deg'})` }}
          onClick={() => setShowOriginal(!showOriginal)}
        >
           <div className="w-full h-full relative overflow-hidden bg-stone-50 cursor-pointer">
              {/* The Drawing */}
              <img 
                src={currentMemory.transformedUrl} 
                className={`absolute inset-0 w-full h-full object-contain transition-opacity duration-1000 ${showOriginal ? 'opacity-0' : 'opacity-100'}`}
                alt="Artistic rendering"
              />
              {/* The Original (Fades in) */}
              <img 
                src={currentMemory.originalUrl} 
                className={`absolute inset-0 w-full h-full object-contain transition-opacity duration-1000 ${showOriginal ? 'opacity-100' : 'opacity-0'}`}
                alt="Original photo"
              />
              
              <div className="absolute bottom-4 right-4 bg-white/80 px-3 py-1 text-xs font-mono text-stone-500 rounded-full pointer-events-none">
                {showOriginal ? 'Original' : 'Gemini Art'}
              </div>
           </div>
        </div>

        {/* Caption */}
        <div className="mt-12 max-w-2xl text-center z-10">
          <h3 className="text-2xl md:text-3xl font-serif text-ink leading-relaxed italic animate-fade-in">
            "{currentMemory.caption}"
          </h3>
          <p className="mt-4 text-sm font-sans tracking-widest text-stone-500 uppercase">
            — 2025 —
          </p>
        </div>

      </div>

      {/* Controls */}
      <div className="h-24 flex items-center justify-center gap-8 pb-8">
        <button onClick={handlePrev} className="p-3 text-stone-400 hover:text-ink transition-colors">
          <ChevronLeft size={32} />
        </button>
        <button 
          onClick={() => setIsPlaying(!isPlaying)}
          className={`p-4 rounded-full border-2 border-ink transition-all ${isPlaying ? 'bg-ink text-paper' : 'bg-transparent text-ink hover:bg-stone-100'}`}
        >
          {isPlaying ? (
            <div className="w-4 h-4 bg-paper rounded-sm" /> /* Pause icon-ish */
          ) : (
            <Play size={24} fill="currentColor" />
          )}
        </button>
        <button onClick={handleNext} className="p-3 text-stone-400 hover:text-ink transition-colors">
          <ChevronRight size={32} />
        </button>
      </div>
    </div>
  );
};