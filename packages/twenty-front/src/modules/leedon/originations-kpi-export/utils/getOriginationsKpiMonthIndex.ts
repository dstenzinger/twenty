import { ORIGINATIONS_KPI_TEMPLATE_LAYOUT } from '@/leedon/originations-kpi-export/constants/OriginationsKpiTemplateLayout';

// Month offset from the template's first month (Mar-25 = 0), read from a YYYY-MM-DD date.
export const getOriginationsKpiMonthIndex = (isoDate: string) => {
  const year = Number(isoDate.slice(0, 4));
  const month = Number(isoDate.slice(5, 7));

  return (
    (year - ORIGINATIONS_KPI_TEMPLATE_LAYOUT.firstMonthYear) * 12 +
    month -
    ORIGINATIONS_KPI_TEMPLATE_LAYOUT.firstMonthNumber
  );
};
