import { isDefined } from 'twenty-shared/utils';

// The task after the completed one, or the one before it at the end of the list,
// so working down the list never jumps back to the top
export const getTaskIdToSelectAfterCompletion = ({
  taskIds,
  completedTaskId,
}: {
  taskIds: string[];
  completedTaskId: string;
}): string | undefined => {
  const completedTaskIndex = taskIds.indexOf(completedTaskId);

  if (completedTaskIndex === -1) {
    return taskIds[0];
  }

  const remainingTaskIds = taskIds.filter(
    (taskId) => taskId !== completedTaskId,
  );

  const nextTaskId =
    remainingTaskIds[Math.min(completedTaskIndex, remainingTaskIds.length - 1)];

  return isDefined(nextTaskId) ? nextTaskId : undefined;
};
