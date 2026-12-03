import { API_BASE_URL, STORAGE_KEYS } from '../utils/constants';

export class ApiError extends Error {
  status: number;
  details?: unknown;

  constructor(message: string, status = 500, details?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

export interface RequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
  auth?: boolean;
  responseType?: 'json' | 'blob';
}

export async function apiRequest<T>(
  endpoint: string,
  {
    method = 'GET',
    body,
    auth = true,
    headers: customHeaders,
    responseType = 'json',
    ...rest
  }: RequestOptions = {},
): Promise<T> {
  const headers = new Headers(customHeaders);
  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;

  if (!isFormData && body !== undefined && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  if (auth) {
    const token = localStorage.getItem(STORAGE_KEYS.token);
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method,
    headers,
    body:
      body === undefined
        ? undefined
        : isFormData
          ? (body as FormData)
          : JSON.stringify(body),
    ...rest,
  });

  if (!response.ok) {
    let message = response.statusText || 'Request failed';
    let details: unknown;
    try {
      const parsed = await response.json();
      details = parsed;
      if (parsed && typeof parsed.detail === 'string') message = parsed.detail;
      else if (parsed && typeof parsed.message === 'string') message = parsed.message;
    } catch {
      const text = await response.text().catch(() => '');
      if (text) message = text;
    }
    throw new ApiError(message, response.status, details);
  }

  if (responseType === 'blob') {
    return (await response.blob()) as T;
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}
