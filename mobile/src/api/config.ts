// API & Network Configuration
import AsyncStorage from '@react-native-async-storage/async-storage';

// Default live Hostinger backend endpoint
export const DEFAULT_API_BASE = 'https://plumsnpearls.com';

const STORAGE_KEY_BASE_URL = '@plums_api_base_url';

let currentBaseUrl = DEFAULT_API_BASE;

export async function getApiBaseUrl(): Promise<string> {
  try {
    const saved = await AsyncStorage.getItem(STORAGE_KEY_BASE_URL);
    if (saved && saved.trim()) {
      currentBaseUrl = saved.trim().replace(/\/+$/, '');
    }
  } catch {
    // fallback to default
  }
  return currentBaseUrl;
}

export async function setApiBaseUrl(url: string): Promise<void> {
  const cleanUrl = url.trim().replace(/\/+$/, '');
  currentBaseUrl = cleanUrl;
  await AsyncStorage.setItem(STORAGE_KEY_BASE_URL, cleanUrl);
}

export function getCachedBaseUrl(): string {
  return currentBaseUrl;
}

export function resolveProductImageUrl(imagePath?: string | null): string {
  if (!imagePath) {
    return 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80';
  }
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
    return imagePath;
  }
  // Strip leading '../', '/', or 'prd/'
  const filename = imagePath.replace(/^(\.\.\/|\/)?(prd\/)?/, '');
  return `${getCachedBaseUrl()}/prd/${filename}`;
}

export function resolveBrandLogoUrl(logoPath?: string | null): string {
  if (!logoPath) {
    return 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=300&q=80';
  }
  if (logoPath.startsWith('http://') || logoPath.startsWith('https://')) {
    return logoPath;
  }
  const filename = logoPath.replace(/^(\.\.\/|\/)?(bnd\/)?/, '');
  return `${getCachedBaseUrl()}/bnd/${filename}`;
}
