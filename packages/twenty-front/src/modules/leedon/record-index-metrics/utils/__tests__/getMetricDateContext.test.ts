import { getMetricDateContext } from '@/leedon/record-index-metrics/utils/getMetricDateContext';

describe('getMetricDateContext', () => {
  it('returns today and today+7 as ISO dates in the given timezone', () => {
    // 2026-10-25 23:30 in New York is already 2026-10-26 in UTC
    const now = new Date('2026-10-26T03:30:00Z');

    expect(getMetricDateContext(now, 'America/New_York')).toEqual({
      today: '2026-10-25',
      inSevenDays: '2026-11-01',
    });
    expect(getMetricDateContext(now, 'UTC')).toEqual({
      today: '2026-10-26',
      inSevenDays: '2026-11-02',
    });
  });

  it('keeps a full seven calendar days across a DST change', () => {
    // 2026-03-07 23:30 in New York; clocks spring forward on 2026-03-08
    const now = new Date('2026-03-08T04:30:00Z');

    expect(getMetricDateContext(now, 'America/New_York')).toEqual({
      today: '2026-03-07',
      inSevenDays: '2026-03-14',
    });
  });

  it('rolls over month and year ends', () => {
    const now = new Date('2026-12-28T12:00:00Z');

    expect(getMetricDateContext(now, 'UTC')).toEqual({
      today: '2026-12-28',
      inSevenDays: '2027-01-04',
    });
  });
});
