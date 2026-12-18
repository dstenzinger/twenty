import { isNonEmptyString } from '@sniptt/guards';

import { type Note } from '@/activities/types/Note';
import { type NoteListItem } from '@/leedon/notes-split-view/types/NoteListItem';
import { getNotePreview } from '@/leedon/notes-split-view/utils/getNotePreview';

type ActorName = { name?: string | null } | null | undefined;

export type NoteWithActors = Note & {
  createdBy?: ActorName;
  updatedBy?: ActorName;
};

// The list sorts by last change, so the name shown is whoever made it
export const toNoteListItem = (note: NoteWithActors): NoteListItem => {
  const updatedByName = note.updatedBy?.name ?? '';

  return {
    id: note.id,
    title: note.title ?? '',
    preview: getNotePreview(note),
    updatedAt: note.updatedAt,
    authorName: isNonEmptyString(updatedByName)
      ? updatedByName
      : (note.createdBy?.name ?? ''),
  };
};
