import { type OPEN_TASKS_FILTER_OPTION } from '@/leedon/tasks-split-view/constants/OpenTasksFilter';

export type OpenTasksFilterOption =
  (typeof OPEN_TASKS_FILTER_OPTION)[keyof typeof OPEN_TASKS_FILTER_OPTION];
