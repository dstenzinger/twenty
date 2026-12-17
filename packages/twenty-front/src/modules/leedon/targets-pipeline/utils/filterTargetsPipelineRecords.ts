import { type TargetsPipelineRecord } from '@/leedon/targets-pipeline/types/TargetsPipelineRecord';
import {
  type TargetsPipelineFacet,
  type TargetsPipelineSelection,
} from '@/leedon/targets-pipeline/types/TargetsPipelineSelection';
import { type TargetsSourceOption } from '@/leedon/targets-pipeline/types/TargetsSourceOption';
import { isDefined } from 'twenty-shared/utils';

const matchesOptions = (value: string | null, options: string[] | null) =>
  options === null || options.includes(value ?? '');

export const matchesSourceOption = ({
  sourceId,
  sourceOption,
  proprietarySourceId,
}: {
  sourceId: string | null;
  sourceOption: TargetsSourceOption;
  proprietarySourceId: string | undefined;
}) => {
  switch (sourceOption) {
    case 'all':
      return true;
    case 'none':
      return !isDefined(sourceId);
    case 'proprietary':
      return isDefined(sourceId) && sourceId === proprietarySourceId;
    case 'intermediated':
      return isDefined(sourceId) && sourceId !== proprietarySourceId;
  }
};

// Counts for one facet ignore that facet's own choice, so every chip in a row
// shows how many targets picking it would give
export const filterTargetsPipelineRecords = ({
  records,
  selection,
  proprietarySourceId,
  ignoredFacet,
}: {
  records: TargetsPipelineRecord[];
  selection: TargetsPipelineSelection;
  proprietarySourceId: string | undefined;
  ignoredFacet?: TargetsPipelineFacet;
}) =>
  records.filter(
    (record) =>
      (ignoredFacet === 'stage' ||
        matchesOptions(record.stage, selection.stages)) &&
      (ignoredFacet === 'status' ||
        matchesOptions(record.status, selection.statuses)) &&
      (ignoredFacet === 'leadType' ||
        matchesOptions(record.dealType, selection.leadTypes)) &&
      (ignoredFacet === 'source' ||
        matchesSourceOption({
          sourceId: record.sourceId,
          sourceOption: selection.source,
          proprietarySourceId,
        })),
  );

export const countTargetsByValue = (
  records: TargetsPipelineRecord[],
  getValue: (record: TargetsPipelineRecord) => string | null,
) =>
  records.reduce<Record<string, number>>((counts, record) => {
    const value = getValue(record) ?? '';

    counts[value] = (counts[value] ?? 0) + 1;

    return counts;
  }, {});
