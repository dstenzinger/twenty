import { type TargetStageGroup } from '@/leedon/targets-pipeline/types/TargetStageGroup';

// Adds the stages no group mentions, so a stage created later still shows up
export const groupTargetStages = ({
  stageGroups,
  stageValues,
  otherGroupLabel,
}: {
  stageGroups: TargetStageGroup[];
  stageValues: string[];
  otherGroupLabel: string;
}): TargetStageGroup[] => {
  const groupedStages = new Set(stageGroups.flatMap((group) => group.stages));

  const ungroupedStages = stageValues.filter(
    (stageValue) => !groupedStages.has(stageValue),
  );

  const knownGroups = stageGroups.map((group) => ({
    ...group,
    stages: group.stages.filter((stage) => stageValues.includes(stage)),
  }));

  return ungroupedStages.length > 0
    ? [
        ...knownGroups,
        { key: 'other', label: otherGroupLabel, stages: ungroupedStages },
      ]
    : knownGroups;
};

export const findStageGroupForStages = (
  stageGroups: TargetStageGroup[],
  stages: string[] | null,
) => {
  if (stages === null || stages.length === 0) {
    return undefined;
  }

  const exactGroup = stageGroups.find(
    (group) =>
      group.stages.length === stages.length &&
      group.stages.every((stage) => stages.includes(stage)),
  );

  if (exactGroup !== undefined) {
    return exactGroup;
  }

  // A single stage keeps its group open so its neighbours stay one click away
  return stages.length === 1
    ? stageGroups.find((group) => group.stages.includes(stages[0]))
    : undefined;
};
