import { styled } from '@linaria/react';
import { t } from '@lingui/core/macro';
import { useMemo } from 'react';
import { isDefined } from 'twenty-shared/utils';
import { themeCssVariables } from 'twenty-ui/theme';

import { TargetsPipelineChip } from '@/leedon/targets-pipeline/components/TargetsPipelineChip';
import { TargetsPipelineTile } from '@/leedon/targets-pipeline/components/TargetsPipelineTile';
import { TARGET_STAGE_GROUPS } from '@/leedon/targets-pipeline/constants/TargetStageGroups';
import { MILESTONE_WINDOW_IN_DAYS } from '@/leedon/targets-pipeline/constants/MilestoneWindowInDays';
import { PROPRIETARY_SOURCE_NAME } from '@/leedon/targets-pipeline/constants/ProprietarySourceName';
import {
  findTargetsPipelineFieldMetadataItems,
  TARGETS_PIPELINE_RECORD_LIMIT,
  type TargetsPipelineFieldMetadataItems,
  useTargetsPipelineData,
} from '@/leedon/targets-pipeline/hooks/useTargetsPipelineData';
import { type TargetsSourceOption } from '@/leedon/targets-pipeline/types/TargetsSourceOption';
import { computeTargetsPipelineSummary } from '@/leedon/targets-pipeline/utils/computeTargetsPipelineSummary';
import {
  countTargetsByValue,
  filterTargetsPipelineRecords,
} from '@/leedon/targets-pipeline/utils/filterTargetsPipelineRecords';
import { formatThousandsOfDollars } from '@/leedon/targets-pipeline/utils/formatThousandsOfDollars';
import {
  findStageGroupForStages,
  groupTargetStages,
} from '@/leedon/targets-pipeline/utils/groupTargetStages';
import { type FieldMetadataItemOption } from '@/object-metadata/types/FieldMetadataItem';
import { useRecordIndexContextOrThrow } from '@/object-record/record-index/contexts/RecordIndexContext';

const StyledBar = styled.div`
  border-bottom: 1px solid ${themeCssVariables.border.color.light};
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  gap: ${themeCssVariables.spacing[2]};
  padding: ${themeCssVariables.spacing[3]};
`;

const StyledRow = styled.div`
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: ${themeCssVariables.spacing[1]};
`;

const StyledRowGroup = styled.div`
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: ${themeCssVariables.spacing[1]};
  margin-right: ${themeCssVariables.spacing[4]};
`;

const StyledRowLabel = styled.span`
  color: ${themeCssVariables.font.color.tertiary};
  font-size: ${themeCssVariables.font.size.xs};
  font-weight: ${themeCssVariables.font.weight.medium};
  margin-right: ${themeCssVariables.spacing[1]};
  min-width: 56px;
`;

const StyledSubRow = styled(StyledRow)`
  margin-left: calc(56px + ${themeCssVariables.spacing[2]});
`;

const StyledTiles = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${themeCssVariables.spacing[2]};
  padding-top: ${themeCssVariables.spacing[1]};
`;

const StyledNote = styled.span`
  color: ${themeCssVariables.font.color.light};
  font-size: ${themeCssVariables.font.size.xs};
