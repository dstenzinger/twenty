import { type RecordFilter } from '@/object-record/record-filter/types/RecordFilter';
import {
  type TargetsPipelineFacet,
  type TargetsPipelineSelection,
} from '@/leedon/targets-pipeline/types/TargetsPipelineSelection';
import { type TargetsSourceOption } from '@/leedon/targets-pipeline/types/TargetsSourceOption';
import { ViewFilterOperand } from 'twenty-shared/types';
import { isDefined } from 'twenty-shared/utils';
import { v4 } from 'uuid';

export type TargetsPipelineField = {
  id: string;
  label: string;
};

export type TargetsPipelineFieldsById = Record<
  TargetsPipelineFacet,
  TargetsPipelineField
>;

const SELECT_FACETS = ['stage', 'status', 'leadType'] as const;

const SOURCE_OPERANDS: ViewFilterOperand[] = [
  ViewFilterOperand.IS,
  ViewFilterOperand.IS_NOT,
  ViewFilterOperand.IS_EMPTY,
  ViewFilterOperand.IS_NOT_EMPTY,
];

const parseStringArray = (value: string): string[] | undefined => {
  try {
    const parsedValue: unknown = JSON.parse(value);

    return Array.isArray(parsedValue) &&
      parsedValue.every((item) => typeof item === 'string')
      ? parsedValue
      : undefined;
  } catch {
    return undefined;
  }
};

const parseRelationRecordIds = (value: string): string[] => {
  try {
    const parsedValue: unknown = JSON.parse(value);

    if (Array.isArray(parsedValue)) {
      return parsedValue.filter((item) => typeof item === 'string');
    }

    if (
      typeof parsedValue === 'object' &&
      parsedValue !== null &&
      'selectedRecordIds' in parsedValue &&
      Array.isArray(parsedValue.selectedRecordIds)
    ) {
      return parsedValue.selectedRecordIds.filter(
        (item: unknown) => typeof item === 'string',
      );
    }

    return [];
  } catch {
    return [];
  }
};

// Filters the bar owns: plain "is" filters on its select fields and the
// source filters it writes. Anything else stays the user's own filter.
export const isTargetsPipelineRecordFilter = (
  recordFilter: RecordFilter,
  fields: TargetsPipelineFieldsById,
) => {
  if (isDefined(recordFilter.recordFilterGroupId)) {
    return false;
  }

  if (recordFilter.fieldMetadataId === fields.source.id) {
    return SOURCE_OPERANDS.includes(recordFilter.operand);
  }

  return SELECT_FACETS.some(
    (facet) =>
      recordFilter.fieldMetadataId === fields[facet].id &&
      recordFilter.operand === ViewFilterOperand.IS &&
      isDefined(parseStringArray(recordFilter.value)),
  );
};

const getSourceOption = (
  sourceFilters: RecordFilter[],
  proprietarySourceId: string | undefined,
): TargetsSourceOption => {
  const hasOperandOnProprietarySource = (operand: ViewFilterOperand) =>
    sourceFilters.some(
      (recordFilter) =>
        recordFilter.operand === operand &&
        isDefined(proprietarySourceId) &&
        parseRelationRecordIds(recordFilter.value).includes(
          proprietarySourceId,
        ),
    );

  if (hasOperandOnProprietarySource(ViewFilterOperand.IS)) {
    return 'proprietary';
  }

  if (hasOperandOnProprietarySource(ViewFilterOperand.IS_NOT)) {
    return 'intermediated';
  }

  if (
    sourceFilters.some(
      (recordFilter) => recordFilter.operand === ViewFilterOperand.IS_EMPTY,
    )
  ) {
    return 'none';
  }

  return 'all';
};

