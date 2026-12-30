import { type OriginationsKpiMilestoneType } from '@/leedon/originations-kpi-export/types/OriginationsKpiMilestoneType';

export type OriginationsKpiMilestone = {
  dealKey: string;
  dealName: string;
  milestoneType: OriginationsKpiMilestoneType;
  milestoneDate: string;
  notes: string;
};
