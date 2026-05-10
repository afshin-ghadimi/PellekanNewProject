const jamBandGradeIds = new Set([1, 3, 5]);
const gradeStorageKeys = ["grade_id", "gradeId"];

const parseGradeId = (value: string | null): number | null => {
  if (!value) {
    return null;
  }
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) ? parsed : null;
};

const readGradeIdFromStorage = (): number | null => {
  if (typeof window === "undefined") {
    return null;
  }
  for (const key of gradeStorageKeys) {
    const value = window.localStorage.getItem(key);
    const gradeId = parseGradeId(value);
    if (gradeId !== null) {
      return gradeId;
    }
  }
  return null;
};

export const getStoredGradeId = (): number | null => readGradeIdFromStorage();

export const isJamBandGrade = (gradeId?: number | null): boolean =>
  gradeId !== null && gradeId !== undefined && jamBandGradeIds.has(gradeId);

export const getProgramWord = (gradeId?: number | null): string =>
  isJamBandGrade(gradeId) ? "زرد" : "نوروز";

export const getProgramBrandSuffix = (gradeId?: number | null): string =>
  isJamBandGrade(gradeId) ? "زرد" : "نوروزی";

export const getActiveProgramWord = (): string =>
  getProgramWord(getStoredGradeId());

export const getActiveProgramBrandSuffix = (): string =>
  getProgramBrandSuffix(getStoredGradeId());
