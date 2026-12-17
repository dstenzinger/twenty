import { styled } from '@linaria/react';
import { isDefined } from 'twenty-shared/utils';
import { themeCssVariables } from 'twenty-ui/theme';

const StyledTile = styled.button<{ isClickable: boolean; isSelected: boolean }>`
  align-items: flex-start;
  background: ${themeCssVariables.background.secondary};
  border: 1px solid
    ${({ isSelected }) =>
      isSelected
        ? themeCssVariables.color.blue
        : themeCssVariables.border.color.light};
  border-radius: ${themeCssVariables.border.radius.md};
  cursor: ${({ isClickable }) => (isClickable ? 'pointer' : 'default')};
  display: flex;
  flex-direction: column;
  font-family: inherit;
  gap: 2px;
  min-width: 112px;
  padding: ${themeCssVariables.spacing[2]} ${themeCssVariables.spacing[3]};
  text-align: left;

  &:hover {
    border-color: ${({ isClickable, isSelected }) =>
      isSelected
        ? themeCssVariables.color.blue
        : isClickable
          ? themeCssVariables.border.color.strong
          : themeCssVariables.border.color.light};
  }
`;

const StyledLabel = styled.span`
  color: ${themeCssVariables.font.color.tertiary};
  font-size: ${themeCssVariables.font.size.xs};
  font-weight: ${themeCssVariables.font.weight.medium};
`;

const StyledValue = styled.span<{ isAlert: boolean }>`
  color: ${({ isAlert }) =>
    isAlert
      ? themeCssVariables.font.color.danger
      : themeCssVariables.font.color.primary};
  font-size: ${themeCssVariables.font.size.xl};
  font-variant-numeric: tabular-nums;
  font-weight: ${themeCssVariables.font.weight.semiBold};
  line-height: 1.2;
`;

const StyledHint = styled.span`
  color: ${themeCssVariables.font.color.light};
  font-size: ${themeCssVariables.font.size.xs};
`;

type TargetsPipelineTileProps = {
  label: string;
  value: string;
  hint?: string;
  isAlert?: boolean;
  isSelected?: boolean;
  onClick?: () => void;
};

export const TargetsPipelineTile = ({
  label,
  value,
  hint,
  isAlert = false,
  isSelected = false,
  onClick,
}: TargetsPipelineTileProps) => (
  <StyledTile
    type="button"
    isClickable={isDefined(onClick)}
    isSelected={isSelected}
    aria-pressed={isDefined(onClick) ? isSelected : undefined}
    onClick={onClick}
  >
    <StyledLabel>{label}</StyledLabel>
    <StyledValue isAlert={isAlert}>{value}</StyledValue>
    {isDefined(hint) && <StyledHint>{hint}</StyledHint>}
  </StyledTile>
);
