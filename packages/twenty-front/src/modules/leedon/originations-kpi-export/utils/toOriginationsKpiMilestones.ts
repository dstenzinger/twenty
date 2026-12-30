import { isNonEmptyString } from '@sniptt/guards';
import { isDefined } from 'twenty-shared/utils';

import { ORIGINATIONS_KPI_SECTIONS } from '@/leedon/originations-kpi-export/constants/OriginationsKpiSections';
import { type OriginationsKpiMilestone } from '@/leedon/originations-kpi-export/types/OriginationsKpiMilestone';
import { type OriginationsKpiMilestoneType } from '@/leedon/originations-kpi-export/types/OriginationsKpiMilestoneType';

export type MilestoneExportRecord = {
  id: string;
  name?: string | null;
  milestoneType?: string | null;
  milestoneDate?: string | null;
  notes?: string | null;
  target?: { id: string; name?: string | null } | null;
};

const MILESTONE_TYPES = ORIGINATIONS_KPI_SECTIONS.map(
  ({ milestoneType }) => milestoneType,
);

// Milestone names read "<deal> - <stage>"; the workbook lists the deal only.
const MILESTONE_NAME_SUFFIX =
  / - (NDA Signed|IOI Submitted|LOI Submitted|LOI Signed|Deal Closed)$/;

// The 12.22.26 backfill tagged each note with its source row; the workbook doesn't need it.
const BACKFILL_NOTE_TAG =
  /(;\s*)?Backfilled from Originations KPIs [0-9.]+ \(row [0-9]+\)/g;

const isMilestoneType = (
  value: string | null | undefined,
): value is OriginationsKpiMilestoneType =>
  MILESTONE_TYPES.includes(value as OriginationsKpiMilestoneType);

export const toOriginationsKpiMilestones = (
  records: MilestoneExportRecord[],
): OriginationsKpiMilestone[] =>
  records.flatMap((record) => {
    if (
      !isMilestoneType(record.milestoneType) ||
      !isNonEmptyString(record.milestoneDate)
    ) {
      return [];
    }

    const targetName = record.target?.name;
    const dealName = isNonEmptyString(targetName)
      ? targetName
      : (record.name ?? '').replace(MILESTONE_NAME_SUFFIX, '').trim();

    return [
      {
        dealKey: isDefined(record.target) ? record.target.id : dealName,
        dealName,
        milestoneType: record.milestoneType,
        milestoneDate: record.milestoneDate.slice(0, 10),
        notes: (record.notes ?? '')
          .replace(BACKFILL_NOTE_TAG, '')
          .replace(/^[\s;]+|[\s;]+$/g, ''),
      },
    ];
  });
