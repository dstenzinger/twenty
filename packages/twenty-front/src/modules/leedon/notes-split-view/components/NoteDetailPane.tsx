import { styled } from '@linaria/react';
import { t } from '@lingui/core/macro';
import { CoreObjectNameSingular } from 'twenty-shared/types';
import { isDefined } from 'twenty-shared/utils';
import { themeCssVariables } from 'twenty-ui/theme';

import { RouteContextStoreProviderEffect } from '@/context-store/components/RouteContextStoreProviderEffect';
import { ContextStoreComponentInstanceContext } from '@/context-store/states/contexts/ContextStoreComponentInstanceContext';
import { NOTES_SPLIT_VIEW_INSTANCE_ID } from '@/leedon/notes-split-view/constants/NotesSplitViewInstanceId';
import { useObjectMetadataItem } from '@/object-metadata/hooks/useObjectMetadataItem';
import { WorkspaceSurfaceContext } from '@/ui/layout/contexts/WorkspaceSurfaceContext';
import { RecordShowPageContent } from '~/pages/object-record/RecordShowPageContent';

// Its own surface and context store, so the open note never becomes the index
// page's selection and its tabs never write to the index page's URL
const NOTES_SPLIT_VIEW_SURFACE = {
  type: 'main' as const,
  instanceId: NOTES_SPLIT_VIEW_INSTANCE_ID,
  ownsRouteLocation: false,
};

const NOTES_SPLIT_VIEW_CONTEXT_STORE = {
  instanceId: NOTES_SPLIT_VIEW_INSTANCE_ID,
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

type NoteDetailPaneProps = {
  noteId: string | undefined;
};

export const NoteDetailPane = ({ noteId }: NoteDetailPaneProps) => {
  const { objectMetadataItem } = useObjectMetadataItem({
    objectNameSingular: CoreObjectNameSingular.Note,
  });

  if (!isDefined(noteId)) {
    return (
      <StyledPane>
        <StyledEmptyState>{t`Select a note to read it`}</StyledEmptyState>
      </StyledPane>
    );
  }

  return (
    <StyledPane>
      <WorkspaceSurfaceContext.Provider value={NOTES_SPLIT_VIEW_SURFACE}>
        <ContextStoreComponentInstanceContext.Provider
          value={NOTES_SPLIT_VIEW_CONTEXT_STORE}
        >
          <RouteContextStoreProviderEffect
            objectMetadataItem={objectMetadataItem}
            isRecordIndexPage={false}
            isRecordShowPage
            isStandalonePage={false}
            isSettingsPage={false}
          />
          <RecordShowPageContent
            key={noteId}
            parameters={{
              objectNameSingular: CoreObjectNameSingular.Note,
              objectRecordId: noteId,
            }}
            headerTitleMode="record-title"
          />
        </ContextStoreComponentInstanceContext.Provider>
      </WorkspaceSurfaceContext.Provider>
    </StyledPane>
  );
};
