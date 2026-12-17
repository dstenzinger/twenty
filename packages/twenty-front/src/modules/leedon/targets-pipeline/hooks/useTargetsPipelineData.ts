import { useStore } from 'jotai';
import { type RecordGqlFields } from 'twenty-shared/types';
import { useCallback, useMemo } from 'react';
import {
  combineFilters,
  computeRecordGqlOperationFilter,
  isDefined,
  turnAnyFieldFilterIntoRecordGqlFilter,
} from 'twenty-shared/utils';

import { PROPRIETARY_SOURCE_NAME } from '@/leedon/targets-pipeline/constants/ProprietarySourceName';
import { TARGETS_PIPELINE_FIELDS } from '@/leedon/targets-pipeline/constants/TargetsPipelineFields';
import { type TargetsPipelineRecord } from '@/leedon/targets-pipeline/types/TargetsPipelineRecord';
import {
  applyTargetsPipelineFacetChange,
  getTargetsPipelineSelection,
  isTargetsPipelineRecordFilter,
  type TargetsPipelineFacetChange,
  type TargetsPipelineFieldsById,
} from '@/leedon/targets-pipeline/utils/targetsPipelineRecordFilters';
import { flattenedFieldMetadataItemsSelector } from '@/object-metadata/states/flattenedFieldMetadataItemsSelector';
import { type FieldMetadataItem } from '@/object-metadata/types/FieldMetadataItem';
import { useFindManyRecords } from '@/object-record/hooks/useFindManyRecords';
import { currentRecordFilterGroupsComponentState } from '@/object-record/record-filter-group/states/currentRecordFilterGroupsComponentState';
import { useFilterValueDependencies } from '@/object-record/record-filter/hooks/useFilterValueDependencies';
import { anyFieldFilterValueComponentState } from '@/object-record/record-filter/states/anyFieldFilterValueComponentState';
import { currentRecordFiltersComponentState } from '@/object-record/record-filter/states/currentRecordFiltersComponentState';
import { type RecordFilter } from '@/object-record/record-filter/types/RecordFilter';
import { useRecordIndexContextOrThrow } from '@/object-record/record-index/contexts/RecordIndexContext';
import { useAtomComponentStateCallbackState } from '@/ui/utilities/state/jotai/hooks/useAtomComponentStateCallbackState';
import { useAtomComponentStateValue } from '@/ui/utilities/state/jotai/hooks/useAtomComponentStateValue';
import { useAtomStateValue } from '@/ui/utilities/state/jotai/hooks/useAtomStateValue';

// Large enough for the whole pipeline; past it the bar says its counts are partial
export const TARGETS_PIPELINE_RECORD_LIMIT = 200;

const TARGETS_PIPELINE_RECORD_GQL_FIELDS: RecordGqlFields = {
  id: true,
  stage: true,
  status: true,
  dealType: true,
  sourceId: true,
  ebitda: true,
  revenue: true,
  closeDate: true,
};

export type TargetsPipelineFieldMetadataItems = Record<
  keyof TargetsPipelineFieldsById,
  FieldMetadataItem
>;

const toPipelineFields = (
  fieldMetadataItems: TargetsPipelineFieldMetadataItems,
): TargetsPipelineFieldsById => ({
  stage: fieldMetadataItems.stage,
  status: fieldMetadataItems.status,
  leadType: fieldMetadataItems.leadType,
  source: fieldMetadataItems.source,
});

