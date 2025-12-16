import React from 'react';
import { THEMES, ThemeId } from '../types';
import { Palette, Check } from './ui/Icons';

interface ThemeSelectorProps {
  currentTheme: ThemeId;
  onThemeChange: (theme: ThemeId) => void;
}

export const ThemeSelector: React.FC<ThemeSelectorProps> = ({ currentTheme, onThemeChange }) => {
  return (
    <div className="flex flex-col gap-2 mb-8">
      <div className="flex items-center gap-2 text-stone-600 mb-2">
        <Palette size={18} />
        <span className="text-sm font-medium uppercase tracking-wider">Artistic Style</span>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {Object.values(THEMES).map((theme) => (
          <button
            key={theme.id}
            onClick={() => onThemeChange(theme.id)}
            className={`relative p-3 rounded-lg border text-left transition-all ${
              currentTheme === theme.id 
                ? 'bg-white border-accent shadow-md ring-1 ring-accent' 
                : 'bg-white/50 border-stone-200 hover:bg-white hover:border-stone-300'
            }`}
          >
            <div className="flex items-start justify-between">
              <div>
                <div className="font-serif text-ink font-medium">{theme.name}</div>
                <div className="text-xs text-stone-500 mt-1">{theme.description}</div>
              </div>
              <div 
                className={`w-4 h-4 rounded-full border border-stone-200 flex items-center justify-center ${currentTheme === theme.id ? 'bg-accent border-accent' : 'bg-stone-100'}`}
              >
                 {currentTheme === theme.id && <Check size={10} className="text-white" />}
              </div>
            </div>
            
            {/* Color preview bar */}
            <div 
              className="absolute bottom-0 left-0 right-0 h-1 rounded-b-lg opacity-50" 
              style={{ backgroundColor: theme.previewColor }}
            />
          </button>
        ))}
      </div>
    </div>
  );
};