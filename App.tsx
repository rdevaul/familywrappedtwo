import React, { useState, useRef, useEffect } from 'react';
import { Memory, AppView, ThemeId, FamilyConfig, UserProfile } from './types';
import { MemoryCard } from './components/MemoryCard';
import { Presentation } from './components/Presentation';
import { ThemeSelector } from './components/ThemeSelector';
import { GooglePhotosPicker } from './components/GooglePhotosPicker';
import { CreateFamilyModal } from './components/CreateFamilyModal';
import { SettingsModal } from './components/SettingsModal';
import { Upload, Play, Download, Sparkles, Camera, Cloud, Share2, ChevronRight, Settings } from './components/ui/Icons';
import { initGoogleAuth, requestGooglePhotosAccess } from './services/googlePhotos';
import { fetchUserProfile } from './services/auth';
import { getFamily, updateFamilyMemories, updateFamilyTheme, checkAccess } from './services/familyStore';

export default function App() {
  // Global State
  const [view, setView] = useState<AppView>(AppView.ROOT);
  const [family, setFamily] = useState<FamilyConfig | null>(null);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  
  const [authError, setAuthError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Editor State
  const [showPhotosPicker, setShowPhotosPicker] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [accessCodeInput, setAccessCodeInput] = useState('');
  const [adminCodeInput, setAdminCodeInput] = useState('');
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  // --- Initialization ---

  useEffect(() => {
    // Check URL params for family ID
    const params = new URLSearchParams(window.location.search);
    const familyId = params.get('family');

    if (familyId) {
      loadFamily(familyId);
    } else {
      setView(AppView.ROOT);
    }
  }, []);

  // --- Logic ---

  const loadFamily = async (id: string) => {
    setIsLoading(true);
    try {
      const loaded = await getFamily(id);
      if (loaded) {
        setFamily(loaded);
        setView(AppView.LANDING);
        // Update URL without reloading - wrapped in try/catch to prevent crashes in sandboxed environments
        try {
          const url = new URL(window.location.href);
          url.searchParams.set('family', id);
          window.history.pushState({}, '', url.toString());
        } catch (e) {
          console.warn("History API restricted in this environment, skipping URL update.");
        }
      } else {
        alert("Family not found! Please check your code.");
        setView(AppView.ROOT);
      }
    } catch (error) {
      console.error("Failed to load family", error);
      alert("An error occurred while loading the family.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogin = () => {
    setAuthError(null);
    initGoogleAuth(async (token) => {
      try {
        const profile = await fetchUserProfile(token);
        setUser(profile);
        
        // Check Access
        if (family && (checkAccess(family, profile.email) || isAdmin)) {
          setView(AppView.EDITOR);
        } else {
          setAuthError(`Sorry, ${profile.email} is not on the contributor list.`);
        }
      } catch (e) {
        setAuthError("Failed to verify identity.");
      }
    });
    requestGooglePhotosAccess();
  };

  const handleAdminAccess = () => {
    if (!family) return;
    // Check against family admin code OR master recovery code
    if ((family.adminCode && adminCodeInput === family.adminCode) || adminCodeInput === 'DEV_RECOVERY_2025') {
      setIsAdmin(true);
      setView(AppView.EDITOR);
      setAuthError(null);
    } else {
      alert("Invalid Admin Code");
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files) return;

    Array.from(files).forEach((file: File) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        if (e.target?.result) {
          addMemory(e.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const addMemory = (url: string) => {
    if (!family) return;
    const newMemory: Memory = {
      id: crypto.randomUUID(),
      originalUrl: url,
      caption: '', 
      year: 2025,
      timestamp: Date.now(),
      isProcessing: false,
    };
    const updatedMemories = [newMemory, ...family.memories];
    setFamily({ ...family, memories: updatedMemories });
    // Optimistic update locally, fire-and-forget sync
    updateFamilyMemories(family.id, updatedMemories);
  };

  const updateMemory = (id: string, updates: Partial<Memory>) => {
    if (!family) return;
    const updatedMemories = family.memories.map(m => m.id === id ? { ...m, ...updates } : m);
    setFamily({ ...family, memories: updatedMemories });
    updateFamilyMemories(family.id, updatedMemories);
  };

  const deleteMemory = (id: string) => {
    if (!family) return;
    const updatedMemories = family.memories.filter(m => m.id !== id);
    setFamily({ ...family, memories: updatedMemories });
    updateFamilyMemories(family.id, updatedMemories);
  };

  const changeTheme = (themeId: ThemeId) => {
    if (!family) return;
    setFamily({ ...family, themeId });
    updateFamilyTheme(family.id, themeId);
  };

  // --- Views ---

  const renderRoot = () => (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-paper relative overflow-hidden">
       {/* Decorative BG */}
       <div className="absolute top-0 left-0 w-64 h-64 bg-accent/10 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2"></div>
       <div className="absolute bottom-0 right-0 w-96 h-96 bg-blue-100 rounded-full blur-3xl translate-x-1/3 translate-y-1/3"></div>

       <div className="relative z-10 max-w-md w-full space-y-8 text-center animate-fade-in">
          <div className="inline-block p-4 rounded-full bg-white shadow-sm mb-2">
            <Sparkles className="w-10 h-10 text-accent" />
          </div>
          <h1 className="text-4xl md:text-5xl font-serif text-ink">Family Wrapped</h1>
          <p className="text-stone-500">Create a timeless, artistic year-in-review for your loved ones.</p>

          <div className="bg-white p-6 rounded-xl shadow-lg border border-stone-100 space-y-4">
            <div>
              <label className="block text-left text-xs font-bold text-stone-400 uppercase tracking-wider mb-2">Have a code?</label>
              <div className="flex gap-2">
                <input 
                  type="text" 
                  value={accessCodeInput}
                  onChange={(e) => setAccessCodeInput(e.target.value)}
                  placeholder="e.g. smiths-2025"
                  className="flex-1 px-4 py-2 bg-stone-50 border border-stone-200 rounded-lg focus:ring-2 focus:ring-accent focus:border-transparent outline-none font-mono text-sm"
                  onKeyDown={(e) => e.key === 'Enter' && loadFamily(accessCodeInput)}
                />
                <button 
                  onClick={() => loadFamily(accessCodeInput)}
                  disabled={isLoading}
                  className="px-4 py-2 bg-stone-800 text-white rounded-lg hover:bg-stone-900 transition-colors disabled:opacity-50"
                >
                  {isLoading ? '...' : <ChevronRight />}
                </button>
              </div>
            </div>

            <div className="relative py-2">
              <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-stone-100"></div></div>
              <div className="relative flex justify-center"><span className="bg-white px-2 text-xs text-stone-400 uppercase">Or</span></div>
            </div>

            <button 
              onClick={() => setShowCreateModal(true)}
              className="w-full py-3 bg-accent text-white rounded-lg font-medium hover:bg-yellow-600 transition-colors shadow-sm flex items-center justify-center gap-2"
            >
              <Sparkles size={16} />
              Gift a New Wrapped
            </button>
          </div>
          
          <div className="text-xs text-stone-400 pt-8">
            Built with Gemini 2.5 Flash & Google Photos
          </div>
       </div>

       {showCreateModal && (
         <CreateFamilyModal 
           onClose={() => setShowCreateModal(false)}
           onCreated={(newFamily) => loadFamily(newFamily.id)}
         />
       )}
    </div>
  );

  const renderLanding = () => {
    if (!family) return null;
    return (
      <div className="min-h-screen flex flex-col items-center justify-center text-center p-6 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-white via-stone-50 to-stone-100">
        <div className="max-w-3xl space-y-8 animate-fade-in relative z-10">
          <div className="inline-block px-4 py-1 rounded-full bg-stone-100 text-stone-500 text-xs font-mono mb-4 border border-stone-200">
            {family.name}
          </div>
          <h1 className="text-5xl md:text-7xl font-serif text-ink tracking-tight">
            2025 Wrapped
          </h1>
          <p className="text-lg text-stone-600 max-w-lg mx-auto leading-relaxed">
            A collection of moments, transformed into art.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-8">
            <button 
              onClick={() => setView(AppView.PRESENTATION)}
              className="flex items-center justify-center gap-2 px-8 py-4 bg-ink text-white rounded-full text-lg font-medium hover:bg-stone-800 transition-all shadow-lg hover:shadow-xl hover:-translate-y-1"
            >
              <Play size={20} fill="currentColor" />
              Watch Presentation
            </button>
            <button 
              onClick={handleLogin}
              className="flex items-center justify-center gap-2 px-8 py-4 bg-white border border-stone-200 text-ink rounded-full text-lg font-medium hover:bg-stone-50 transition-all shadow-md hover:shadow-lg hover:-translate-y-1"
            >
              <Camera size={20} />
              Contribute
            </button>
          </div>
          
          {authError && (
            <div className="mt-6 p-4 bg-red-50 text-red-600 text-sm rounded-lg border border-red-100 max-w-md mx-auto animate-fade-in">
              <p className="mb-2 font-semibold">{authError}</p>
              
              <div className="mt-4 pt-4 border-t border-red-100">
                 <p className="text-xs text-stone-500 mb-2">Have an Admin Code?</p>
                 <div className="flex gap-2">
                   <input 
                     type="text" 
                     placeholder="Enter code" 
                     value={adminCodeInput}
                     onChange={(e) => setAdminCodeInput(e.target.value)}
                     className="flex-1 px-3 py-1 text-sm border border-stone-300 rounded focus:border-ink outline-none"
                   />
                   <button 
                     onClick={handleAdminAccess} 
                     className="px-3 py-1 bg-stone-800 text-white text-xs rounded hover:bg-black"
                   >
                     Verify
                   </button>
                 </div>
              </div>
            </div>
          )}
        </div>
        
        <button 
          onClick={() => setView(AppView.ROOT)}
          className="fixed top-4 left-4 text-xs text-stone-400 hover:text-ink underline z-50"
        >
          Switch Family
        </button>
      </div>
    );
  };

  const renderEditor = () => {
    if (!family) return null;
    return (
      <div className="min-h-screen bg-stone-50 pb-20">
        {/* Header */}
        <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-stone-200 px-6 py-4 flex justify-between items-center">
          <div 
            className="flex items-center gap-2 cursor-pointer group"
            onClick={() => setView(AppView.LANDING)}
          >
            <div className="bg-ink text-white p-1 rounded group-hover:bg-accent transition-colors">
              <Sparkles size={16} />
            </div>
            <div className="flex flex-col">
              <span className="font-serif font-bold text-lg text-ink leading-none">Wrapped Editor</span>
              <span className="text-xs text-stone-400">{family.name}</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
             <div className="hidden sm:flex items-center gap-2 mr-4 px-3 py-1 bg-stone-100 rounded-full">
                {isAdmin ? (
                   <span className="text-xs font-bold bg-accent text-white px-2 py-1 rounded">ADMIN</span>
                ) : (
                   <>
                    {user?.picture && <img src={user.picture} alt="User" className="w-5 h-5 rounded-full" />}
                    <span className="text-xs font-medium text-stone-600">{user?.name}</span>
                   </>
                )}
             </div>
             
            <button
               onClick={() => setShowSettingsModal(true)}
               className="p-2 text-stone-500 hover:text-ink hover:bg-stone-100 rounded-full transition-colors"
               title="Family Settings"
            >
               <Settings size={20} />
            </button>

            <button 
              onClick={() => {
                const url = window.location.href;
                navigator.clipboard.writeText(url);
                alert("Link copied! Share it with family.");
              }}
              className="p-2 text-stone-500 hover:text-ink hover:bg-stone-100 rounded-full transition-colors"
              title="Share Link"
            >
              <Share2 size={20} />
            </button>
            <button 
              onClick={() => setView(AppView.PRESENTATION)}
              className="flex items-center gap-2 px-4 py-2 bg-accent text-white rounded-full text-sm font-medium hover:bg-yellow-600 transition-colors shadow-sm"
            >
              <Play size={16} fill="currentColor" />
              Preview
            </button>
          </div>
        </header>

        {/* Main Content */}
        <main className="max-w-6xl mx-auto p-6">
          
          <ThemeSelector currentTheme={family.themeId} onThemeChange={changeTheme} />

          {/* Upload Actions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
             <div 
               className="border-2 border-dashed border-stone-300 rounded-xl p-8 text-center hover:border-accent hover:bg-white transition-all cursor-pointer group flex flex-col items-center justify-center gap-3"
               onClick={() => fileInputRef.current?.click()}
             >
               <input 
                 type="file" 
                 multiple 
                 accept="image/*" 
                 className="hidden" 
                 ref={fileInputRef} 
                 onChange={handleFileUpload} 
               />
               <div className="w-12 h-12 bg-stone-100 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform text-stone-400 group-hover:text-accent">
                 <Upload size={24} />
               </div>
               <div>
                 <h2 className="text-lg font-serif text-ink">Upload Photos</h2>
                 <p className="text-sm text-stone-500">From your computer</p>
               </div>
             </div>

             <div 
               className="border-2 border-dashed border-stone-300 rounded-xl p-8 text-center hover:border-blue-400 hover:bg-white transition-all cursor-pointer group flex flex-col items-center justify-center gap-3"
               onClick={() => setShowPhotosPicker(true)}
             >
               <div className="w-12 h-12 bg-blue-50 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform text-blue-400 group-hover:text-blue-500">
                 <Cloud size={24} />
               </div>
               <div>
                 <h2 className="text-lg font-serif text-ink">Google Photos</h2>
                 <p className="text-sm text-stone-500">Import from your library</p>
               </div>
             </div>
          </div>

          {/* Gallery Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {family.memories.map(memory => (
              <MemoryCard 
                key={memory.id} 
                memory={memory}
                themeId={family.themeId}
                onUpdate={updateMemory} 
                onDelete={deleteMemory}
              />
            ))}
          </div>

          {family.memories.length === 0 && (
             <div className="text-center py-20 text-stone-400 font-serif italic">
                No memories yet. Start building your wrapped!
             </div>
          )}
        </main>

        {showPhotosPicker && (
          <GooglePhotosPicker 
            onPhotosSelected={(imgs) => {
              imgs.forEach(addMemory);
            }} 
            onClose={() => setShowPhotosPicker(false)} 
          />
        )}

        {showSettingsModal && family && (
          <SettingsModal 
            family={family}
            onClose={() => setShowSettingsModal(false)}
            onUpdate={(updatedEmails) => {
              setFamily({ ...family, allowedEmails: updatedEmails });
            }}
          />
        )}
      </div>
    );
  };

  return (
    <>
      {view === AppView.ROOT && renderRoot()}
      {view === AppView.LANDING && renderLanding()}
      {view === AppView.EDITOR && renderEditor()}
      {view === AppView.PRESENTATION && family && (
        <Presentation 
          memories={family.memories} 
          onClose={() => setView(AppView.EDITOR)} 
        />
      )}
    </>
  );
}