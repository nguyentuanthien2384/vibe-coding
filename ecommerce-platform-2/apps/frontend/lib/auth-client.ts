import { cookies } from 'next/headers';

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api/v1';

export async function getAccessToken() {
  const cookieStore = await cookies();
  return cookieStore.get('accessToken')?.value;
}

export async function getRefreshToken() {
  const cookieStore = await cookies();
  return cookieStore.get('refreshToken')?.value;
}

/**
 * Server-side fetch utility to call Backend API with automatic Token Refresh
 */
export async function fetchWithAuth(path: string, options: RequestInit = {}) {
  let accessToken = await getAccessToken();

  const headers = new Headers(options.headers);
  if (accessToken) {
    headers.set('Authorization', `Bearer ${accessToken}`);
  }

  let response = await fetch(`${BACKEND_URL}${path}`, {
    ...options,
    headers,
  });

  // If 401 Unauthorized, try to refresh token
  if (response.status === 401) {
    const refreshToken = await getRefreshToken();
    console.log('Frontend: 401 detected. Refresh token present:', !!refreshToken);
    
    if (refreshToken) {
      console.log('Frontend: Attempting to refresh token via backend...');
      
      const refreshResponse = await fetch(`${BACKEND_URL}/auth/refresh`, {
        method: 'POST',
        headers: {
          'Cookie': `refreshToken=${refreshToken}`,
          'Content-Type': 'application/json',
        },
      });

      console.log('Frontend: Refresh response status:', refreshResponse.status);

      if (refreshResponse.ok) {
        const data = await refreshResponse.json();
        const newAccessToken = data.data.accessToken;
        
        // Update cookies in Next.js
        const cookieStore = await cookies();
        cookieStore.set('accessToken', newAccessToken, {
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'lax',
          path: '/',
          maxAge: 15 * 60, // 15 minutes matching JWT TTL
        });

        // Extract and update refreshToken from backend response
        // Use getSetCookie if available, otherwise fallback to get('set-cookie')
        let setCookies: string[] = [];
        if (typeof (refreshResponse.headers as any).getSetCookie === 'function') {
          setCookies = (refreshResponse.headers as any).getSetCookie();
        } else {
          const sc = refreshResponse.headers.get('set-cookie');
          if (sc) setCookies = [sc];
        }

        if (setCookies.length > 0) {
          const refreshTokenCookie = setCookies.find(c => c.includes('refreshToken='));
          if (refreshTokenCookie) {
            const value = refreshTokenCookie.split(';')[0].split('=')[1];
            cookieStore.set('refreshToken', value, {
              httpOnly: true,
              secure: process.env.NODE_ENV === 'production',
              sameSite: 'lax',
              path: '/',
              maxAge: 7 * 24 * 60 * 60,
            });
          }
        }

        // Retry the original request with new access token
        console.log('Frontend: Refresh successful, retrying original request...');
        headers.set('Authorization', `Bearer ${newAccessToken}`);
        response = await fetch(`${BACKEND_URL}${path}`, {
          ...options,
          headers,
        });
      } else {
        const errorData = await refreshResponse.json().catch(() => ({}));
        console.error('Frontend: Refresh Token failed. Status:', refreshResponse.status, 'Data:', errorData);
        // Optional: Clear cookies if refresh fails
        const cookieStore = await cookies();
        cookieStore.delete('accessToken');
        cookieStore.delete('refreshToken');
      }
    }
  }

  return response;
}
