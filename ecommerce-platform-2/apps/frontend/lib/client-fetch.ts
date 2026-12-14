/**
 * Client-side fetch utility for Next.js Client Components.
 * It handles automatic token refresh by calling the Next.js API route /api/auth/refresh.
 */
export async function clientFetch(url: string, options: RequestInit = {}) {
  const fetchOptions: RequestInit = {
    ...options,
    credentials: 'include',
  };
  let response = await fetch(url, fetchOptions);

  // If 401 Unauthorized, it might be that the access token cookie is expired.
  // We try to call our Next.js /api/auth/refresh route.
  if (response.status === 401) {
    console.log('Client: Access token expired, attempting refresh...');
    
    const refreshRes = await fetch('/api/auth/refresh', {
      method: 'POST',
    });

    if (refreshRes.ok) {
      console.log('Client: Refresh successful, retrying original request...');
      // Retry the original request. The cookies should have been updated by /api/auth/refresh.
      response = await fetch(url, fetchOptions);
    } else {
      console.error('Client: Refresh failed, redirecting to login or clearing state.');
      // You could trigger a logout here or redirect to login page
      // window.location.href = '/login';
    }
  }

  return response;
}
