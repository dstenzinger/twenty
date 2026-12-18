import { styled } from '@linaria/react';
import { type ReactNode } from 'react';
import { themeCssVariables } from 'twenty-ui/theme';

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

type IndexLayoutSecondaryBarProps = {
  layoutToggle: ReactNode;
  viewBar?: ReactNode;
};

export const IndexLayoutSecondaryBar = ({
  layoutToggle,
  viewBar,
}: IndexLayoutSecondaryBarProps) => (
  <StyledBar>
    <StyledToggleCell>
      <StyledToggleRow>{layoutToggle}</StyledToggleRow>
    </StyledToggleCell>
    {viewBar ? <StyledViewBar>{viewBar}</StyledViewBar> : <StyledFiller />}
  </StyledBar>
);
