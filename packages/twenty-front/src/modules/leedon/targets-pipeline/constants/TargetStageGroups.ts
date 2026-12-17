import { type TargetStageGroup } from '@/leedon/targets-pipeline/types/TargetStageGroup';

// Stage option values; a stage missing here lands in an "Other" group
export const TARGET_STAGE_GROUPS: TargetStageGroup[] = [
  {
    key: 'leads',
    label: 'Leads',
    stages: ['PLATFORM_LEADS', 'ADD_ON_LEADS'],
  },
  {
    key: 'active',
    label: 'Active',
    stages: [
      'TEASER_FIRST_LOOK',
      'NDA',
      'CIM_REVIEW',
      'PRE_IOI_DILIGENCE',
      'IOI',
      'MANAGEMENT_PRESENTATION',
      'LOI',
      'CONFIRMATORY_DILIGENCE',
    ],
  },
  {
    key: 'onHold',
    label: 'On hold',
    stages: [
      'PIPELINE_HOLD',
      'HOLD_OUT_OF_PIPELINE',
      'PIPELINE_BACKBURNER',
      'EXCLUDED_CHECK_BACK',
    ],
  },
  {
    key: 'deadLost',
    label: 'Dead / lost',
    stages: ['DEAD', 'TURN_DOWN', 'OUT_BIDED_NOT_CLOSED'],
  },
  {
    key: 'closed',
    label: 'Closed',
    stages: ['CLOSED'],
  },
];
