import React, { useState } from 'react';
import { Memory, ThemeId } from '../types';
import { Sparkles, X, ImageIcon } from './ui/Icons';
import { generateCaption, generateStyledImage } from '../services/gemini';

interface MemoryCardProps {
  memory: Memory;
  themeId: ThemeId;
  onUpdate: (id: string, updates: Partial<Memory>) => void;
  onDelete: (id: string) => void;
}

export const MemoryCard: React.FC<MemoryCardProps> = ({ memory, themeId, onUpdate, onDelete }) => {
  const [isHovered, setIsHovered] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleMagicify = async () => {
    if (loading) return;
    setLoading(true);
    try {
      // Run both parallel for speed
      const [drawing, caption] = await Promise.all([
        generateStyledImage(memory.originalUrl, themeId),
        !memory.caption ? generateCaption(memory.originalUrl) : Promise.resolve(memory.caption)
      ]);

      onUpdate(memory.id, {
        transformedUrl: drawing,
        caption: caption,
        isProcessing: false
      });
    } catch (e) {
      console.error(e);
      alert("Failed to generate magic content. Please check API limits or try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div 
      className="relative group bg-white border border-stone-200 rounded-lg shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="relative aspect-[4/3] bg-stone-100 overflow-hidden">
        {/* Image Comparison / Flip */}
        {memory.transformedUrl ? (
          <div className="relative w-full h-full">
            <img 
              src={isHovered ? memory.originalUrl : memory.transformedUrl} 
              alt="Memory" 
              className="w-full h-full object-cover transition-opacity duration-500"
            />
            <div className="absolute bottom-2 right-2 bg-black/50 text-white text-xs px-2 py-1 rounded backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity">
              Hover for original
            </div>
          </div>
        ) : (
          <img src={memory.originalUrl} alt="Original" className="w-full h-full object-cover" />
        )}

        {/* Delete Button */}
        <button 
          onClick={() => onDelete(memory.id)}
          className="absolute top-2 right-2 p-1 bg-white/80 rounded-full hover:bg-red-50 text-stone-600 hover:text-red-500 transition-colors z-10"
        >
          <X size={16} />
        </button>
      </div>

      <div className="p-4 space-y-3">
        {/* Caption Input */}
        <textarea
          value={memory.caption}
          onChange={(e) => onUpdate(memory.id, { caption: e.target.value })}
          placeholder="Add a description..."
          className="w-full text-sm text-stone-700 bg-transparent border-b border-transparent focus:border-stone-300 focus:outline-none resize-none font-serif italic"
          rows={2}
        />

        {/* Actions */}
        <div className="flex justify-between items-center pt-2 border-t border-stone-100">
           <span className="text-xs text-stone-400 font-mono">{new Date(memory.timestamp).toLocaleDateString()}</span>
           
           {!memory.transformedUrl ? (
             <button
               onClick={handleMagicify}
               disabled={loading}
               className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                 loading 
                  ? 'bg-stone-100 text-stone-400'
                  : 'bg-stone-800 text-white hover:bg-stone-700'
               }`}
             >
               {loading ? (
                 <span className="animate-pulse">Processing...</span>
               ) : (
                 <>
                   <Sparkles size={14} />
                   <span>Magicify</span>
                 </>
               )}
             </button>
           ) : (
              <button
                 onClick={handleMagicify}
                 disabled={loading}
                 className="flex items-center gap-1 text-xs text-green-600 hover:text-green-700 transition-colors"
                 title="Regenerate with current theme"
              >
                 <Sparkles size={14} />
                 <span>Done</span>
              </button>
           )}
        </div>
      </div>
    </div>
  );
};