export const useTargetsPipelineData = (
  fieldMetadataItems: TargetsPipelineFieldMetadataItems,
) => {
  const { recordIndexId, objectNameSingular, objectMetadataItem } =
    useRecordIndexContextOrThrow();
  const store = useStore();

  const fields = useMemo(
    () => toPipelineFields(fieldMetadataItems),
    [fieldMetadataItems],
  );

  const sourceObjectNameSingular =
    fieldMetadataItems.source.relation?.targetObjectMetadata.nameSingular;

  const { records: proprietarySources } = useFindManyRecords({
    objectNameSingular: sourceObjectNameSingular ?? '',
    filter: { name: { eq: PROPRIETARY_SOURCE_NAME } },
    recordGqlFields: { id: true, name: true },
    limit: 1,
    skip: !isDefined(sourceObjectNameSingular),
  });

  const proprietarySourceId = proprietarySources[0]?.id;

  const currentRecordFilters = useAtomComponentStateValue(
    currentRecordFiltersComponentState,
    recordIndexId,
  );
  const currentRecordFiltersCallbackState = useAtomComponentStateCallbackState(
    currentRecordFiltersComponentState,
    recordIndexId,
  );
  const currentRecordFilterGroups = useAtomComponentStateValue(
    currentRecordFilterGroupsComponentState,
    recordIndexId,
  );
  const anyFieldFilterValue = useAtomComponentStateValue(
    anyFieldFilterValueComponentState,
    recordIndexId,
  );
  const flattenedFieldMetadataItems = useAtomStateValue(
    flattenedFieldMetadataItemsSelector,
  );
  const { filterValueDependencies } = useFilterValueDependencies();

  const selection = getTargetsPipelineSelection({
    recordFilters: currentRecordFilters,
    fields,
    proprietarySourceId,
  });

  // The bar counts against everything except its own choices, which it
  // applies itself, so each chip can show what picking it would give
  const otherRecordFilters = currentRecordFilters.filter(
    (recordFilter) => !isTargetsPipelineRecordFilter(recordFilter, fields),
  );

  const otherFilters = computeRecordGqlOperationFilter({
    fieldMetadataItems: flattenedFieldMetadataItems,
    recordFilterGroups: currentRecordFilterGroups,
    recordFilters: otherRecordFilters,
    filterValueDependencies,
  });

  const { recordGqlOperationFilter: anyFieldFilter } =
    turnAnyFieldFilterIntoRecordGqlFilter({
      fields: objectMetadataItem.readableFields,
      filterValue: anyFieldFilterValue,
    });

  const { records, loading, totalCount, hasNextPage } = useFindManyRecords<
    TargetsPipelineRecord & { __typename: string }
  >({
    objectNameSingular,
    filter: combineFilters([otherFilters, anyFieldFilter]),
    recordGqlFields: TARGETS_PIPELINE_RECORD_GQL_FIELDS,
    limit: TARGETS_PIPELINE_RECORD_LIMIT,
  });

  const applyFacetChange = useCallback(
    (change: TargetsPipelineFacetChange) => {
      store.set(
        currentRecordFiltersCallbackState,
        (previousRecordFilters: RecordFilter[]) =>
          applyTargetsPipelineFacetChange({
            recordFilters: previousRecordFilters,
            fields,
            change,
            proprietarySourceId,
            proprietarySourceName: PROPRIETARY_SOURCE_NAME,
          }),
      );
    },
    [currentRecordFiltersCallbackState, fields, proprietarySourceId, store],
  );

  return {
    records,
    loading,
    isPartial: hasNextPage,
    totalCount: totalCount ?? records.length,
    selection,
    proprietarySourceId,
    applyFacetChange,
  };
};

export const findTargetsPipelineFieldMetadataItems = (
  fields: FieldMetadataItem[],
): TargetsPipelineFieldMetadataItems | undefined => {
  const findField = (name: string) =>
    fields.find(
      (fieldMetadataItem) =>
        fieldMetadataItem.name === name && fieldMetadataItem.isActive,
    );

  const stage = findField(TARGETS_PIPELINE_FIELDS.stage);
  const status = findField(TARGETS_PIPELINE_FIELDS.status);
  const leadType = findField(TARGETS_PIPELINE_FIELDS.leadType);
  const source = findField(TARGETS_PIPELINE_FIELDS.source);

  return isDefined(stage) &&
    isDefined(status) &&
    isDefined(leadType) &&
    isDefined(source)
    ? { stage, status, leadType, source }
    : undefined;
};
