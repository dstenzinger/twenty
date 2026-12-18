import { styled } from '@linaria/react';
import { plural, t } from '@lingui/core/macro';
import { isNonEmptyString } from '@sniptt/guards';
import { LightButton } from 'twenty-ui/components/input';
import { IconNotes, IconPlus, IconSearch } from 'twenty-ui/icon';
import { Loader } from 'twenty-ui/primitives/feedback';
import { Button } from 'twenty-ui/primitives/input';
import { themeCssVariables } from 'twenty-ui/theme';

import { NoteListRow } from '@/leedon/notes-split-view/components/NoteListRow';
import { type NoteListItem } from '@/leedon/notes-split-view/types/NoteListItem';
import { TextInput } from '@/ui/input/components/TextInput';

const StyledPanel = styled.aside`
  background-color: ${themeCssVariables.background.primary};
  border-right: 1px solid ${themeCssVariables.border.color.medium};
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  height: 100%;
  width: 420px;
`;

const StyledHeader = styled.div`
  border-bottom: 1px solid ${themeCssVariables.border.color.light};
  display: flex;
  flex-direction: column;
  gap: ${themeCssVariables.spacing[3]};
  padding: ${themeCssVariables.spacing[4]};
`;

const StyledTitleRow = styled.div`
  align-items: center;
  display: flex;
  gap: ${themeCssVariables.spacing[3]};
`;

const StyledIconBadge = styled.div`
  align-items: center;
  background-color: ${themeCssVariables.color.orange};
  border-radius: 50%;
  color: ${themeCssVariables.font.color.inverted};
  display: flex;
  flex-shrink: 0;
  height: 32px;
  justify-content: center;
  width: 32px;
`;

const StyledTitleBlock = styled.div`
  display: flex;
  flex: 1;
  flex-direction: column;
`;

const StyledTitle = styled.span`
  color: ${themeCssVariables.font.color.primary};
  font-size: ${themeCssVariables.font.size.lg};
  font-weight: ${themeCssVariables.font.weight.semiBold};
`;

const StyledSubtitle = styled.span`
  color: ${themeCssVariables.font.color.tertiary};
`;

const StyledList = styled.div`
  flex: 1;
  overflow-y: auto;
`;

const StyledState = styled.div`
  color: ${themeCssVariables.font.color.tertiary};
  display: flex;
  justify-content: center;
  padding: ${themeCssVariables.spacing[6]} ${themeCssVariables.spacing[4]};
`;

const StyledFooter = styled.div`
  display: flex;
  justify-content: center;
  padding: ${themeCssVariables.spacing[3]};
`;

type NotesListProps = {
  visibleNotes: NoteListItem[];
  loading: boolean;
  totalCount: number;
  hasNextPage: boolean;
  onLoadMore: () => void;
  searchText: string;
  onSearchTextChange: (searchText: string) => void;
  selectedNoteId?: string;
  onSelectNote: (noteId: string) => void;
  onCreateNote: () => void;
};

export const NotesList = ({
  visibleNotes,
  loading,
  totalCount,
  hasNextPage,
  onLoadMore,
  searchText,
  onSearchTextChange,
  selectedNoteId,
  onSelectNote,
  onCreateNote,
}: NotesListProps) => {
  const isSearching = isNonEmptyString(searchText.trim());
  const itemCount = isSearching ? visibleNotes.length : totalCount;

  const itemCountLabel = plural(itemCount, {
    one: '# item',
    other: '# items',
  });

  return (
    <StyledPanel aria-label={t`Notes`}>
      <StyledHeader>
        <StyledTitleRow>
          <StyledIconBadge>
            <IconNotes size={18} />
          </StyledIconBadge>
          <StyledTitleBlock>
            <StyledTitle>{t`Notes`}</StyledTitle>
            <StyledSubtitle>
              {t`${itemCountLabel} · Sorted by last modified`}
            </StyledSubtitle>
          </StyledTitleBlock>
          <Button
            variant="outline"
            color="neutral"
            size="sm"
            startIcon={<IconPlus size={14} />}
            onClick={onCreateNote}
          >
            {t`New`}
          </Button>
        </StyledTitleRow>
        <TextInput
          aria-label={t`Search notes`}
          placeholder={t`Search titles and text...`}
          value={searchText}
          onChange={onSearchTextChange}
          LeftIcon={IconSearch}
          fullWidth
        />
      </StyledHeader>
      <StyledList>
        {loading && visibleNotes.length === 0 ? (
          <StyledState>
            <Loader />
          </StyledState>
        ) : visibleNotes.length === 0 ? (
          <StyledState>
            {isSearching ? t`No matching notes` : t`No notes yet`}
          </StyledState>
        ) : (
          <>
            {visibleNotes.map((note) => (
              <NoteListRow
                key={note.id}
                note={note}
                isSelected={note.id === selectedNoteId}
                onSelect={onSelectNote}
              />
            ))}
            {hasNextPage && (
              <StyledFooter>
                <LightButton onClick={onLoadMore}>{t`Load more`}</LightButton>
              </StyledFooter>
            )}
          </>
        )}
      </StyledList>
    </StyledPanel>
  );
};
