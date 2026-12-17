import { TARGET_STAGE_GROUPS } from '@/leedon/targets-pipeline/constants/TargetStageGroups';
import { type TargetsPipelineRecord } from '@/leedon/targets-pipeline/types/TargetsPipelineRecord';
import { computeTargetsPipelineSummary } from '@/leedon/targets-pipeline/utils/computeTargetsPipelineSummary';
import { formatThousandsOfDollars } from '@/leedon/targets-pipeline/utils/formatThousandsOfDollars';

const NOW = new Date('2026-12-17T15:00:00');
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

const summarize = (records: TargetsPipelineRecord[]) =>
  computeTargetsPipelineSummary({
    records,
    stageGroups: TARGET_STAGE_GROUPS,
    proprietarySourceId: PROPRIETARY_SOURCE_ID,
    now: NOW,
    milestoneWindowInDays: 30,
  });

describe('computeTargetsPipelineSummary', () => {
  it('totals EBITDA and revenue and counts how many were filled', () => {
    const summary = summarize([
      buildRecord({ id: 'a', ebitda: 2500, revenue: 10000 }),
      buildRecord({ id: 'b', ebitda: 1500 }),
      buildRecord({ id: 'c' }),
    ]);

    expect(summary.targetCount).toBe(3);
    expect(summary.ebitda).toEqual({ total: 4000, filledCount: 2 });
    expect(summary.revenue).toEqual({ total: 10000, filledCount: 1 });
  });

  it('splits targets by source', () => {
    const summary = summarize([
      buildRecord({ id: 'a', sourceId: PROPRIETARY_SOURCE_ID }),
      buildRecord({ id: 'b', sourceId: 'banker' }),
      buildRecord({ id: 'c', sourceId: 'broker' }),
      buildRecord({ id: 'd' }),
    ]);

    expect(summary.proprietaryCount).toBe(1);
    expect(summary.intermediatedCount).toBe(2);
    expect(summary.noSourceCount).toBe(1);
  });

  it('counts milestones from today through the next 30 days', () => {
    const summary = summarize([
      buildRecord({ id: 'today', closeDate: '2026-12-17T09:00:00' }),
      buildRecord({ id: 'in-30-days', closeDate: '2027-01-16T09:00:00' }),
      buildRecord({ id: 'in-31-days', closeDate: '2027-01-17T09:00:00' }),
      buildRecord({ id: 'yesterday', closeDate: '2026-12-16T09:00:00' }),
    ]);

    expect(summary.upcomingMilestoneCount).toBe(2);
  });

  it('flags past milestones only on active deals', () => {
    const summary = summarize([
      buildRecord({
        id: 'stale-nda',
        stage: 'NDA',
        closeDate: '2026-11-01T09:00:00',
      }),
      buildRecord({
        id: 'dead',
        stage: 'DEAD',
        closeDate: '2026-11-01T09:00:00',
      }),
    ]);

    expect(summary.overdueActiveMilestoneCount).toBe(1);
  });
});

describe('formatThousandsOfDollars', () => {
  it('reads values stored in thousands', () => {
    expect(formatThousandsOfDollars(850)).toBe('$850K');
    expect(formatThousandsOfDollars(42_300)).toBe('$42.3M');
    expect(formatThousandsOfDollars(1_250_000)).toBe('$1.3B');
  });
});
