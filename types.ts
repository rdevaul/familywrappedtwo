export interface Memory {
  id: string;
  originalUrl: string;
  transformedUrl?: string; // The artistic rendering
  caption: string; // User or AI generated
  year: number;
  timestamp: number;
  isProcessing: boolean;
}

export enum AppView {
  ROOT = 'ROOT', // The global entry point (find or create family)
  LANDING = 'LANDING',
  EDITOR = 'EDITOR',
  PRESENTATION = 'PRESENTATION',
}

export interface GeneratedContent {
  imageUrl?: string;
  caption?: string;
}

export type ThemeId = 'line-drawing' | 'watercolor' | 'vintage';

export interface ThemeConfig {
  id: ThemeId;
  name: string;
  description: string;
  prompt: string;
  previewColor: string;
}

export const THEMES: Record<ThemeId, ThemeConfig> = {
  'line-drawing': {
    id: 'line-drawing',
    name: 'Ink & Paper',
    description: 'Minimalist continuous line art',
    prompt: 'Create a high-quality, realistic continuous line drawing of this image. The style should be elegant, minimalist black ink on white paper. Keep the composition exactly the same as the original. Do not add any text or frames.',
    previewColor: '#e5e5e5'
  },
  'watercolor': {
    id: 'watercolor',
    name: 'Watercolor Dream',
    description: 'Soft pastel painting',
    prompt: 'Create a soft, dreamy watercolor painting of this image. Use pastel colors with fluid, artistic edges. Keep the composition the same but make it look like a hand-painted work of art with bleed effects.',
    previewColor: '#bfdbfe'
  },
  'vintage': {
    id: 'vintage',
    name: 'Vintage Postcard',
    description: 'Nostalgic 1950s aesthetic',
    prompt: 'Transform this image into a vintage postcard style from the 1950s. Apply a grainy texture, muted sepia-toned colors, and a nostalgic feel. Keep the composition exactly the same.',
    previewColor: '#d6c0b0'
  }
};

export interface UserProfile {
  name: string;
  email: string;
  picture: string;
}

export interface FamilyConfig {
  id: string; // Unique slug/code (e.g., 'smiths-2025')
  name: string; // Display name (e.g., 'The Smith Family')
  allowedEmails: string[]; // Whitelist
  adminCode?: string; // Secret code for admin access
  themeId: ThemeId;
  memories: Memory[];
  createdAt: number;
}