import { DEAL_TASK_METRIC_FILTERS } from '@/leedon/record-index-metrics/constants/DealTaskMetricFilters';
import { type RecordIndexMetricDefinition } from '@/leedon/record-index-metrics/types/RecordIndexMetricDefinition';

// objectNameSingular -> tiles. Objects not listed here get no strip.
// A tile is clickable only when a view with its viewName exists on the object.
export const RECORD_INDEX_METRICS_CONFIG: Record<
  string,
  RecordIndexMetricDefinition[]
> = {
  dealTask: [
    {
      key: 'open',
      label: 'Open',
      kind: 'count',
      filter: () => DEAL_TASK_METRIC_FILTERS.isOpen,
      viewName: 'Open items',
    },
    {
      key: 'overdue',
      label: 'Overdue',
      kind: 'count',
      filter: ({ today }) => ({
        and: [DEAL_TASK_METRIC_FILTERS.isOpen, { dueDate: { lt: today } }],
      }),
      alertWhenPositive: true,
      viewName: 'Overdue',
    },
    {
      key: 'dueThisWeek',
      label: 'Due this week',
      kind: 'count',
      filter: ({ today, inSevenDays }) => ({
        and: [
          DEAL_TASK_METRIC_FILTERS.isOpen,
          { dueDate: { gte: today } },
          { dueDate: { lte: inSevenDays } },
        ],
      }),
      viewName: 'Open items',
    },
    {
      key: 'decisions',
      label: 'Decisions',
      kind: 'count',
      filter: () => ({
        and: [
          DEAL_TASK_METRIC_FILTERS.isOpen,
          { decisionRequired: { eq: true } },
        ],
      }),
      viewName: 'Decisions',
    },
    {
      key: 'percentDone',
      label: '% done',
      kind: 'ratio',
      filter: () => ({
        and: [
          DEAL_TASK_METRIC_FILTERS.isDone,
          DEAL_TASK_METRIC_FILTERS.notSection,
        ],
      }),
      denominatorFilter: () => ({
        and: [
          DEAL_TASK_METRIC_FILTERS.isNotNa,
          DEAL_TASK_METRIC_FILTERS.notSection,
        ],
      }),
    },
  ],
};