export const getTargetsPipelineSelection = ({
  recordFilters,
  fields,
  proprietarySourceId,
}: {
  recordFilters: RecordFilter[];
  fields: TargetsPipelineFieldsById;
  proprietarySourceId: string | undefined;
}): TargetsPipelineSelection => {
  const barFilters = recordFilters.filter((recordFilter) =>
    isTargetsPipelineRecordFilter(recordFilter, fields),
  );

  const getSelectedOptions = (facet: (typeof SELECT_FACETS)[number]) => {
    const facetFilter = barFilters.find(
      (recordFilter) => recordFilter.fieldMetadataId === fields[facet].id,
    );

    return isDefined(facetFilter)
      ? (parseStringArray(facetFilter.value) ?? null)
      : null;
  };

  return {
    stages: getSelectedOptions('stage'),
    statuses: getSelectedOptions('status'),
    leadTypes: getSelectedOptions('leadType'),
    source: getSourceOption(
      barFilters.filter(
        (recordFilter) => recordFilter.fieldMetadataId === fields.source.id,
      ),
      proprietarySourceId,
    ),
  };
};

const buildSourceRecordFilters = ({
  sourceOption,
  field,
  proprietarySourceId,
  proprietarySourceName,
}: {
  sourceOption: TargetsSourceOption;
  field: TargetsPipelineField;
  proprietarySourceId: string | undefined;
  proprietarySourceName: string;
}): RecordFilter[] => {
  const baseRecordFilter = {
    fieldMetadataId: field.id,
    label: field.label,
    type: 'RELATION' as const,
  };

  const proprietarySourceValue = JSON.stringify({
    isCurrentWorkspaceMemberSelected: false,
    selectedRecordIds: isDefined(proprietarySourceId)
      ? [proprietarySourceId]
      : [],
  });

  switch (sourceOption) {
    case 'all':
      return [];
    case 'none':
      return [
        {
          ...baseRecordFilter,
          id: v4(),
          operand: ViewFilterOperand.IS_EMPTY,
          value: '',
          displayValue: '',
        },
      ];
    case 'proprietary':
      return isDefined(proprietarySourceId)
        ? [
            {
              ...baseRecordFilter,
              id: v4(),
              operand: ViewFilterOperand.IS,
              value: proprietarySourceValue,
              displayValue: proprietarySourceName,
            },
          ]
        : [];
    case 'intermediated':
      // "is not" alone also matches targets with no source at all
      return isDefined(proprietarySourceId)
        ? [
            {
              ...baseRecordFilter,
              id: v4(),
              operand: ViewFilterOperand.IS_NOT,
              value: proprietarySourceValue,
              displayValue: proprietarySourceName,
            },
            {
              ...baseRecordFilter,
              id: v4(),
              operand: ViewFilterOperand.IS_NOT_EMPTY,
              value: '',
              displayValue: '',
            },
          ]
        : [];
  }
};

export type TargetsPipelineFacetChange =
  | {
      facet: (typeof SELECT_FACETS)[number];
      options: string[] | null;
      optionLabels: string[];
    }
  | { facet: 'source'; sourceOption: TargetsSourceOption };

// Swaps the bar's filters on one field and leaves every other filter alone
export const applyTargetsPipelineFacetChange = ({
  recordFilters,
  fields,
  change,
  proprietarySourceId,
  proprietarySourceName,
}: {
  recordFilters: RecordFilter[];
  fields: TargetsPipelineFieldsById;
  change: TargetsPipelineFacetChange;
  proprietarySourceId: string | undefined;
  proprietarySourceName: string;
}): RecordFilter[] => {
  const field = fields[change.facet];

  const keptRecordFilters = recordFilters.filter(
    (recordFilter) =>
      recordFilter.fieldMetadataId !== field.id ||
      !isTargetsPipelineRecordFilter(recordFilter, fields),
  );

  if (change.facet === 'source') {
    return [
      ...keptRecordFilters,
      ...buildSourceRecordFilters({
        sourceOption: change.sourceOption,
        field,
        proprietarySourceId,
        proprietarySourceName,
      }),
    ];
  }

  if (change.options === null) {
    return keptRecordFilters;
  }

  return [
    ...keptRecordFilters,
    {
      id: v4(),
      fieldMetadataId: field.id,
      label: field.label,
      type: 'SELECT',
      operand: ViewFilterOperand.IS,
      value: JSON.stringify(change.options),
      displayValue: change.optionLabels.join(', '),
    },
  ];
};
