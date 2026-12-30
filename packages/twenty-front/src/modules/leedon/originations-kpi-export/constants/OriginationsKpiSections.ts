import { type OriginationsKpiMilestoneType } from '@/leedon/originations-kpi-export/types/OriginationsKpiMilestoneType';

// Order matches the summary rows and chart series in the template.
export const ORIGINATIONS_KPI_SECTIONS: {
  milestoneType: OriginationsKpiMilestoneType;
  label: string;
}[] = [
  { milestoneType: 'NDA_SIGNED', label: 'Signed NDAs' },
  { milestoneType: 'IOI_SUBMITTED', label: 'IOIs Submitted' },
  { milestoneType: 'LOI_SUBMITTED', label: 'LOIs Submitted' },
  { milestoneType: 'LOI_SIGNED', label: 'LOIs Signed' },
  { milestoneType: 'DEAL_CLOSED', label: 'Deals Closed' },
];
