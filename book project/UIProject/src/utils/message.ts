export const safeMessage = (message: string | null | undefined, fallback: string): string => {
  const normalized = (message ?? "").replace(/\s+/g, " ").trim();

  if (!normalized) {
    return fallback;
  }

  if (/^\?+$/.test(normalized) || normalized.includes("???") || normalized.includes("�")) {
    return fallback;
  }

  return normalized;
};
