import React, { useState } from 'react';
import { X, Sparkles, Check } from './ui/Icons';
import { createFamily } from '../services/familyStore';
import { FamilyConfig } from '../types';

interface CreateFamilyModalProps {
  onClose: () => void;
  onCreated: (family: FamilyConfig) => void;
}

export const CreateFamilyModal: React.FC<CreateFamilyModalProps> = ({ onClose, onCreated }) => {
  const [name, setName] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [emails, setEmails] = useState<string[]>([]);
  const [adminCode, setAdminCode] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  const handleAddEmail = () => {
    if (emailInput && emailInput.includes('@')) {
      setEmails([...emails, emailInput.trim()]);
      setEmailInput('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddEmail();
    }
  };

  const handleCreate = async () => {
    if (!name || isCreating) return;
    setIsCreating(true);
    try {
      const family = await createFamily(name, emails, adminCode || undefined);
      onCreated(family);
    } catch (e) {
      console.error(e);
      alert("Failed to create family space. Please try again.");
      setIsCreating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/60 backdrop-blur-sm p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden animate-fade-in flex flex-col max-h-[90vh]">
        <div className="p-6 border-b border-stone-100 flex justify-between items-center bg-stone-50">
          <div className="flex items-center gap-2">
            <Sparkles size={20} className="text-accent" />
            <h3 className="font-serif font-bold text-xl text-ink">Gift a Wrapped</h3>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-stone-200 rounded-full transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="p-6 space-y-6 overflow-y-auto">
          <div>
            <label className="block text-sm font-medium text-stone-600 mb-2">Family Name</label>
            <input 
              type="text" 
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. The Anderson Family"
              className="w-full px-4 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-accent focus:border-transparent outline-none"
              disabled={isCreating}
            />
          </div>

          <div>
             <label className="block text-sm font-medium text-stone-600 mb-2">
               Admin Code <span className="text-stone-400 font-normal">(Optional backup access)</span>
             </label>
             <input 
               type="text" 
               value={adminCode}
               onChange={(e) => setAdminCode(e.target.value)}
               placeholder="Secret code to edit whitelist later"
               className="w-full px-4 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-accent focus:border-transparent outline-none font-mono"
               disabled={isCreating}
             />
          </div>

          <div>
            <label className="block text-sm font-medium text-stone-600 mb-2">
              Authorized Contributors <span className="text-stone-400 font-normal">(Who can edit?)</span>
            </label>
            <div className="flex gap-2 mb-2">
              <input 
                type="email" 
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="email@example.com"
                className="flex-1 px-4 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-accent focus:border-transparent outline-none"
                disabled={isCreating}
              />
              <button 
                onClick={handleAddEmail}
                disabled={isCreating}
                className="px-4 py-2 bg-stone-100 hover:bg-stone-200 text-stone-600 rounded-lg font-medium transition-colors"
              >
                Add
              </button>
            </div>
            
            <div className="flex flex-wrap gap-2 mt-3">
              {emails.map((email, idx) => (
                <span key={idx} className="inline-flex items-center gap-1 px-2 py-1 bg-blue-50 text-blue-700 text-sm rounded-md border border-blue-100">
                  {email}
                  <button onClick={() => setEmails(emails.filter((_, i) => i !== idx))} className="hover:text-blue-900"><X size={12}/></button>
                </span>
              ))}
              {emails.length === 0 && (
                <p className="text-xs text-stone-400 italic">If left empty, anyone with the link can edit (Demo Mode).</p>
              )}
            </div>
          </div>
        </div>

        <div className="p-6 bg-stone-50 border-t border-stone-100 flex justify-end">
           <button 
             onClick={handleCreate}
             disabled={!name || isCreating}
             className={`px-8 py-3 rounded-full font-medium transition-all shadow-lg flex items-center gap-2 ${
               name && !isCreating
                ? 'bg-ink text-white hover:bg-stone-800 hover:-translate-y-1' 
                : 'bg-stone-200 text-stone-400 cursor-not-allowed'
             }`}
           >
             {isCreating && <div className="w-4 h-4 border-2 border-stone-400 border-t-white rounded-full animate-spin"></div>}
             Create & Get Link
           </button>
        </div>
      </div>
    </div>
  );
};