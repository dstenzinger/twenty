import { CoreObjectNameSingular } from 'twenty-shared/types';
import { useIsMobile } from 'twenty-ui/utilities';

import { INDEX_LAYOUT } from '@/leedon/index-layout/constants/IndexLayout';
import { notesIndexLayoutState } from '@/leedon/notes-split-view/states/notesIndexLayoutState';
import { tasksIndexLayoutState } from '@/leedon/tasks-split-view/states/tasksIndexLayoutState';
import { useWorkspaceSurface } from '@/ui/layout/hooks/useWorkspaceSurface';
import { useAtomState } from '@/ui/utilities/state/jotai/hooks/useAtomState';

// Tasks and Notes each remember their own Split / Table choice
export const useRecordIndexLayout = (objectNameSingular: string) => {
  const workspaceSurface = useWorkspaceSurface();
  const isMobile = useIsMobile();

  const [tasksIndexLayout, setTasksIndexLayout] = useAtomState(
    tasksIndexLayoutState,
  );
  const [notesIndexLayout, setNotesIndexLayout] = useAtomState(
    notesIndexLayoutState,
  );

  const isTaskIndex = objectNameSingular === CoreObjectNameSingular.Task;
  const isNoteIndex = objectNameSingular === CoreObjectNameSingular.Note;

  // Two columns do not fit a phone or the side panel, which keep the table
  const isSidePanel = workspaceSurface.type === 'side-panel';

  const hasSplitView =
    (isTaskIndex || isNoteIndex) && !isSidePanel && !isMobile;

  const indexLayout = isTaskIndex ? tasksIndexLayout : notesIndexLayout;
  const setIndexLayout = isTaskIndex
    ? setTasksIndexLayout
    : setNotesIndexLayout;

  return {
    hasSplitView,
    isSplitView: hasSplitView && indexLayout === INDEX_LAYOUT.SPLIT,
    isTaskIndexPage: isTaskIndex && !isSidePanel,
    indexLayout,
    setIndexLayout,
  };
};
