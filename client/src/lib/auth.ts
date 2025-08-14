export function getAuthToken(): string | null {
  return localStorage.getItem("token");
}

export function setAuthHeader(headers: Record<string, string> = {}): Record<string, string> {
  const token = getAuthToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

export function isTokenExpired(token: string): boolean {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload.exp <= Date.now() / 1000;
  } catch {
    return true;
  }
}
