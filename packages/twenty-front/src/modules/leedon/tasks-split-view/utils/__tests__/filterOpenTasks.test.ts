import { OPEN_TASKS_FILTER_OPTION } from '@/leedon/tasks-split-view/constants/OpenTasksFilter';
import { filterOpenTasks } from '@/leedon/tasks-split-view/utils/filterOpenTasks';

const DAY_IN_MS = 24 * 60 * 60 * 1000;

const tasks = [
  {
    id: 'overdue',
    title: 'Call the banker',
    dueAt: new Date(Date.now() - 3 * DAY_IN_MS).toISOString(),
  },
  {
    id: 'upcoming',
    title: 'Send the NDA',
    dueAt: new Date(Date.now() + 3 * DAY_IN_MS).toISOString(),
  },
  { id: 'undated', title: null, dueAt: null },
];

describe('filterOpenTasks', () => {
  it('keeps every task for the all option', () => {
    expect(
      filterOpenTasks({
        tasks,
        filterOption: OPEN_TASKS_FILTER_OPTION.ALL,
        searchText: '',
      }).map((task) => task.id),
    ).toEqual(['overdue', 'upcoming', 'undated']);
  });

  it('keeps only tasks due before today for the overdue option', () => {
    expect(
      filterOpenTasks({
        tasks,
        filterOption: OPEN_TASKS_FILTER_OPTION.OVERDUE,
        searchText: '',
      }).map((task) => task.id),
    ).toEqual(['overdue']);
  });

  it('matches the search text in the title, ignoring case', () => {
    expect(
      filterOpenTasks({
        tasks,
        filterOption: OPEN_TASKS_FILTER_OPTION.ALL,
        searchText: '  nda ',
      }).map((task) => task.id),
    ).toEqual(['upcoming']);
  });
});
