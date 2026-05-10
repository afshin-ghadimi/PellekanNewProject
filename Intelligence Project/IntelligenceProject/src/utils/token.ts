function decodeBase64Url(base64Url: string) {
  try {
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const normalized = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
    return atob(normalized);
  } catch {
    return null;
  }
}

function getTokenPayload(token: string): Record<string, unknown> | null {
  const parts = token.split(".");
  if (parts.length < 2) {
    return null;
  }
  const decoded = decodeBase64Url(parts[1]);
  if (!decoded) {
    return null;
  }

  try {
    return JSON.parse(decoded) as Record<string, unknown>;
  } catch {
    return null;
  }
}

export function isTokenExpired(token: string) {
  const payload = getTokenPayload(token);
  const exp = typeof payload?.exp === "number" ? payload.exp : undefined;
  if (!exp) {
    return false;
  }
  const now = Math.floor(Date.now() / 1000);
  return exp <= now;
}

export function getUserIdFromToken() {
  const token = localStorage.getItem("auth_token");
  if (!token) {
    return null;
  }

  const payload = getTokenPayload(token);
  if (!payload) {
    return null;
  }

  const userId =
    payload.sub ??
    payload.nameid ??
    payload.userId ??
    payload.UserId ??
    payload["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier"];

  return typeof userId === "string" && userId.trim() ? userId : null;
}

export function clearAuthStorage() {
  localStorage.removeItem("auth_token");
  localStorage.removeItem("grade_id");
  localStorage.removeItem("gradeId");
}
