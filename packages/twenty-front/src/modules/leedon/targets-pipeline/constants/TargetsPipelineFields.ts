// Field names on the Target (opportunity) object that the pipeline bar reads
export const TARGETS_PIPELINE_FIELDS = {
  stage: 'stage',
  status: 'status',
  leadType: 'dealType',
  source: 'source',
  ebitda: 'ebitda',
  revenue: 'revenue',
  milestoneDate: 'closeDate',
} as const;
