const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

if (!API_BASE_URL) {
  throw new Error("NEXT_PUBLIC_API_URL is not configured.");
}

export class ApiError extends Error {
  constructor(public readonly status: number) {
    super(`API request failed with status ${status}.`);
    this.name = "ApiError";
  }
}

export async function apiRequest<T>(path: string, options?: RequestInit): Promise<T> {
  const isInternalApi = path.startsWith("/api/");
  const url = isInternalApi ? path : `${API_BASE_URL}${path}`;
  const response = await fetch(url, {
    ...(isInternalApi ? { credentials: "include" } : {}),
    ...options,
  });

  if (!response.ok) {
    throw new ApiError(response.status);
  }

  return response.json() as Promise<T>;
}

let refreshPromise: Promise<boolean> | null = null;

async function refreshSession() {
  if (!refreshPromise) {
    refreshPromise = fetch("/api/auth/refresh", { method: "POST", credentials: "include" })
      .then((response) => response.ok)
      .catch(() => false)
      .finally(() => { refreshPromise = null; });
  }
  return refreshPromise;
}

export async function authRequest<T>(path: string, options?: RequestInit): Promise<T> {
  try {
    return await apiRequest<T>(path, options);
  } catch (error) {
    const cannotRefresh = ["/api/auth/login", "/api/auth/register", "/api/auth/refresh", "/api/auth/logout"].includes(path);
    if (!(error instanceof ApiError) || error.status !== 401 || cannotRefresh) throw error;
    if (!await refreshSession()) throw error;
    return apiRequest<T>(path, options);
  }
}
