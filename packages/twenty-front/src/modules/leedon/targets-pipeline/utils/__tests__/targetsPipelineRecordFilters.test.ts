import {
  applyTargetsPipelineFacetChange,
  getTargetsPipelineSelection,
  type TargetsPipelineFieldsById,
} from '@/leedon/targets-pipeline/utils/targetsPipelineRecordFilters';
import { type RecordFilter } from '@/object-record/record-filter/types/RecordFilter';
import { ViewFilterOperand } from 'twenty-shared/types';

const FIELDS: TargetsPipelineFieldsById = {
  stage: { id: 'stage-field', label: 'Stage' },
  status: { id: 'status-field', label: 'Status' },
  leadType: { id: 'deal-type-field', label: 'Deal Type' },
  source: { id: 'source-field', label: 'Source / Intermediary' },
};

const PROPRIETARY_SOURCE_ID = 'no-advisor';

const userNameFilter: RecordFilter = {
  id: 'user-filter',
  fieldMetadataId: 'name-field',
  label: 'Name',
  type: 'TEXT',
  operand: ViewFilterOperand.CONTAINS,
  value: 'orchard',
  displayValue: 'orchard',
};

const applyChange = (
  recordFilters: RecordFilter[],
  change: Parameters<typeof applyTargetsPipelineFacetChange>[0]['change'],
) =>
  applyTargetsPipelineFacetChange({
    recordFilters,
    fields: FIELDS,
    change,
    proprietarySourceId: PROPRIETARY_SOURCE_ID,
    proprietarySourceName: '**No Advisor**',
  });

const readSelection = (recordFilters: RecordFilter[]) =>
  getTargetsPipelineSelection({
    recordFilters,
    fields: FIELDS,
    proprietarySourceId: PROPRIETARY_SOURCE_ID,
  });

describe('targets pipeline record filters', () => {
  it('reads back the stages it wrote and keeps the user filter', () => {
    const recordFilters = applyChange([userNameFilter], {
      facet: 'stage',
      options: ['NDA', 'LOI'],
      optionLabels: ['2 NDA', '7 LOI'],
    });

    expect(recordFilters).toHaveLength(2);
    expect(recordFilters[0]).toBe(userNameFilter);
    expect(readSelection(recordFilters).stages).toEqual(['NDA', 'LOI']);
  });

  it('replaces its own filter instead of stacking a second one', () => {
    const firstChange = applyChange([], {
      facet: 'stage',
      options: ['NDA'],
      optionLabels: ['2 NDA'],
    });
    const secondChange = applyChange(firstChange, {
      facet: 'stage',
      options: ['LOI'],
      optionLabels: ['7 LOI'],
    });

    expect(secondChange).toHaveLength(1);
    expect(readSelection(secondChange).stages).toEqual(['LOI']);
  });

  it('removes its filter when the facet goes back to all', () => {
    const withLeadType = applyChange([userNameFilter], {
      facet: 'leadType',
      options: ['PLATFORM'],
      optionLabels: ['Platform'],
    });

    const cleared = applyChange(withLeadType, {
      facet: 'leadType',
      options: null,
      optionLabels: [],
    });

    expect(cleared).toEqual([userNameFilter]);
    expect(readSelection(cleared).leadTypes).toBeNull();
  });

  it('round-trips every source option', () => {
    for (const sourceOption of [
      'proprietary',
      'intermediated',
      'none',
      'all',
    ] as const) {
      const recordFilters = applyChange([], { facet: 'source', sourceOption });

      expect(readSelection(recordFilters).source).toBe(sourceOption);
    }
  });

  it('excludes unsourced targets from intermediated with a second filter', () => {
    const recordFilters = applyChange([], {
      facet: 'source',
      sourceOption: 'intermediated',
    });

    expect(recordFilters.map((recordFilter) => recordFilter.operand)).toEqual([
      ViewFilterOperand.IS_NOT,
      ViewFilterOperand.IS_NOT_EMPTY,
    ]);
  });

  it('leaves alone a filter the user built on a bar field', () => {
    const userStageFilter: RecordFilter = {
      id: 'user-stage-filter',
      fieldMetadataId: FIELDS.stage.id,
      label: 'Stage',
      type: 'SELECT',
      operand: ViewFilterOperand.IS_NOT,
      value: JSON.stringify(['DEAD']),
      displayValue: '0 Dead',
    };

    const recordFilters = applyChange([userStageFilter], {
      facet: 'stage',
      options: ['NDA'],
      optionLabels: ['2 NDA'],
    });

    expect(recordFilters[0]).toBe(userStageFilter);
    expect(recordFilters).toHaveLength(2);
  });
});
