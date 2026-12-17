import { styled } from '@linaria/react';
import { useStore } from 'jotai';
import { useState } from 'react';
import { isDefined } from 'twenty-shared/utils';

import { useOpenTasks } from '@/activities/tasks/hooks/useOpenTasks';
import { OpenTasksList } from '@/leedon/tasks-split-view/components/OpenTasksList';
import { TaskDetailPane } from '@/leedon/tasks-split-view/components/TaskDetailPane';
import { useCreateFollowUpTask } from '@/leedon/tasks-split-view/hooks/useCreateFollowUpTask';
import { useOpenTasksListState } from '@/leedon/tasks-split-view/hooks/useOpenTasksListState';
import { getTaskIdToSelectAfterCompletion } from '@/leedon/tasks-split-view/utils/getTaskIdToSelectAfterCompletion';
import { recordStoreFamilyState } from '@/object-record/record-store/states/recordStoreFamilyState';
import { useOpenNewRecordTitleCell } from '@/object-record/record-title-cell/hooks/useOpenNewRecordTitleCell';

const StyledSplitView = styled.div`
  display: flex;
  flex: 1;
  min-height: 0;
  width: 100%;
`;

export const TasksSplitView = () => {
  const store = useStore();

  const {
    openTasks,
    openTasksLoading,
    totalCountOpenTasks,
    fetchMoreOpenTasks,
    hasNextPage,
  } = useOpenTasks();

  const {
    searchText,
    setSearchText,
    filterOption,
    setFilterOption,
    visibleTasks,
  } = useOpenTasksListState(openTasks);

  const [selectedTaskId, setSelectedTaskId] = useState<string>();

  const { createFollowUpTask } = useCreateFollowUpTask();
  const { openNewRecordTitleCell } = useOpenNewRecordTitleCell();

  // A completed or filtered-out task stays open until another one is picked
  const displayedTaskId = selectedTaskId ?? visibleTasks[0]?.id;

  const handleTaskCompleted = (completedTaskId: string) => {
    setSelectedTaskId(
      getTaskIdToSelectAfterCompletion({
        taskIds: visibleTasks.map((task) => task.id),
        completedTaskId,
      }),
    );
  };

  const handleCreateFollowUp = async (sourceTaskId: string) => {
    // The list copy carries the task's links; the open page's copy may not
    const sourceTask =
      openTasks.find((task) => task.id === sourceTaskId) ??
      store.get(recordStoreFamilyState.atomFamily(sourceTaskId));

    if (!isDefined(sourceTask)) {
      return;
    }

    const followUpTask = await createFollowUpTask(sourceTask);

    setSelectedTaskId(followUpTask.id);
    openNewRecordTitleCell({ recordId: followUpTask.id, fieldName: 'title' });
  };

  return (
    <StyledSplitView>
      <OpenTasksList
        placement="left"
        visibleTasks={visibleTasks}
        loading={openTasksLoading}
        totalCount={totalCountOpenTasks}
        hasNextPage={hasNextPage}
        onLoadMore={() => void fetchMoreOpenTasks()}
        searchText={searchText}
        onSearchTextChange={setSearchText}
        filterOption={filterOption}
        onFilterOptionChange={setFilterOption}
        selectedTaskId={displayedTaskId}
        onSelectTask={setSelectedTaskId}
      />
      <TaskDetailPane
        taskId={displayedTaskId}
        onCompleted={handleTaskCompleted}
        onCreateFollowUp={(taskId) => void handleCreateFollowUp(taskId)}
      />
    </StyledSplitView>
  );
};
