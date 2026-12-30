import { type OriginationsKpiMilestoneType } from '@/leedon/originations-kpi-export/types/OriginationsKpiMilestoneType';

export type OriginationsKpiDetailRow = {
  dealKey: string;
  dealName: string;
  monthIndexes: number[];
  notes: string[];
};

export type OriginationsKpiSectionRows = {
  milestoneType: OriginationsKpiMilestoneType;
  label: string;
  rows: OriginationsKpiDetailRow[];
};
