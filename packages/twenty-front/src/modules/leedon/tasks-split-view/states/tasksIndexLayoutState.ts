import { TASKS_INDEX_LAYOUT } from '@/leedon/tasks-split-view/constants/TasksIndexLayout';
import { type TasksIndexLayout } from '@/leedon/tasks-split-view/types/TasksIndexLayout';
import { createAtomState } from '@/ui/utilities/state/jotai/utils/createAtomState';

export const tasksIndexLayoutState = createAtomState<TasksIndexLayout>({
  key: 'tasksIndexLayoutState',
  defaultValue: TASKS_INDEX_LAYOUT.SPLIT,
  useLocalStorage: true,
  localStorageOptions: { getOnInit: true },
  validateInitFn: (layout) =>
    Object.values(TASKS_INDEX_LAYOUT).includes(layout),
});
