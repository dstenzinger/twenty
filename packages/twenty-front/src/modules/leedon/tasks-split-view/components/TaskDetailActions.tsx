import { t } from '@lingui/core/macro';
import { isString } from '@sniptt/guards';
import { CoreObjectNameSingular } from 'twenty-shared/types';
import { IconCheck, IconPlus, IconRefresh } from 'twenty-ui/icon';
import { Button } from 'twenty-ui/primitives/input';

import { TaskChangeDateDropdown } from '@/leedon/tasks-split-view/components/TaskChangeDateDropdown';
import { useUpdateOneRecord } from '@/object-record/hooks/useUpdateOneRecord';
import { recordStoreFamilySelector } from '@/object-record/record-store/states/selectors/recordStoreFamilySelector';
import { useAtomFamilySelectorValue } from '@/ui/utilities/state/jotai/hooks/useAtomFamilySelectorValue';

type TaskDetailActionsProps = {
  taskId: string;
  onCompleted: (taskId: string) => void;
  onCreateFollowUp: (taskId: string) => void;
};

export const TaskDetailActions = ({
  taskId,
  onCompleted,
  onCreateFollowUp,
}: TaskDetailActionsProps) => {
  const { updateOneRecord } = useUpdateOneRecord();

  const status = useAtomFamilySelectorValue(recordStoreFamilySelector, {
    recordId: taskId,
    fieldName: 'status',
  });
  const dueAt = useAtomFamilySelectorValue(recordStoreFamilySelector, {
    recordId: taskId,
    fieldName: 'dueAt',
  });

  const isDone = status === 'DONE';

  const updateStatus = (newStatus: 'DONE' | 'TODO') =>
    updateOneRecord({
      objectNameSingular: CoreObjectNameSingular.Task,
      idToUpdate: taskId,
      updateOneRecordInput: { status: newStatus },
    });

  const handleMarkComplete = () => {
    onCompleted(taskId);
    void updateStatus('DONE');
  };

  return (
    <>
      {isDone ? (
        <Button
          variant="outline"
          color="neutral"
          size="sm"
          startIcon={<IconRefresh size={14} />}
          onClick={() => void updateStatus('TODO')}
        >
          {t`Reopen`}
        </Button>
      ) : (
        <Button
          variant="solid"
          color="accent"
          size="sm"
          startIcon={<IconCheck size={14} />}
          onClick={handleMarkComplete}
        >
          {t`Mark Complete`}
        </Button>
      )}
      <TaskChangeDateDropdown
        taskId={taskId}
        dueAt={isString(dueAt) ? dueAt : null}
      />
      <Button
        variant="outline"
        color="neutral"
        size="sm"
        startIcon={<IconPlus size={14} />}
        onClick={() => onCreateFollowUp(taskId)}
      >
        {t`Create Follow-Up Task`}
      </Button>
    </>
  );
};
