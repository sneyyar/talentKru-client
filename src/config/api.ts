const DEFAULT_API_BASE_URL = 'http://localhost:8000/api/v1';

const rawBaseUrl = import.meta.env.VITE_API_BASE_URL?.trim();

/** Base URL for the TalentKru backend API, configured via `VITE_API_BASE_URL`. */
export const API_BASE_URL = (rawBaseUrl || DEFAULT_API_BASE_URL).replace(/\/+$/, '');

/** Build a full API endpoint URL from a relative path. */
export function apiUrl(path: string): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${API_BASE_URL}${normalizedPath}`;
}

export const API_ENDPOINTS = {
  token: apiUrl('/token'),
  currentUser: apiUrl('/users/me'),
} as const;
