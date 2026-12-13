import { useCallback } from 'react';
import { handlePreviewRequest } from './previewStore';

const API_BASE = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');

export const isPreviewMode =
  import.meta.env.VITE_PREVIEW_MODE === 'true' ||
  !API_BASE ||
  (typeof window !== 'undefined' && window.location.hostname.endsWith('github.io'));

export const useApi = () => {
  const request = useCallback(async <T = unknown>(endpoint: string, options: RequestInit = {}): Promise<T> => {
    if (isPreviewMode) {
      return (await handlePreviewRequest(endpoint, options)) as T;
    }

    const headers = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    const response = await fetch(`${API_BASE}/${endpoint}`, {
      ...options,
      headers,
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.statusText}`);
    }

    if (response.status === 204) return null as T;

    return (await response.json()) as T;
  }, []);

  return { request, isPreviewMode };
};
