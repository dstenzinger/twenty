import { type TargetsSourceOption } from '@/leedon/targets-pipeline/types/TargetsSourceOption';

// null means no filter on that field; '' inside a list means "not set"
export type TargetsPipelineSelection = {
  stages: string[] | null;
  statuses: string[] | null;
  leadTypes: string[] | null;
  source: TargetsSourceOption;
};

export type TargetsPipelineFacet = 'stage' | 'status' | 'leadType' | 'source';
