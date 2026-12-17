import { ACTIVE_STAGE_GROUP_KEY } from '@/leedon/targets-pipeline/constants/ActiveStageGroupKey';
import { type TargetStageGroup } from '@/leedon/targets-pipeline/types/TargetStageGroup';
import { type TargetsPipelineRecord } from '@/leedon/targets-pipeline/types/TargetsPipelineRecord';
import { matchesSourceOption } from '@/leedon/targets-pipeline/utils/filterTargetsPipelineRecords';
import { isDefined } from 'twenty-shared/utils';

const DAY_IN_MS = 24 * 60 * 60 * 1000;

const sumNumbers = (values: (number | null)[]) => {
  const definedValues = values.filter(isDefined);

  return {
    total: definedValues.reduce((sum, value) => sum + value, 0),
    filledCount: definedValues.length,
  };
};

export const computeTargetsPipelineSummary = ({
  records,
  stageGroups,
  proprietarySourceId,
  now,
  milestoneWindowInDays,
}: {
  records: TargetsPipelineRecord[];
  stageGroups: TargetStageGroup[];
  proprietarySourceId: string | undefined;
  now: Date;
  milestoneWindowInDays: number;
}) => {
  const activeStages =
    stageGroups.find((group) => group.key === ACTIVE_STAGE_GROUP_KEY)?.stages ??
    [];

  const startOfToday = new Date(now);
  startOfToday.setHours(0, 0, 0, 0);

  const windowEnd =
    startOfToday.getTime() + (milestoneWindowInDays + 1) * DAY_IN_MS;

  const milestoneTimes = records.map((record) => ({
    record,
    time: isDefined(record.closeDate)
      ? new Date(record.closeDate).getTime()
      : undefined,
  }));

  const countSource = (
    sourceOption: 'proprietary' | 'intermediated' | 'none',
  ) =>
    records.filter((record) =>
      matchesSourceOption({
        sourceId: record.sourceId,
        sourceOption,
        proprietarySourceId,
      }),
    ).length;

  return {
    targetCount: records.length,
    ebitda: sumNumbers(records.map((record) => record.ebitda)),
    revenue: sumNumbers(records.map((record) => record.revenue)),
    proprietaryCount: countSource('proprietary'),
    intermediatedCount: countSource('intermediated'),
    noSourceCount: countSource('none'),
    upcomingMilestoneCount: milestoneTimes.filter(
      ({ time }) =>
        isDefined(time) && time >= startOfToday.getTime() && time < windowEnd,
    ).length,
    // Active deals whose milestone date went by without being moved
    overdueActiveMilestoneCount: milestoneTimes.filter(
      ({ record, time }) =>
        isDefined(time) &&
        time < startOfToday.getTime() &&
        activeStages.includes(record.stage ?? ''),
    ).length,
  };
};

export type TargetsPipelineSummary = ReturnType<
  typeof computeTargetsPipelineSummary
>;
