import { styled } from '@linaria/react';
import { type ReactNode } from 'react';
import { themeCssVariables } from 'twenty-ui/theme';

import { TasksIndexLayoutToggle } from '@/leedon/tasks-split-view/components/TasksIndexLayoutToggle';

const StyledBar = styled.div`
  display: flex;
  width: 100%;
`;

// Matches the view bar's first row, so the toggle lines up with the view name
const StyledToggleCell = styled.div`
  border-bottom: 1px solid ${themeCssVariables.border.color.light};
  box-sizing: border-box;
  flex-shrink: 0;
  padding-left: ${themeCssVariables.spacing[2]};
`;

const StyledToggleRow = styled.div`
  align-items: center;
  display: flex;
  height: 39px;
`;

const StyledViewBar = styled.div`
  flex: 1;
  min-width: 0;
`;

const StyledFiller = styled.div`
  border-bottom: 1px solid ${themeCssVariables.border.color.light};
  flex: 1;
`;

type TasksIndexSecondaryBarProps = {
  viewBar?: ReactNode;
};

export const TasksIndexSecondaryBar = ({
  viewBar,
}: TasksIndexSecondaryBarProps) => (
  <StyledBar>
    <StyledToggleCell>
      <StyledToggleRow>
        <TasksIndexLayoutToggle />
      </StyledToggleRow>
    </StyledToggleCell>
    {viewBar ? <StyledViewBar>{viewBar}</StyledViewBar> : <StyledFiller />}
  </StyledBar>
);
