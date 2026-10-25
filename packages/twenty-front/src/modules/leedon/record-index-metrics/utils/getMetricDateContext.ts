import { type MetricDateContext } from '@/leedon/record-index-metrics/types/MetricDateContext';

const toIsoDate = (date: Date, timeZone: string) =>
  // en-CA formats as YYYY-MM-DD
  new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);

// Calendar-day arithmetic on the ISO date, so DST changes never skip or repeat a day
const addDaysToIsoDate = (isoDate: string, days: number) => {
  const date = new Date(`${isoDate}T00:00:00Z`);

  date.setUTCDate(date.getUTCDate() + days);

  return date.toISOString().slice(0, 10);
};

export const getMetricDateContext = (
  now: Date = new Date(),
  timeZone: string = Intl.DateTimeFormat().resolvedOptions().timeZone,
): MetricDateContext => {
  const today = toIsoDate(now, timeZone);

  return { today, inSevenDays: addDaysToIsoDate(today, 7) };
};
