import { isNonEmptyString } from '@sniptt/guards';

import { OPEN_TASKS_FILTER_OPTION } from '@/leedon/tasks-split-view/constants/OpenTasksFilter';
import { type OpenTasksFilterOption } from '@/leedon/tasks-split-view/types/OpenTasksFilterOption';
import { isDefined } from 'twenty-shared/utils';
import { hasDatePassed } from '~/utils/date-utils';

type FilterableTask = {
  title: string | null;
  dueAt: string | null;
};

export const isTaskOverdue = (task: Pick<FilterableTask, 'dueAt'>) =>
  isDefined(task.dueAt) && hasDatePassed(task.dueAt);

export const filterOpenTasks = <TTask extends FilterableTask>({
  tasks,
  filterOption,
  searchText,
}: {
  tasks: TTask[];
  filterOption: OpenTasksFilterOption;
  searchText: string;
}): TTask[] => {
  const normalizedSearchText = searchText.trim().toLowerCase();

  return tasks.filter(
    (task) =>
      (filterOption === OPEN_TASKS_FILTER_OPTION.ALL || isTaskOverdue(task)) &&
      (!isNonEmptyString(normalizedSearchText) ||
        (task.title ?? '').toLowerCase().includes(normalizedSearchText)),
  );
};
