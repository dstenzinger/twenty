import { type NoteListItem } from '@/leedon/notes-split-view/types/NoteListItem';
import { filterNotes } from '@/leedon/notes-split-view/utils/filterNotes';

const buildNote = (
  overrides: Partial<NoteListItem> & { id: string },
): NoteListItem => ({
  title: '',
  preview: '',
  updatedAt: '2026-12-17T10:00:00.000Z',
  authorName: '',
  ...overrides,
});

const notes = [
  buildNote({
    id: 'greenwich',
    title: '(25.10.13) - Intro. Greenwich Capital Group',
    preview: 'Sector focus includes aerospace and automotive',
  }),
  buildNote({
    id: 'kwm',
    title: '(25.10.10) - KWM IOI Feedback',
    preview: 'Process was highly competitive with 50+ bids',
  }),
];

const getIds = (filteredNotes: NoteListItem[]) =>
  filteredNotes.map((note) => note.id);

describe('filterNotes', () => {
  it('keeps every note when the search is blank', () => {
    expect(getIds(filterNotes(notes, '   '))).toEqual(['greenwich', 'kwm']);
  });

  it('matches words in the body as well as the title', () => {
    expect(getIds(filterNotes(notes, 'aerospace'))).toEqual(['greenwich']);
  });

  it('needs every word to match, in any order and case', () => {
    expect(getIds(filterNotes(notes, 'bids kwm'))).toEqual(['kwm']);
    expect(getIds(filterNotes(notes, 'kwm aerospace'))).toEqual([]);
  });
});
