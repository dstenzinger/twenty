import { useOpenTasks } from '@/activities/tasks/hooks/useOpenTasks';
import { OpenTasksList } from '@/leedon/tasks-split-view/components/OpenTasksList';
import { useOpenTasksListState } from '@/leedon/tasks-split-view/hooks/useOpenTasksListState';

export const OpenTasksPanel = () => {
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

  return (
    <OpenTasksList
      placement="right"
      visibleTasks={visibleTasks}
      loading={openTasksLoading}
      totalCount={totalCountOpenTasks}
      hasNextPage={hasNextPage}
      onLoadMore={() => void fetchMoreOpenTasks()}
      searchText={searchText}
      onSearchTextChange={setSearchText}
      filterOption={filterOption}
      onFilterOptionChange={setFilterOption}
    />
  );
};
