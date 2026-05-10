const decodeBase64Url = (value: string) => {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized + "=".repeat((4 - (normalized.length % 4)) % 4);
  return atob(padded);
};

export const isTokenExpired = (token: string) => {
  try {
    const parts = token.split(".");
    if (parts.length < 2) {
      return true;
    }

    const payloadJson = decodeBase64Url(parts[1]);
    const payload = JSON.parse(payloadJson) as { exp?: number };
    if (typeof payload.exp !== "number") {
      return true;
    }

    const nowInSeconds = Math.floor(Date.now() / 1000);
    return payload.exp <= nowInSeconds;
  } catch {
    return true;
  }
};

export const clearAuthStorage = () => {
  localStorage.removeItem("auth_token");
  localStorage.removeItem("grade_id");
  localStorage.removeItem("gradeId");
  localStorage.removeItem("selected_subject_course_id");
  localStorage.removeItem("selected_subject_title");
  localStorage.removeItem("selected_subject_exam_list");
};

const NAME_IDENTIFIER_CLAIM =
  "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier";

const getUserIdFromPayload = (payload: Record<string, unknown>): string | null => {
  const claimKeys = [
    "sub",
    "userId",
    "UserId",
    "nameIdentifier",
    "nameid",
    NAME_IDENTIFIER_CLAIM,
  ];

  for (const key of claimKeys) {
    const value = payload[key];
    if (typeof value === "string" && value.trim()) {
      return value.trim();
    }
  }

  return null;
};

export const getUserIdFromToken = (): string | null => {
  if (typeof window === "undefined") {
    return null;
  }

  const token = localStorage.getItem("auth_token");
  if (!token) {
    return null;
  }

  try {
    const parts = token.split(".");
    if (parts.length < 2) {
      return null;
    }

    const payload = JSON.parse(decodeBase64Url(parts[1])) as Record<string, unknown>;
    return getUserIdFromPayload(payload);
  } catch {
    return null;
  }
};
