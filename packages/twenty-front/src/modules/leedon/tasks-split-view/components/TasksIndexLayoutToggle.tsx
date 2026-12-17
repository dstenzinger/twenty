import { t } from '@lingui/core/macro';
import { IconLayoutSidebarRight, IconTable } from 'twenty-ui/icon';
import { SegmentedControl } from 'twenty-ui/primitives/input';

import { TASKS_INDEX_LAYOUT } from '@/leedon/tasks-split-view/constants/TasksIndexLayout';
import { tasksIndexLayoutState } from '@/leedon/tasks-split-view/states/tasksIndexLayoutState';
import { type TasksIndexLayout } from '@/leedon/tasks-split-view/types/TasksIndexLayout';
import { useAtomState } from '@/ui/utilities/state/jotai/hooks/useAtomState';

export const TasksIndexLayoutToggle = () => {
  const [tasksIndexLayout, setTasksIndexLayout] = useAtomState(
    tasksIndexLayoutState,
  );

  const options = [
    {
      value: TASKS_INDEX_LAYOUT.SPLIT,
      label: t`Split`,
      startIcon: <IconLayoutSidebarRight size={14} />,
    },
    {
      value: TASKS_INDEX_LAYOUT.TABLE,
      label: t`Table`,
      startIcon: <IconTable size={14} />,
    },
  ];

  return (
    <SegmentedControl<TasksIndexLayout>
      aria-label={t`Tasks layout`}
      itemWidth="content"
      options={options}
      value={tasksIndexLayout}
      onValueChange={setTasksIndexLayout}
    />
  );
};
