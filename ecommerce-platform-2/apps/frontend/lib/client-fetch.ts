/**
 * Client-side fetch utility for Next.js Client Components.
 * Deduplicates concurrent 401 refresh calls via a shared promise mutex.
 */
let refreshPromise: Promise<boolean> | null = null;

async function refreshAccessToken(): Promise<boolean> {
  if (!refreshPromise) {
    refreshPromise = fetch('/api/auth/refresh', {
      method: 'POST',
      credentials: 'include',
    })
      .then((res) => res.ok)
      .catch(() => false)
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

export async function clientFetch(url: string, options: RequestInit = {}) {
  const fetchOptions: RequestInit = {
    ...options,
    credentials: 'include',
  };
  let response = await fetch(url, fetchOptions);

  // Skip refresh loop for Next.js auth proxy endpoints
  const isAuthProxyRoute = url.startsWith('/api/auth/');

  if (response.status === 401 && !isAuthProxyRoute) {
    const refreshed = await refreshAccessToken();
    if (refreshed) {
      response = await fetch(url, fetchOptions);
    }
  }

  return response;
}
