import axios, { AxiosError, AxiosInstance } from 'axios';
import type { Product } from '../types/product';

const defaultConfig = {
  baseURL: 'https://fakestoreapi.com',
  timeout: 10000,
} as const;

function createClient(baseURL: string = defaultConfig.baseURL): AxiosInstance {
  const client = axios.create({
    baseURL,
    timeout: defaultConfig.timeout,
  });

  client.interceptors.response.use(
    (response) => response,
    (error: AxiosError<{ message?: string }>) => {
      // Network failures have no response object — surface a friendly message.
      if (!error.response) {
        return Promise.reject(
          new Error('Network error. Please check your connection and try again.'),
        );
      }

      if (error.response.status === 429) {
        return Promise.reject(
          new Error('Too many requests. Please try again later.'),
        );
      }

      const message =
        typeof error.response.data?.message === 'string'
          ? error.response.data.message
          : 'An unexpected error occurred';
      return Promise.reject(new Error(message));
    },
  );

  return client;
}

let apiClient: AxiosInstance = createClient();

export function setBaseURL(url: string) {
  apiClient = createClient(url);
}

/**
 * Request deduplication + short-lived cache.
 *
 * - Concurrent identical GETs share one network request (StrictMode
 *   double-invocation and parallel hooks no longer duplicate traffic).
 * - Successful responses are cached briefly to avoid refetching the same
 *   data when pages remount. Failures are never cached, so Retry always
 *   performs a real request.
 */
const CACHE_TTL_MS = 60_000;
const cache = new Map<string, { data: unknown; expires: number }>();
const inflight = new Map<string, Promise<unknown>>();

async function cachedGet<T>(url: string): Promise<T> {
  const hit = cache.get(url);
  if (hit && hit.expires > Date.now()) {
    return hit.data as T;
  }

  const pending = inflight.get(url);
  if (pending) {
    return pending as Promise<T>;
  }

  const request = apiClient
    .get<T>(url)
    .then((response) => {
      cache.set(url, {
        data: response.data,
        expires: Date.now() + CACHE_TTL_MS,
      });
      return response.data;
    })
    .finally(() => {
      inflight.delete(url);
    });

  inflight.set(url, request);
  return request as Promise<T>;
}

export async function getProducts(): Promise<Product[]> {
  return cachedGet<Product[]>('/products');
}

export async function getProductById(id: number): Promise<Product> {
  return cachedGet<Product>(`/products/${id}`);
}

export async function getCategories(): Promise<string[]> {
  return cachedGet<string[]>('/products/categories');
}

export async function getProductsByCategory(
  category: string,
): Promise<Product[]> {
  return cachedGet<Product[]>(`/products/category/${encodeURIComponent(category)}`);
}

export { apiClient };