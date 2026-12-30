// Mirrors public/leedon/originations-kpis-template.xlsx; change both together.
export const ORIGINATIONS_KPI_TEMPLATE_LAYOUT = {
  templateUrl: '/leedon/originations-kpis-template.xlsx',
  sheetName: 'KPI Summary',
  firstMonthYear: 2025,
  firstMonthNumber: 3,
  firstMonthColumn: 4,
  monthCount: 70,
  minimumLastMonthIndex: 20,
  notesColumn: 76,
  dealNameColumn: 3,
  summaryFirstRow: 32,
  sampleHeaderRow: 39,
  sampleDataRow: 40,
  sampleSpacerRow: 41,
  firstDetailRow: 39,
} as const;
