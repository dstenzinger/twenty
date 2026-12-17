import { styled } from '@linaria/react';
import { t } from '@lingui/core/macro';
import { CoreObjectNameSingular } from 'twenty-shared/types';
import { isDefined } from 'twenty-shared/utils';
import { themeCssVariables } from 'twenty-ui/theme';

import { RouteContextStoreProviderEffect } from '@/context-store/components/RouteContextStoreProviderEffect';
import { ContextStoreComponentInstanceContext } from '@/context-store/states/contexts/ContextStoreComponentInstanceContext';
import { TaskDetailActions } from '@/leedon/tasks-split-view/components/TaskDetailActions';
import { TASKS_SPLIT_VIEW_INSTANCE_ID } from '@/leedon/tasks-split-view/constants/TasksSplitViewInstanceId';
import { useObjectMetadataItem } from '@/object-metadata/hooks/useObjectMetadataItem';
import { WorkspaceSurfaceContext } from '@/ui/layout/contexts/WorkspaceSurfaceContext';
import { RecordShowPageContent } from '~/pages/object-record/RecordShowPageContent';

// Its own surface and context store, so the open task never becomes the index
// page's selection and its tabs never write to the index page's URL
const TASKS_SPLIT_VIEW_SURFACE = {
  type: 'main' as const,
  instanceId: TASKS_SPLIT_VIEW_INSTANCE_ID,
  ownsRouteLocation: false,
};

const TASKS_SPLIT_VIEW_CONTEXT_STORE = {
  instanceId: TASKS_SPLIT_VIEW_INSTANCE_ID,
};

const StyledPane = styled.div`
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
  min-width: 0;
`;

const StyledEmptyState = styled.div`
  align-items: center;
  color: ${themeCssVariables.font.color.tertiary};
  display: flex;
  flex: 1;
  justify-content: center;
`;

type TaskDetailPaneProps = {
  taskId: string | undefined;
  onCompleted: (taskId: string) => void;
  onCreateFollowUp: (taskId: string) => void;
};

export const TaskDetailPane = ({
  taskId,
  onCompleted,
  onCreateFollowUp,
}: TaskDetailPaneProps) => {
  const { objectMetadataItem } = useObjectMetadataItem({
    objectNameSingular: CoreObjectNameSingular.Task,
  });

  if (!isDefined(taskId)) {
    return (
      <StyledPane>
        <StyledEmptyState>{t`Select a task to see its details`}</StyledEmptyState>
      </StyledPane>
    );
  }

  return (
    <StyledPane>
      <WorkspaceSurfaceContext.Provider value={TASKS_SPLIT_VIEW_SURFACE}>
        <ContextStoreComponentInstanceContext.Provider
          value={TASKS_SPLIT_VIEW_CONTEXT_STORE}
        >
          <RouteContextStoreProviderEffect
            objectMetadataItem={objectMetadataItem}
            isRecordIndexPage={false}
            isRecordShowPage
            isStandalonePage={false}
            isSettingsPage={false}
          />
          <RecordShowPageContent
            key={taskId}
            parameters={{
              objectNameSingular: CoreObjectNameSingular.Task,
              objectRecordId: taskId,
            }}
            headerTitleMode="record-title"
            headerActions={
              <TaskDetailActions
                taskId={taskId}
                onCompleted={onCompleted}
                onCreateFollowUp={onCreateFollowUp}
              />
            }
          />
        </ContextStoreComponentInstanceContext.Provider>
      </WorkspaceSurfaceContext.Provider>
    </StyledPane>
  );
};
