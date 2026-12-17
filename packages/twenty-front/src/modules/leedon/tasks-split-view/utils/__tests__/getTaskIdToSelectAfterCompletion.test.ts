import { getTaskIdToSelectAfterCompletion } from '@/leedon/tasks-split-view/utils/getTaskIdToSelectAfterCompletion';

describe('getTaskIdToSelectAfterCompletion', () => {
  it('selects the task after the completed one', () => {
    expect(
      getTaskIdToSelectAfterCompletion({
        taskIds: ['a', 'b', 'c'],
        completedTaskId: 'b',
      }),
    ).toBe('c');
  });

  it('selects the previous task when the last one is completed', () => {
    expect(
      getTaskIdToSelectAfterCompletion({
        taskIds: ['a', 'b', 'c'],
        completedTaskId: 'c',
      }),
    ).toBe('b');
  });

  it('selects nothing when the only task is completed', () => {
    expect(
      getTaskIdToSelectAfterCompletion({
        taskIds: ['a'],
        completedTaskId: 'a',
      }),
    ).toBeUndefined();
  });

  it('selects the first task when the completed one is not in the list', () => {
    expect(
      getTaskIdToSelectAfterCompletion({
        taskIds: ['a', 'b'],
        completedTaskId: 'z',
      }),
    ).toBe('a');
  });
});
