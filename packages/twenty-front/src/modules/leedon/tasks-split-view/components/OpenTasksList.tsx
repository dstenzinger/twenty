import { styled } from '@linaria/react';
import { plural, t } from '@lingui/core/macro';

import { OpenTaskRow } from '@/activities/tasks/components/OpenTaskRow';
import { type Task } from '@/activities/types/Task';
import { OPEN_TASKS_FILTER_OPTION } from '@/leedon/tasks-split-view/constants/OpenTasksFilter';
import { type OpenTasksFilterOption } from '@/leedon/tasks-split-view/types/OpenTasksFilterOption';
import { TextInput } from '@/ui/input/components/TextInput';
import { isNonEmptyString } from '@sniptt/guards';
import { LightButton } from 'twenty-ui/components/input';
import { IconCheckbox, IconSearch } from 'twenty-ui/icon';
import { Loader } from 'twenty-ui/primitives/feedback';
import { SegmentedControl } from 'twenty-ui/primitives/input';
import { MOBILE_VIEWPORT, themeCssVariables } from 'twenty-ui/theme';

const StyledPanel = styled.aside<{ placement: 'left' | 'right' }>`
  background-color: ${themeCssVariables.background.primary};
  border-left: ${({ placement }) =>
    placement === 'right'
      ? `1px solid ${themeCssVariables.border.color.medium}`
      : 'none'};
  border-right: ${({ placement }) =>
    placement === 'left'
      ? `1px solid ${themeCssVariables.border.color.medium}`
      : 'none'};
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  height: 100%;
  width: 380px;

  @media (max-width: ${MOBILE_VIEWPORT}px) {
    display: ${({ placement }) => (placement === 'right' ? 'none' : 'flex')};
    width: 100%;
  }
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
  background-color: ${themeCssVariables.color.green};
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

type OpenTasksListProps = {
  placement: 'left' | 'right';
  visibleTasks: Task[];
  loading: boolean;
  totalCount: number;
  hasNextPage: boolean;
  onLoadMore: () => void;
  searchText: string;
  onSearchTextChange: (searchText: string) => void;
  filterOption: OpenTasksFilterOption;
  onFilterOptionChange: (filterOption: OpenTasksFilterOption) => void;
  selectedTaskId?: string;
  onSelectTask?: (taskId: string) => void;
};

export const OpenTasksList = ({
  placement,
  visibleTasks,
  loading,
  totalCount,
  hasNextPage,
  onLoadMore,
  searchText,
  onSearchTextChange,
  filterOption,
  onFilterOptionChange,
  selectedTaskId,
  onSelectTask,
}: OpenTasksListProps) => {
  const isOverdueOnly = filterOption === OPEN_TASKS_FILTER_OPTION.OVERDUE;
  const isSearching = isNonEmptyString(searchText.trim());

  const itemCount =
    isOverdueOnly || isSearching ? visibleTasks.length : totalCount;

  const itemCountLabel = plural(itemCount, {
    one: '# item',
    other: '# items',
  });

  const filterOptions = [
    { value: OPEN_TASKS_FILTER_OPTION.ALL, label: t`All open` },
    { value: OPEN_TASKS_FILTER_OPTION.OVERDUE, label: t`Overdue` },
  ];

  const emptyStateLabel = isSearching
    ? t`No matching tasks`
    : isOverdueOnly
      ? t`No overdue tasks`
      : t`No open tasks`;

  return (
    <StyledPanel placement={placement} aria-label={t`Open tasks`}>
      <StyledHeader>
        <StyledTitleRow>
          <StyledIconBadge>
            <IconCheckbox size={18} />
          </StyledIconBadge>
          <StyledTitleBlock>
            <StyledTitle>
              {isOverdueOnly ? t`Overdue Tasks` : t`Open Tasks`}
            </StyledTitle>
            <StyledSubtitle>{itemCountLabel}</StyledSubtitle>
          </StyledTitleBlock>
          <SegmentedControl
            aria-label={t`Tasks to show`}
            itemWidth="content"
            options={filterOptions}
            value={filterOption}
            onValueChange={onFilterOptionChange}
          />
        </StyledTitleRow>
        <TextInput
          aria-label={t`Search open tasks`}
          placeholder={t`Search this list...`}
          value={searchText}
          onChange={onSearchTextChange}
          LeftIcon={IconSearch}
          fullWidth
        />
      </StyledHeader>
      <StyledList>
        {loading && visibleTasks.length === 0 ? (
          <StyledState>
            <Loader />
          </StyledState>
        ) : visibleTasks.length === 0 ? (
          <StyledState>{emptyStateLabel}</StyledState>
        ) : (
          <>
            {visibleTasks.map((task) => (
              <OpenTaskRow
                key={task.id}
                task={task}
                isSelected={task.id === selectedTaskId}
                onSelect={onSelectTask}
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
