import { API_BASE_URL } from '../utils/constants';

export type FieldErrors = Record<string, string[]>;

export class ApiError extends Error {
  status: number;
  code?: string;
  fieldErrors?: FieldErrors;
  details?: unknown;

  constructor(
    message: string,
    status = 500,
    options?: { code?: string; fieldErrors?: FieldErrors; details?: unknown },
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = options?.code;
    this.fieldErrors = options?.fieldErrors;
    this.details = options?.details;
  }
}

/**
 * In-memory access token storage.
 * Keeping the short-lived access JWT in memory avoids exposing it via localStorage;
 * persistence across reloads is handled by the backend's HttpOnly refresh cookie.
 */
let inMemoryAccessToken: string | null = null;
let refreshHandler: (() => Promise<string | null>) | null = null;
let activeRefreshPromise: Promise<string | null> | null = null;

export function setAccessToken(token: string | null): void {
  inMemoryAccessToken = token;
}

export function getAccessToken(): string | null {
  return inMemoryAccessToken;
}

export function configureAuthRefresh(handler: (() => Promise<string | null>) | null): void {
  refreshHandler = handler;
}

async function runCoalescedRefresh(): Promise<string | null> {
  if (!refreshHandler) return null;
  if (!activeRefreshPromise) {
    activeRefreshPromise = refreshHandler().finally(() => {
      activeRefreshPromise = null;
    });
  }
  return activeRefreshPromise;
}

function parseErrorPayload(
  parsed: unknown,
  fallbackStatusText: string,
): { message: string; code?: string; fieldErrors?: FieldErrors } {
  if (!parsed || typeof parsed !== 'object') {
    return { message: fallbackStatusText || 'Request failed' };
  }

  const record = parsed as Record<string, unknown>;

  // Domain error envelope: { error: { code, message } }
  if (record.error && typeof record.error === 'object') {
    const nested = record.error as Record<string, unknown>;
    if (typeof nested.message === 'string') {
      return {
        message: nested.message,
        code: typeof nested.code === 'string' ? nested.code : undefined,
      };
    }
  }

  if (typeof record.detail === 'string') {
    return { message: record.detail };
  }

  if (typeof record.message === 'string') {
    return { message: record.message };
  }

  // DRF serializer field error map: { email: ['...'], password: ['...'] }
  const fieldErrors: FieldErrors = {};
  for (const [field, value] of Object.entries(record)) {
    if (Array.isArray(value) && value.every((item) => typeof item === 'string')) {
      fieldErrors[field] = value as string[];
    }
  }

  const firstField = Object.keys(fieldErrors)[0];
  if (firstField) {
    return {
      message: fieldErrors[firstField][0],
      fieldErrors,
    };
  }

  return { message: fallbackStatusText || 'Request failed' };
}

export interface RequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
  auth?: boolean;
  retryOnAuthFailure?: boolean;
  responseType?: 'json' | 'blob';
}

export async function apiRequest<T>(
  endpoint: string,
  {
    method = 'GET',
    body,
    auth = true,
    retryOnAuthFailure = true,
    headers: customHeaders,
    responseType = 'json',
    credentials = 'include',
    ...rest
  }: RequestOptions = {},
): Promise<T> {
  const headers = new Headers(customHeaders);
  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;

  if (!isFormData && body !== undefined && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  if (auth && inMemoryAccessToken) {
    headers.set('Authorization', `Bearer ${inMemoryAccessToken}`);
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method,
    headers,
    credentials,
    body:
      body === undefined
        ? undefined
        : isFormData
          ? (body as FormData)
          : JSON.stringify(body),
    ...rest,
  });

  if (response.status === 401 && auth && retryOnAuthFailure && refreshHandler) {
    const nextToken = await runCoalescedRefresh();
    if (nextToken) {
      return apiRequest<T>(endpoint, {
        method,
        body,
        auth,
        retryOnAuthFailure: false,
        headers: customHeaders,
        responseType,
        credentials,
        ...rest,
      });
    }
  }

  if (!response.ok) {
    let message = response.statusText || 'Request failed';
    let code: string | undefined;
    let fieldErrors: FieldErrors | undefined;
    let details: unknown;

    try {
      const parsed = await response.json();
      details = parsed;
      const extracted = parseErrorPayload(parsed, message);
      message = extracted.message;
      code = extracted.code;
      fieldErrors = extracted.fieldErrors;
    } catch {
      const text = await response.text().catch(() => '');
      if (text) message = text;
    }

    throw new ApiError(message, response.status, { code, fieldErrors, details });
  }

  if (responseType === 'blob') {
    return (await response.blob()) as T;
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}
