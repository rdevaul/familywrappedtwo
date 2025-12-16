// This service handles interaction with the Google Photos API & Authentication
import { SCOPES } from './auth';

declare var google: any;

const CLIENT_ID = process.env.GOOGLE_CLIENT_ID; // Must be set in environment

export interface GoogleMediaItem {
  id: string;
  baseUrl: string;
  mimeType: string;
  filename: string;
}

let tokenClient: any;
let accessToken: string | null = null;

export const initGoogleAuth = (callback: (token: string) => void) => {
  if (typeof google === 'undefined' || !google.accounts) {
    console.error("Google Identity Services script not loaded.");
    return;
  }

  if (!CLIENT_ID) {
    console.warn("GOOGLE_CLIENT_ID is not set. Google Photos integration will not work.");
    return;
  }

  tokenClient = google.accounts.oauth2.initTokenClient({
    client_id: CLIENT_ID,
    scope: SCOPES,
    callback: (tokenResponse: any) => {
      if (tokenResponse && tokenResponse.access_token) {
        accessToken = tokenResponse.access_token;
        callback(accessToken);
      }
    },
  });
};

export const requestGooglePhotosAccess = () => {
  if (!tokenClient) {
    // Attempt to re-init if failed previously or if script loaded late
    initGoogleAuth(() => {}); 
    if (!tokenClient) {
      alert("Google Auth not initialized. Check Client ID configuration.");
      return;
    }
  }
  
  tokenClient.requestAccessToken();
};

export const listMediaItems = async (token: string): Promise<GoogleMediaItem[]> => {
  try {
    const response = await fetch('https://photoslibrary.googleapis.com/v1/mediaItems?pageSize=24', {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) {
      throw new Error(`Photos API Error: ${response.statusText}`);
    }

    const data = await response.json();
    return data.mediaItems || [];
  } catch (error) {
    console.error("Failed to fetch photos", error);
    throw error;
  }
};

export const fetchPhotoAsBase64 = async (baseUrl: string): Promise<string> => {
  try {
    const url = `${baseUrl}=w1024-h1024`; 
    const response = await fetch(url);
    const blob = await response.blob();
    
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          resolve(reader.result);
        } else {
          reject(new Error("Failed to convert blob to base64"));
        }
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  } catch (error) {
    console.error("CORS Error likely: Cannot fetch image data directly from client.", error);
    throw new Error("Could not download image due to browser security. Please download and upload manually.");
  }
};