`;

const sortOptions = (options: FieldMetadataItemOption[] | null | undefined) =>
  [...(options ?? [])].sort(
    (first, second) => first.position - second.position,
  );

const getDotColor = (option: FieldMetadataItemOption) =>
  themeCssVariables.tag.text[option.color] ?? undefined;

const sumCounts = (counts: Record<string, number>, values: string[]) =>
  values.reduce((sum, value) => sum + (counts[value] ?? 0), 0);

type TargetsPipelineBarContentProps = {
  fieldMetadataItems: TargetsPipelineFieldMetadataItems;
};

const TargetsPipelineBarContent = ({
  fieldMetadataItems,
}: TargetsPipelineBarContentProps) => {
  const {
    records,
    isPartial,
    selection,
    proprietarySourceId,
    applyFacetChange,
  } = useTargetsPipelineData(fieldMetadataItems);

  const stageOptions = sortOptions(fieldMetadataItems.stage.options);
  const statusOptions = sortOptions(fieldMetadataItems.status.options);
  const leadTypeOptions = sortOptions(fieldMetadataItems.leadType.options);

  const stageGroups = groupTargetStages({
    stageGroups: TARGET_STAGE_GROUPS,
    stageValues: stageOptions.map((option) => option.value),
    otherGroupLabel: t`Other`,
  });

  const recordsFor = (
    ignoredFacet: 'stage' | 'status' | 'leadType' | 'source',
  ) =>
    filterTargetsPipelineRecords({
      records,
      selection,
      proprietarySourceId,
      ignoredFacet,
    });

  const stageFacetRecords = recordsFor('stage');
  const stageCounts = countTargetsByValue(
    stageFacetRecords,
    (record) => record.stage,
  );
  const statusFacetRecords = recordsFor('status');
  const statusCounts = countTargetsByValue(
    statusFacetRecords,
    (record) => record.status,
  );
  const leadTypeFacetRecords = recordsFor('leadType');
  const leadTypeCounts = countTargetsByValue(
    leadTypeFacetRecords,
    (record) => record.dealType,
  );
  const sourceFacetSummary = computeTargetsPipelineSummary({
    records: recordsFor('source'),
    stageGroups,
    proprietarySourceId,
    now: new Date(),
    milestoneWindowInDays: MILESTONE_WINDOW_IN_DAYS,
  });

  const shownRecords = filterTargetsPipelineRecords({
    records,
    selection,
    proprietarySourceId,
  });

  const summary = computeTargetsPipelineSummary({
    records: shownRecords,
    stageGroups,
    proprietarySourceId,
    now: new Date(),
    milestoneWindowInDays: MILESTONE_WINDOW_IN_DAYS,
  });

  const selectedStageGroup = findStageGroupForStages(
    stageGroups,
    selection.stages,
  );

  const labelForStage = (stage: string) =>
    stageOptions.find((option) => option.value === stage)?.label ?? stage;

  const selectStages = (stages: string[] | null) =>
    applyFacetChange({
      facet: 'stage',
      options: stages,
      optionLabels: (stages ?? []).map(labelForStage),
    });

  const isSingleStageSelected = (stage: string) =>
    selection.stages?.length === 1 && selection.stages[0] === stage;

  const selectSingleOption = (
    facet: 'status' | 'leadType',
    options: FieldMetadataItemOption[],
    value: string | null,
  ) => {
    const currentOptions =
      facet === 'status' ? selection.statuses : selection.leadTypes;
    const isAlreadySelected =
      value !== null &&
      currentOptions?.length === 1 &&
      currentOptions[0] === value;
    const nextOptions = value === null || isAlreadySelected ? null : [value];

    applyFacetChange({
      facet,
      options: nextOptions,
      optionLabels: (nextOptions ?? []).map(
        (optionValue) =>
          options.find((option) => option.value === optionValue)?.label ??
          t`Not set`,
      ),
    });
  };

  const isOptionSelected = (options: string[] | null, value: string) =>
    options?.length === 1 && options[0] === value;

  const selectSource = (sourceOption: TargetsSourceOption) =>
    applyFacetChange({
      facet: 'source',
      sourceOption:
        selection.source === sourceOption && sourceOption !== 'all'
          ? 'all'
          : sourceOption,
    });

  const proprietaryShare =
    summary.targetCount > 0
      ? Math.round((100 * summary.proprietaryCount) / summary.targetCount)
      : 0;

  return (
    <StyledBar data-testid="targets-pipeline-bar">
      <StyledRow>
        <StyledRowLabel>{t`Stage`}</StyledRowLabel>
        <TargetsPipelineChip
          label={t`All`}
          count={stageFacetRecords.length}
          isSelected={selection.stages === null}
          onClick={() => selectStages(null)}
        />
        {stageGroups.map((group) => (
          <TargetsPipelineChip
            key={group.key}
            label={group.label}
            count={sumCounts(stageCounts, group.stages)}
            isSelected={selectedStageGroup?.key === group.key}
            onClick={() =>
              selectStages(
                selectedStageGroup?.key === group.key &&
                  selection.stages?.length === group.stages.length
                  ? null
                  : group.stages,
              )
            }
          />
        ))}
      </StyledRow>

      {isDefined(selectedStageGroup) &&
        selectedStageGroup.stages.length > 1 && (
          <StyledSubRow>
            {selectedStageGroup.stages.map((stage) => {
              const stageOption = stageOptions.find(
                (option) => option.value === stage,
              );

              return (
                <TargetsPipelineChip
                  key={stage}
                  label={labelForStage(stage)}
                  count={stageCounts[stage] ?? 0}
                  dotColor={
                    isDefined(stageOption)
                      ? getDotColor(stageOption)
                      : undefined
                  }
                  isSelected={isSingleStageSelected(stage)}
                  onClick={() =>
                    selectStages(
                      isSingleStageSelected(stage)
                        ? selectedStageGroup.stages
                        : [stage],
                    )
                  }
                />
              );
            })}
          </StyledSubRow>
        )}

      <StyledRow>
        <StyledRowLabel>{t`Status`}</StyledRowLabel>
        <TargetsPipelineChip
          label={t`All`}
          count={statusFacetRecords.length}
          isSelected={selection.statuses === null}
          onClick={() => selectSingleOption('status', statusOptions, null)}
        />
        {statusOptions.map((option) => (
          <TargetsPipelineChip
            key={option.value}
            label={option.label}
            count={statusCounts[option.value] ?? 0}
            dotColor={getDotColor(option)}
            isSelected={isOptionSelected(selection.statuses, option.value)}
            onClick={() =>
              selectSingleOption('status', statusOptions, option.value)
            }
          />
        ))}
        <TargetsPipelineChip
          label={t`Not set`}
          count={statusCounts[''] ?? 0}
          isSelected={isOptionSelected(selection.statuses, '')}
          onClick={() => selectSingleOption('status', statusOptions, '')}
        />
      </StyledRow>

      <StyledRow>
        <StyledRowGroup>
          <StyledRowLabel>{t`Lead type`}</StyledRowLabel>
          <TargetsPipelineChip
            label={t`All`}
            count={leadTypeFacetRecords.length}
            isSelected={selection.leadTypes === null}
            onClick={() =>
              selectSingleOption('leadType', leadTypeOptions, null)
            }
          />
          {leadTypeOptions.map((option) => (
            <TargetsPipelineChip
              key={option.value}
              label={option.label}
              count={leadTypeCounts[option.value] ?? 0}
              dotColor={getDotColor(option)}
              isSelected={isOptionSelected(selection.leadTypes, option.value)}
              onClick={() =>
                selectSingleOption('leadType', leadTypeOptions, option.value)
              }
            />
          ))}
          <TargetsPipelineChip
            label={t`Not set`}
            count={leadTypeCounts[''] ?? 0}
            isSelected={isOptionSelected(selection.leadTypes, '')}
            onClick={() => selectSingleOption('leadType', leadTypeOptions, '')}
          />
        </StyledRowGroup>

        {isDefined(proprietarySourceId) && (
          <StyledRowGroup>
            <StyledRowLabel>{t`Source`}</StyledRowLabel>
            <TargetsPipelineChip
              label={t`All`}
              count={sourceFacetSummary.targetCount}
              isSelected={selection.source === 'all'}
              onClick={() => selectSource('all')}
            />
            <TargetsPipelineChip
              label={t`Proprietary`}
              count={sourceFacetSummary.proprietaryCount}
              isSelected={selection.source === 'proprietary'}
              onClick={() => selectSource('proprietary')}
            />
            <TargetsPipelineChip
              label={t`Intermediated`}
              count={sourceFacetSummary.intermediatedCount}
              isSelected={selection.source === 'intermediated'}
              onClick={() => selectSource('intermediated')}
            />
            <TargetsPipelineChip
              label={t`No source`}
              count={sourceFacetSummary.noSourceCount}
              isSelected={selection.source === 'none'}
              onClick={() => selectSource('none')}
            />
          </StyledRowGroup>
        )}
      </StyledRow>

      <StyledTiles>
        <TargetsPipelineTile
          label={t`Targets`}
          value={summary.targetCount.toLocaleString()}
        />
        <TargetsPipelineTile
          label={t`Total EBITDA`}
          value={formatThousandsOfDollars(summary.ebitda.total)}
          hint={t`${summary.ebitda.filledCount} of ${summary.targetCount} filled in`}
        />
        <TargetsPipelineTile
          label={t`Total revenue`}
          value={formatThousandsOfDollars(summary.revenue.total)}
          hint={t`${summary.revenue.filledCount} of ${summary.targetCount} filled in`}
        />
        {isDefined(proprietarySourceId) && (
          <>
            <TargetsPipelineTile
              label={t`Proprietary`}
              value={summary.proprietaryCount.toLocaleString()}
              hint={t`${proprietaryShare}% · source is ${PROPRIETARY_SOURCE_NAME}`}
              isSelected={selection.source === 'proprietary'}
              onClick={() => selectSource('proprietary')}
            />
            <TargetsPipelineTile
              label={t`Intermediated`}
              value={summary.intermediatedCount.toLocaleString()}
              hint={t`Through a banker or broker`}
              isSelected={selection.source === 'intermediated'}
              onClick={() => selectSource('intermediated')}
            />
          </>
        )}
        <TargetsPipelineTile
          label={t`Milestones next ${MILESTONE_WINDOW_IN_DAYS} days`}
          value={summary.upcomingMilestoneCount.toLocaleString()}
        />
        <TargetsPipelineTile
          label={t`Past milestones`}
          value={summary.overdueActiveMilestoneCount.toLocaleString()}
          hint={t`Active deals, date gone by`}
          isAlert={summary.overdueActiveMilestoneCount > 0}
        />
      </StyledTiles>

      {isPartial && (
        <StyledNote>
          {t`Counts cover the first ${TARGETS_PIPELINE_RECORD_LIMIT} targets.`}
        </StyledNote>
      )}
    </StyledBar>
  );
};

// Renders nothing when the Target object lacks one of the fields it needs
export const TargetsPipelineBar = () => {
  const { objectMetadataItem } = useRecordIndexContextOrThrow();

  const fieldMetadataItems = useMemo(
    () => findTargetsPipelineFieldMetadataItems(objectMetadataItem.fields),
    [objectMetadataItem.fields],
  );

  if (!isDefined(fieldMetadataItems)) {
    return null;
  }

  return <TargetsPipelineBarContent fieldMetadataItems={fieldMetadataItems} />;
};
