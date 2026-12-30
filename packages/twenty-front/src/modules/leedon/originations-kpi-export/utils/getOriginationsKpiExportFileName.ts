// Matches the workbook's own naming, e.g. "Originations KPIs - Live Updated 12.30.26.xlsx".
export const getOriginationsKpiExportFileName = (date: Date) =>
  `Originations KPIs - Live Updated ${date.getMonth() + 1}.${date.getDate()}.${String(
    date.getFullYear(),
  ).slice(2)}.xlsx`;
