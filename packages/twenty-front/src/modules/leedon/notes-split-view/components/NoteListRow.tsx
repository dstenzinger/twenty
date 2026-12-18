import { styled } from '@linaria/react';
import { t } from '@lingui/core/macro';
import { isNonEmptyString } from '@sniptt/guards';
import { themeCssVariables } from 'twenty-ui/theme';

import { type NoteListItem } from '@/leedon/notes-split-view/types/NoteListItem';
import { beautifyExactDateTime } from '~/utils/date-utils';

const StyledRow = styled.button<{ isSelected: boolean }>`
  background-color: ${({ isSelected }) =>
    isSelected
      ? themeCssVariables.background.transparent.light
      : 'transparent'};
  border: none;
  border-bottom: 1px solid ${themeCssVariables.border.color.light};
  box-shadow: ${({ isSelected }) =>
    isSelected ? `inset 3px 0 0 ${themeCssVariables.color.blue}` : 'none'};
  cursor: pointer;
  display: flex;
  flex-direction: column;
  font-family: inherit;
  gap: 2px;
  padding: ${themeCssVariables.spacing[3]} ${themeCssVariables.spacing[4]};
  text-align: left;
  width: 100%;

  &:hover {
    background-color: ${themeCssVariables.background.transparent.lighter};
  }
`;

const StyledTitle = styled.span<{ isPlaceholder: boolean }>`
  color: ${({ isPlaceholder }) =>
    isPlaceholder
      ? themeCssVariables.font.color.light
      : themeCssVariables.color.blue};
  font-size: ${themeCssVariables.font.size.md};
  font-weight: ${themeCssVariables.font.weight.medium};
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const StyledMeta = styled.span`
  color: ${themeCssVariables.font.color.tertiary};
  font-size: ${themeCssVariables.font.size.sm};
`;

const StyledPreview = styled.span`
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  color: ${themeCssVariables.font.color.secondary};
  display: -webkit-box;
  font-size: ${themeCssVariables.font.size.sm};
  line-height: 1.45;
  overflow: hidden;
  padding-top: 2px;
`;

type NoteListRowProps = {
  note: NoteListItem;
  isSelected: boolean;
  onSelect: (noteId: string) => void;
};

export const NoteListRow = ({
  note,
  isSelected,
  onSelect,
}: NoteListRowProps) => {
  const updatedAt = beautifyExactDateTime(note.updatedAt);
  const authorName = note.authorName;

  return (
    <StyledRow
      type="button"
      isSelected={isSelected}
      aria-current={isSelected ? 'true' : undefined}
      onClick={() => onSelect(note.id)}
    >
      <StyledTitle isPlaceholder={!isNonEmptyString(note.title)}>
        {isNonEmptyString(note.title) ? note.title : t`Untitled`}
      </StyledTitle>
      <StyledMeta>
        {isNonEmptyString(authorName)
          ? t`${updatedAt} by ${authorName}`
          : updatedAt}
      </StyledMeta>
      {isNonEmptyString(note.preview) && (
        <StyledPreview>{note.preview}</StyledPreview>
      )}
    </StyledRow>
  );
};
