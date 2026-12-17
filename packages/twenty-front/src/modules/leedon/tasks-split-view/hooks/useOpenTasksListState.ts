import { useState } from 'react';

import { OPEN_TASKS_FILTER_OPTION } from '@/leedon/tasks-split-view/constants/OpenTasksFilter';
import { type OpenTasksFilterOption } from '@/leedon/tasks-split-view/types/OpenTasksFilterOption';
import { filterOpenTasks } from '@/leedon/tasks-split-view/utils/filterOpenTasks';
import { type Task } from '@/activities/types/Task';

export const useOpenTasksListState = (openTasks: Task[]) => {
  const [searchText, setSearchText] = useState('');
  const [filterOption, setFilterOption] = useState<OpenTasksFilterOption>(
    OPEN_TASKS_FILTER_OPTION.ALL,
  );

  const visibleTasks = filterOpenTasks({
    tasks: openTasks,
    filterOption,
    searchText,
  });

  return {
    searchText,
    setSearchText,
    filterOption,
    setFilterOption,
    visibleTasks,
  };
};
