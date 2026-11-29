import { API_URL } from "./apiUrl";

/** A non-2xx response from the backend. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly path: string,
    /** Parsed JSON error body, if the backend sent one. */
    readonly body?: unknown,
  ) {
    super(`Backend request ${path} failed with ${status}`);
    this.name = "ApiError";
  }
}

/**
 * Server-side fetch against the backend API. Resolves to the parsed JSON body,
 * or throws ApiError on a non-2xx response (network failures throw as fetch does).
 */
export const apiFetch = async <T>(path: string, init?: RequestInit): Promise<T> => {
  const response = await fetch(`${API_URL}${path}`, init);
  if (!response.ok) {
    const body = await response.json().catch(() => undefined);
    throw new ApiError(response.status, path, body);
  }
  return response.json() as Promise<T>;
};

export const isNotFound = (error: unknown) => error instanceof ApiError && error.status === 404;
