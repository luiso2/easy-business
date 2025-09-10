// Utility for making authenticated API requests
export async function apiFetch(
  url: string,
  options: RequestInit = {}
): Promise<Response> {
  // Get the auth token from cookies (Next.js automatically includes cookies in same-origin requests)
  const defaultOptions: RequestInit = {
    credentials: 'same-origin', // Include cookies in the request
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  };

  const response = await fetch(url, defaultOptions);

  // If we get a 401, redirect to login
  if (response.status === 401) {
    window.location.href = '/auth/login';
  }

  return response;
}

// Helper for GET requests
export async function apiGet(url: string) {
  return apiFetch(url, { method: 'GET' });
}

// Helper for POST requests
export async function apiPost(url: string, data?: any) {
  return apiFetch(url, {
    method: 'POST',
    body: data ? JSON.stringify(data) : undefined,
  });
}

// Helper for PUT requests
export async function apiPut(url: string, data?: any) {
  return apiFetch(url, {
    method: 'PUT',
    body: data ? JSON.stringify(data) : undefined,
  });
}

// Helper for DELETE requests
export async function apiDelete(url: string) {
  return apiFetch(url, { method: 'DELETE' });
}