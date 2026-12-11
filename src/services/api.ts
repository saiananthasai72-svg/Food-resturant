let authTokenGetter: () => string | null = () => null;

export function setAuthTokenGetter(getter: () => string | null): void {
  authTokenGetter = getter;
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export class BackendUnavailableError extends Error {
  constructor(message = 'Backend API is not configured or unreachable.') {
    super(message);
  }
}

export async function checkBackendAvailable(): Promise<boolean> {
  try {
    const response = await fetch('/api/health', {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });
    const contentType = response.headers.get('content-type') || '';
    if (!response.ok || !contentType.includes('application/json')) {
      return false;
    }
    const data = await response.json().catch(() => null);
    return Boolean(data && data.status === 'ok');
  } catch {
    return false;
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const headers = new Headers(options.headers);
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }

  const token = authTokenGetter();
  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  let response: Response;
  try {
    response = await fetch(`/api${path}`, {
      ...options,
      headers,
    });
  } catch {
    throw new BackendUnavailableError('Unable to reach the server API.');
  }

  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    throw new BackendUnavailableError(
      `Backend API unavailable (received ${response.status} non-JSON response).`,
    );
  }

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const message =
      data && typeof data.error === 'string'
        ? data.error
        : `Server returned error ${response.status}.`;
    throw new ApiError(message, response.status);
  }
  return data as T;
}
