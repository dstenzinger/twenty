import { type TASKS_INDEX_LAYOUT } from '@/leedon/tasks-split-view/constants/TasksIndexLayout';

export type TasksIndexLayout =
  (typeof TASKS_INDEX_LAYOUT)[keyof typeof TASKS_INDEX_LAYOUT];
