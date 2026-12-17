import { type TargetsPipelineRecord } from '@/leedon/targets-pipeline/types/TargetsPipelineRecord';
import { type TargetsPipelineSelection } from '@/leedon/targets-pipeline/types/TargetsPipelineSelection';
import {
  countTargetsByValue,
  filterTargetsPipelineRecords,
} from '@/leedon/targets-pipeline/utils/filterTargetsPipelineRecords';

const PROPRIETARY_SOURCE_ID = 'no-advisor';

const buildRecord = (
  overrides: Partial<TargetsPipelineRecord> & { id: string },
): TargetsPipelineRecord => ({
  stage: null,
  status: null,
  dealType: null,
  sourceId: null,
  ebitda: null,
  revenue: null,
  closeDate: null,
  ...overrides,
});

const records = [
  buildRecord({
    id: 'platform-lead',
    stage: 'PLATFORM_LEADS',
    dealType: 'PLATFORM',
    sourceId: PROPRIETARY_SOURCE_ID,
  }),
  buildRecord({
    id: 'nda',
    stage: 'NDA',
    dealType: 'ADD_ON',
    sourceId: 'banker',
  }),
  buildRecord({ id: 'dead', stage: 'DEAD' }),
];

const NO_SELECTION: TargetsPipelineSelection = {
  stages: null,
  statuses: null,
  leadTypes: null,
  source: 'all',
};

const getIds = (filteredRecords: TargetsPipelineRecord[]) =>
  filteredRecords.map((record) => record.id);

describe('filterTargetsPipelineRecords', () => {
  it('keeps every target when nothing is selected', () => {
    expect(
      getIds(
        filterTargetsPipelineRecords({
          records,
          selection: NO_SELECTION,
          proprietarySourceId: PROPRIETARY_SOURCE_ID,
        }),
      ),
    ).toEqual(['platform-lead', 'nda', 'dead']);
  });

  it('matches targets with no lead type through the empty option', () => {
    expect(
      getIds(
        filterTargetsPipelineRecords({
          records,
          selection: { ...NO_SELECTION, leadTypes: [''] },
          proprietarySourceId: PROPRIETARY_SOURCE_ID,
        }),
      ),
    ).toEqual(['dead']);
  });

  it('separates proprietary, intermediated and unsourced targets', () => {
    const idsFor = (source: TargetsPipelineSelection['source']) =>
      getIds(
        filterTargetsPipelineRecords({
          records,
          selection: { ...NO_SELECTION, source },
          proprietarySourceId: PROPRIETARY_SOURCE_ID,
        }),
      );

    expect(idsFor('proprietary')).toEqual(['platform-lead']);
    expect(idsFor('intermediated')).toEqual(['nda']);
    expect(idsFor('none')).toEqual(['dead']);
  });

  it('ignores the facet being counted so its chips keep their totals', () => {
    const selection: TargetsPipelineSelection = {
      ...NO_SELECTION,
      stages: ['NDA'],
      leadTypes: ['ADD_ON', 'PLATFORM'],
    };

    expect(
      getIds(
        filterTargetsPipelineRecords({
          records,
          selection,
          proprietarySourceId: PROPRIETARY_SOURCE_ID,
          ignoredFacet: 'stage',
        }),
      ),
    ).toEqual(['platform-lead', 'nda']);
  });
});

describe('countTargetsByValue', () => {
  it('counts missing values under the empty key', () => {
    expect(countTargetsByValue(records, (record) => record.dealType)).toEqual({
      PLATFORM: 1,
      ADD_ON: 1,
      '': 1,
    });
  });
});
