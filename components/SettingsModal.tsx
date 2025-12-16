import React, { useState } from 'react';
import { X, Settings, Trash2, Check } from './ui/Icons';
import { updateFamilyWhitelist } from '../services/familyStore';
import { FamilyConfig } from '../types';

interface SettingsModalProps {
  family: FamilyConfig;
  onClose: () => void;
  onUpdate: (updatedEmails: string[]) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ family, onClose, onUpdate }) => {
  const [emailInput, setEmailInput] = useState('');
  const [emails, setEmails] = useState<string[]>(family.allowedEmails || []);
  const [isSaving, setIsSaving] = useState(false);

  const handleAddEmail = () => {
    if (emailInput && emailInput.includes('@')) {
      const normalized = emailInput.trim().toLowerCase();
      if (!emails.includes(normalized)) {
        setEmails([...emails, normalized]);
      }
      setEmailInput('');
    }
  };

  const handleRemoveEmail = (email: string) => {
    setEmails(emails.filter(e => e !== email));
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddEmail();
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await updateFamilyWhitelist(family.id, emails);
      onUpdate(emails);
      onClose();
    } catch (e) {
      console.error(e);
      alert("Failed to update settings. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/60 backdrop-blur-sm p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden animate-fade-in flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="p-6 border-b border-stone-100 flex justify-between items-center bg-stone-50">
          <div className="flex items-center gap-2">
            <Settings size={20} className="text-stone-600" />
            <h3 className="font-serif font-bold text-xl text-ink">Family Settings</h3>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-stone-200 rounded-full transition-colors">
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6 overflow-y-auto">
          <div>
            <h4 className="text-sm font-bold text-ink mb-1">Manage Contributors</h4>
            <p className="text-sm text-stone-500 mb-4">
              Authorized email addresses that can add photos and edit the wrapped.
            </p>

            <div className="flex gap-2 mb-4">
              <input 
                type="email" 
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="new.contributor@gmail.com"
                className="flex-1 px-4 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-accent focus:border-transparent outline-none"
              />
              <button 
                onClick={handleAddEmail}
                className="px-4 py-2 bg-stone-100 hover:bg-stone-200 text-stone-600 rounded-lg font-medium transition-colors"
              >
                Add
              </button>
            </div>
            
            <div className="border rounded-lg divide-y divide-stone-100 max-h-60 overflow-y-auto">
              {emails.length === 0 ? (
                <div className="p-4 text-center text-sm text-stone-400 italic">
                  Everyone with the link can currently edit (Public).
                </div>
              ) : (
                emails.map((email) => (
                  <div key={email} className="flex items-center justify-between p-3 hover:bg-stone-50">
                    <span className="text-sm text-stone-700">{email}</span>
                    <button 
                      onClick={() => handleRemoveEmail(email)}
                      className="p-1 text-stone-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors"
                      title="Remove access"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
          
          {family.adminCode && (
             <div className="p-3 bg-blue-50 border border-blue-100 rounded-lg text-sm text-blue-800">
               <strong>Admin Code:</strong> <span className="font-mono bg-white px-1 rounded">{family.adminCode}</span>
               <div className="text-xs mt-1 opacity-80">Share this code only with those who need to bypass email login.</div>
             </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 bg-stone-50 border-t border-stone-100 flex justify-end gap-3">
           <button 
             onClick={onClose}
             className="px-6 py-2 rounded-full font-medium text-stone-600 hover:bg-stone-200 transition-colors"
           >
             Cancel
           </button>
           <button 
             onClick={handleSave}
             disabled={isSaving}
             className="px-6 py-2 rounded-full font-medium bg-ink text-white hover:bg-stone-800 transition-colors flex items-center gap-2"
           >
             {isSaving && <div className="w-3 h-3 border-2 border-stone-400 border-t-white rounded-full animate-spin"></div>}
             Save Changes
           </button>
        </div>
      </div>
    </div>
  );
};