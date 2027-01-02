import axios from 'axios';

const API_BASE_URL = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');

const TOKEN_STORAGE_KEY = 'hirele_access_token';

// Persist only the JWT. Restore user details from /auth/me.
export const tokenStorage = {
  get() {
    try {
      return window.localStorage.getItem(TOKEN_STORAGE_KEY);
    } catch {
      return null;
    }
  },
  set(token) {
    try {
      window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } catch {
      throw new Error('Enable browser storage to stay signed in.');
    }
  },
  clear() {
    try {
      window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  },
};

/**
 * Normalized API error matching docs/API_CONTRACT.md:
 * Failure: { success: false, message: "Meaningful error message" }
 */
export class ApiError extends Error {
  constructor(message, { status = null, data = null, isNetworkError = false } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
    this.isNetworkError = isNetworkError;
  }
}

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: import.meta.env.PROD ? 90000 : 15000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = tokenStorage.get();
    if (token && !config.headers.Authorization && !/^https?:|^\/\//i.test(config.url)) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      const { status, data } = error.response;
      const message =
        data?.message ||
        (status === 401
          ? 'Your session is invalid or has expired. Please sign in again.'
          : status === 403
            ? 'You do not have permission to perform this action.'
            : status === 404
              ? 'The requested resource or endpoint was not found.'
              : status >= 500
                ? 'A server error occurred. Please try again later.'
                : 'The request could not be completed.');

      return Promise.reject(new ApiError(message, { status, data }));
    }

    if (error.code === 'ECONNABORTED') {
      return Promise.reject(
        new ApiError('The request timed out. Please check your connection and try again.', {
          isNetworkError: true,
        })
      );
    }

    return Promise.reject(
      new ApiError(
        'Unable to connect to the HIRELE API server. Please ensure the backend service is running and try again.',
        { isNetworkError: true }
      )
    );
  }
);

/**
 * Unwraps the standard response envelope from docs/API_CONTRACT.md:
 * { success: true, message: "Operation successful", data: {} }
 */
export function unwrapApiResponse(response) {
  const payload = response?.data;
  if (payload && typeof payload === 'object' && payload.success === false) {
    throw new ApiError(payload.message || 'Operation failed.', {
      status: response.status,
      data: payload,
    });
  }
  return {
    success: true,
    message: payload?.message || 'Operation successful',
    data: payload && 'data' in payload ? payload.data : payload,
  };
}

export default api;
