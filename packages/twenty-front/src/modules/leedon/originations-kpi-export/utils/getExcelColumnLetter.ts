export const getExcelColumnLetter = (columnNumber: number) => {
  let letters = '';
  let remaining = columnNumber;

  while (remaining > 0) {
    const offset = (remaining - 1) % 26;

    letters = String.fromCharCode(65 + offset) + letters;
    remaining = Math.floor((remaining - 1) / 26);
  }

  return letters;
};
