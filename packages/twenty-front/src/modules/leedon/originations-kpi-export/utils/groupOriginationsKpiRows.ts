import { isDefined } from 'twenty-shared/utils';

import { ORIGINATIONS_KPI_SECTIONS } from '@/leedon/originations-kpi-export/constants/OriginationsKpiSections';
import { ORIGINATIONS_KPI_TEMPLATE_LAYOUT } from '@/leedon/originations-kpi-export/constants/OriginationsKpiTemplateLayout';
import { type OriginationsKpiMilestone } from '@/leedon/originations-kpi-export/types/OriginationsKpiMilestone';
import {
  type OriginationsKpiDetailRow,
  type OriginationsKpiSectionRows,
} from '@/leedon/originations-kpi-export/types/OriginationsKpiSectionRows';
import { getOriginationsKpiMonthIndex } from '@/leedon/originations-kpi-export/utils/getOriginationsKpiMonthIndex';

export type GroupedOriginationsKpiRows = {
  sections: OriginationsKpiSectionRows[];
  lastMonthIndex: number;
  outOfRangeCount: number;
};

export const groupOriginationsKpiRows = ({
  milestones,
  asOfIsoDate,
}: {
  milestones: OriginationsKpiMilestone[];
  asOfIsoDate: string;
}): GroupedOriginationsKpiRows => {
  const { monthCount, minimumLastMonthIndex } =
    ORIGINATIONS_KPI_TEMPLATE_LAYOUT;
  let lastMonthIndex = Math.max(
    minimumLastMonthIndex,
    getOriginationsKpiMonthIndex(asOfIsoDate),
  );
  let outOfRangeCount = 0;

  const sortedMilestones = [...milestones].sort(
    (first, second) =>
      first.milestoneDate.localeCompare(second.milestoneDate) ||
      first.dealName.localeCompare(second.dealName),
  );

  const sections = ORIGINATIONS_KPI_SECTIONS.map(({ milestoneType, label }) => {
    const rows: OriginationsKpiDetailRow[] = [];

    for (const milestone of sortedMilestones) {
      if (milestone.milestoneType !== milestoneType) {
        continue;
      }

      const monthIndex = getOriginationsKpiMonthIndex(milestone.milestoneDate);

      if (monthIndex < 0 || monthIndex >= monthCount) {
        outOfRangeCount++;
        continue;
      }

      lastMonthIndex = Math.max(lastMonthIndex, monthIndex);

      // The summary COUNTIFS counts cells, so a second hit in a month the deal's row
      // already has goes on its own row to keep the count right.
      const existingRow = rows.find(
        (row) =>
          row.dealKey === milestone.dealKey &&
          !row.monthIndexes.includes(monthIndex),
      );
      const row = existingRow ?? {
        dealKey: milestone.dealKey,
        dealName: milestone.dealName,
        monthIndexes: [],
        notes: [],
      };

      if (!isDefined(existingRow)) {
        rows.push(row);
      }

      row.monthIndexes.push(monthIndex);

      if (milestone.notes !== '' && !row.notes.includes(milestone.notes)) {
        row.notes.push(milestone.notes);
      }
    }

    return { milestoneType, label, rows };
  });

  return {
    sections,
    lastMonthIndex: Math.min(lastMonthIndex, monthCount - 1),
    outOfRangeCount,
  };
};
