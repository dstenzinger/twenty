import {
  type NoteWithActors,
  toNoteListItem,
} from '@/leedon/notes-split-view/utils/toNoteListItem';

const buildNote = (overrides: Partial<NoteWithActors>): NoteWithActors => ({
  __typename: 'Note',
  id: 'note-1',
  createdAt: '2026-12-01T10:00:00.000Z',
  updatedAt: '2026-12-17T10:00:00.000Z',
  title: 'Intro call',
  ...overrides,
});

describe('toNoteListItem', () => {
  it('reads the preview from the rich text body', () => {
    const blocknote = JSON.stringify([
      {
        type: 'paragraph',
        content: [{ type: 'text', text: 'Firm focuses on industrials' }],
      },
    ]);

    expect(
      toNoteListItem(buildNote({ bodyV2: { blocknote, markdown: null } }))
        .preview,
    ).toBe('Firm focuses on industrials');
  });

  it('falls back to markdown when there is no rich text', () => {
    expect(
      toNoteListItem(
        buildNote({ bodyV2: { blocknote: null, markdown: ' Called back ' } }),
      ).preview,
    ).toBe('Called back');
  });

  it('names whoever changed the note last, else its author', () => {
    expect(
      toNoteListItem(
        buildNote({
          createdBy: { name: 'Rich' },
          updatedBy: { name: 'Dylan' },
        }),
      ).authorName,
    ).toBe('Dylan');

    expect(
      toNoteListItem(
        buildNote({ createdBy: { name: 'Rich' }, updatedBy: { name: '' } }),
      ).authorName,
    ).toBe('Rich');
  });
});
