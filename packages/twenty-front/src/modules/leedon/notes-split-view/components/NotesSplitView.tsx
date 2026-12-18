import { styled } from '@linaria/react';
import { useState } from 'react';

import { NoteDetailPane } from '@/leedon/notes-split-view/components/NoteDetailPane';
import { NotesList } from '@/leedon/notes-split-view/components/NotesList';
import { useCreateNote } from '@/leedon/notes-split-view/hooks/useCreateNote';
import { useNotesList } from '@/leedon/notes-split-view/hooks/useNotesList';
import { filterNotes } from '@/leedon/notes-split-view/utils/filterNotes';
import { useOpenNewRecordTitleCell } from '@/object-record/record-title-cell/hooks/useOpenNewRecordTitleCell';

const StyledSplitView = styled.div`
  display: flex;
  flex: 1;
  min-height: 0;
  width: 100%;
`;

export const NotesSplitView = () => {
  const { notes, loading, totalCount, fetchMoreNotes, hasNextPage } =
    useNotesList();

  const [searchText, setSearchText] = useState('');
  const [selectedNoteId, setSelectedNoteId] = useState<string>();

  const { createNote } = useCreateNote();
  const { openNewRecordTitleCell } = useOpenNewRecordTitleCell();

  const visibleNotes = filterNotes(notes, searchText);

  // A note filtered out by the search stays open until another one is picked
  const displayedNoteId = selectedNoteId ?? visibleNotes[0]?.id;

  const handleCreateNote = async () => {
    const note = await createNote();

    setSearchText('');
    setSelectedNoteId(note.id);
    openNewRecordTitleCell({ recordId: note.id, fieldName: 'title' });
  };

  return (
    <StyledSplitView>
      <NotesList
        visibleNotes={visibleNotes}
        loading={loading}
        totalCount={totalCount}
        hasNextPage={hasNextPage}
        onLoadMore={() => void fetchMoreNotes()}
        searchText={searchText}
        onSearchTextChange={setSearchText}
        selectedNoteId={displayedNoteId}
        onSelectNote={setSelectedNoteId}
        onCreateNote={() => void handleCreateNote()}
      />
      <NoteDetailPane noteId={displayedNoteId} />
    </StyledSplitView>
  );
};
