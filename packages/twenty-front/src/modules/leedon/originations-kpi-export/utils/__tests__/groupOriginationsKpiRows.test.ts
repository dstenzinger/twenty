import { type OriginationsKpiMilestone } from '@/leedon/originations-kpi-export/types/OriginationsKpiMilestone';
import { groupOriginationsKpiRows } from '@/leedon/originations-kpi-export/utils/groupOriginationsKpiRows';

const milestone = (
  overrides: Partial<OriginationsKpiMilestone>,
): OriginationsKpiMilestone => ({
  dealKey: 'deal-a',
  dealName: 'Deal A',
  milestoneType: 'NDA_SIGNED',
  milestoneDate: '2025-03-31',
  notes: '',
  ...overrides,
});

describe('groupOriginationsKpiRows', () => {
  it('puts repeat milestones in different months on one row per deal', () => {
    const { sections } = groupOriginationsKpiRows({
      milestones: [
        milestone({ milestoneDate: '2025-04-30' }),
        milestone({ milestoneDate: '2025-06-30', notes: 'Second NDA' }),
      ],
      asOfIsoDate: '2026-12-30',
    });

    expect(sections[0].label).toBe('Signed NDAs');
    expect(sections[0].rows).toEqual([
      {
        dealKey: 'deal-a',
        dealName: 'Deal A',
        monthIndexes: [1, 3],
        notes: ['Second NDA'],
      },
    ]);
  });

  it('splits two milestones of one deal in the same month onto separate rows', () => {
    const { sections } = groupOriginationsKpiRows({
      milestones: [
        milestone({
          milestoneType: 'LOI_SUBMITTED',
          milestoneDate: '2025-11-05',
        }),
        milestone({
          milestoneType: 'LOI_SUBMITTED',
          milestoneDate: '2025-11-20',
        }),
      ],
      asOfIsoDate: '2026-12-30',
    });

    expect(sections[2].rows).toHaveLength(2);
  });

  it('shows months through the current month and counts milestones outside the template', () => {
    const { lastMonthIndex, outOfRangeCount } = groupOriginationsKpiRows({
      milestones: [
        milestone({ milestoneDate: '2024-12-31' }),
        milestone({ milestoneDate: '2027-02-15' }),
      ],
      asOfIsoDate: '2026-12-30',
    });

    expect(lastMonthIndex).toBe(23);
    expect(outOfRangeCount).toBe(1);
  });
});
