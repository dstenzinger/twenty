import { type NoteListItem } from '@/leedon/notes-split-view/types/NoteListItem';

export const filterNotes = (notes: NoteListItem[], searchText: string) => {
  const searchWords = searchText.trim().toLowerCase().split(/\s+/);

  if (searchWords.length === 1 && searchWords[0] === '') {
    return notes;
  }

  return notes.filter((note) => {
    const searchableText = `${note.title} ${note.preview}`.toLowerCase();

    return searchWords.every((searchWord) =>
      searchableText.includes(searchWord),
    );
  });
};
