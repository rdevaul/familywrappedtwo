import React, { useEffect, useState } from 'react';
import { X, Cloud, Check } from './ui/Icons';
import { initGoogleAuth, requestGooglePhotosAccess, listMediaItems, fetchPhotoAsBase64, GoogleMediaItem } from '../services/googlePhotos';

interface GooglePhotosPickerProps {
  onPhotosSelected: (base64Images: string[]) => void;
  onClose: () => void;
}

export const GooglePhotosPicker: React.FC<GooglePhotosPickerProps> = ({ onPhotosSelected, onClose }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [photos, setPhotos] = useState<GoogleMediaItem[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(false);
  const [importing, setImporting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Initialize Auth Client on mount
    initGoogleAuth((token) => {
      setIsAuthenticated(true);
      fetchPhotos(token);
    });
  }, []);

  const handleAuth = () => {
    setError(null);
    try {
      requestGooglePhotosAccess();
    } catch (e) {
      setError("Failed to initialize Google Auth. Check console.");
    }
  };

  const fetchPhotos = async (token: string) => {
    setLoading(true);
    try {
      const items = await listMediaItems(token);
      // Filter only images
      setPhotos(items.filter(i => i.mimeType.startsWith('image/')));
    } catch (e) {
      console.error(e);
      setError("Failed to load photos. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const togglePhoto = (id: string) => {
    const newSet = new Set(selectedIds);
    if (newSet.has(id)) {
      newSet.delete(id);
    } else {
      newSet.add(id);
    }
    setSelectedIds(newSet);
  };

  const handleImport = async () => {
    if (selectedIds.size === 0) return;
    
    setImporting(true);
    setError(null);
    
    try {
      const selectedPhotos = photos.filter(p => selectedIds.has(p.id));
      const promises = selectedPhotos.map(p => fetchPhotoAsBase64(p.baseUrl));
      
      const base64Images = await Promise.all(promises);
      onPhotosSelected(base64Images);
      onClose();
    } catch (e) {
      console.error(e);
      setError("Could not download some images. This is likely due to browser security restrictions (CORS) on the Google Photos API in this environment.");
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden animate-fade-in">
        
        {/* Header */}
        <div className="p-4 border-b border-stone-100 flex justify-between items-center bg-stone-50">
          <div className="flex items-center gap-2 text-ink">
            <Cloud size={20} className="text-accent" />
            <h3 className="font-serif font-bold text-lg">Google Photos</h3>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-stone-200 rounded-full transition-colors">
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 bg-paper">
          
          {!isAuthenticated ? (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-4 py-12">
              <div className="w-16 h-16 bg-blue-50 text-blue-500 rounded-full flex items-center justify-center">
                <Cloud size={32} />
              </div>
              <h4 className="text-xl font-medium">Connect your Google Account</h4>
              <p className="text-stone-500 max-w-sm">
                Access your photo library to quickly find moments from 2025.
              </p>
              <button 
                onClick={handleAuth}
                className="px-6 py-2.5 bg-blue-600 text-white rounded-full font-medium hover:bg-blue-700 transition-colors shadow-sm flex items-center gap-2"
              >
                Sign in with Google
              </button>
              {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
            </div>
          ) : loading ? (
             <div className="h-full flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-2 border-stone-200 border-t-accent"></div>
             </div>
          ) : (
            <>
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2">
                {photos.map(photo => {
                  const isSelected = selectedIds.has(photo.id);
                  return (
                    <div 
                      key={photo.id}
                      onClick={() => togglePhoto(photo.id)}
                      className={`relative aspect-square cursor-pointer group rounded-lg overflow-hidden border-2 transition-all ${isSelected ? 'border-accent' : 'border-transparent'}`}
                    >
                      <img 
                        src={`${photo.baseUrl}=w400-h400-c`} 
                        className={`w-full h-full object-cover transition-transform duration-300 ${isSelected ? 'scale-105' : 'group-hover:scale-105'}`}
                        loading="lazy"
                        alt="Google Photo" 
                      />
                      <div className={`absolute inset-0 bg-black/20 transition-opacity ${isSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
                        <div className={`absolute top-2 right-2 w-5 h-5 rounded-full border-2 flex items-center justify-center ${isSelected ? 'bg-accent border-accent' : 'border-white'}`}>
                          {isSelected && <Check size={12} className="text-white" />}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
              {photos.length === 0 && (
                <div className="text-center py-12 text-stone-400">No photos found.</div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        {isAuthenticated && (
          <div className="p-4 border-t border-stone-100 flex justify-between items-center bg-white">
            <span className="text-sm text-stone-500">
              {selectedIds.size} photo{selectedIds.size !== 1 && 's'} selected
            </span>
            <button
              onClick={handleImport}
              disabled={selectedIds.size === 0 || importing}
              className={`px-6 py-2 rounded-full font-medium transition-all ${
                selectedIds.size > 0 && !importing
                  ? 'bg-ink text-white hover:bg-stone-800'
                  : 'bg-stone-100 text-stone-300 cursor-not-allowed'
              }`}
            >
              {importing ? 'Importing...' : 'Import Selected'}
            </button>
          </div>
        )}
        
        {isAuthenticated && error && (
           <div className="px-4 pb-4 bg-white">
             <p className="text-xs text-red-500">{error}</p>
           </div>
        )}
      </div>
    </div>
  );
};