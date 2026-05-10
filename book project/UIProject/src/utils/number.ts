const persianDigits = "۰۱۲۳۴۵۶۷۸۹";
const arabicDigits = "٠١٢٣٤٥٦٧٨٩";

export const toEnglishDigits = (value: string): string =>
  value.replace(/[۰-۹٠-٩]/g, (char) => {
    const persianIndex = persianDigits.indexOf(char);
    if (persianIndex >= 0) {
      return String(persianIndex);
    }

    const arabicIndex = arabicDigits.indexOf(char);
    return arabicIndex >= 0 ? String(arabicIndex) : char;
  });

export const toPersianDigits = (value: string | number): string =>
  String(value).replace(/[0-9]/g, (digit) => persianDigits[Number(digit)]);

export const toPersianText = (value: string | number): string =>
  String(value).replace(/[0-9]/g, (digit) => persianDigits[Number(digit)]);
