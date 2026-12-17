import { styled } from '@linaria/react';
import { isDefined } from 'twenty-shared/utils';
import { themeCssVariables } from 'twenty-ui/theme';

const StyledChip = styled.button<{ isSelected: boolean }>`
  align-items: center;
  background: ${({ isSelected }) =>
    isSelected
      ? themeCssVariables.background.transparent.blue
      : themeCssVariables.background.primary};
  border: 1px solid
    ${({ isSelected }) =>
      isSelected
        ? themeCssVariables.color.blue
        : themeCssVariables.border.color.medium};
  border-radius: ${themeCssVariables.border.radius.pill};
  color: ${({ isSelected }) =>
    isSelected
      ? themeCssVariables.color.blue
      : themeCssVariables.font.color.secondary};
  cursor: pointer;
  display: inline-flex;
  font-family: inherit;
  font-size: ${themeCssVariables.font.size.sm};
  font-weight: ${themeCssVariables.font.weight.medium};
  gap: ${themeCssVariables.spacing[1]};
  height: 24px;
  padding: 0 ${themeCssVariables.spacing[2]};
  white-space: nowrap;

  &:hover {
    border-color: ${themeCssVariables.border.color.strong};
  }
`;

const StyledDot = styled.span`
  border-radius: 50%;
  flex-shrink: 0;
  height: 8px;
  width: 8px;
`;

const StyledCount = styled.span<{ isEmpty: boolean }>`
  color: ${({ isEmpty }) =>
    isEmpty
      ? themeCssVariables.font.color.extraLight
      : themeCssVariables.font.color.tertiary};
  font-variant-numeric: tabular-nums;
`;

type TargetsPipelineChipProps = {
  label: string;
  count?: number;
  isSelected: boolean;
  dotColor?: string;
  onClick: () => void;
};

export const TargetsPipelineChip = ({
  label,
  count,
  isSelected,
  dotColor,
  onClick,
}: TargetsPipelineChipProps) => (
  <StyledChip
    type="button"
    isSelected={isSelected}
    aria-pressed={isSelected}
    onClick={onClick}
  >
    {isDefined(dotColor) && <StyledDot style={{ background: dotColor }} />}
    {label}
    {isDefined(count) && (
      <StyledCount isEmpty={count === 0}>{count}</StyledCount>
    )}
  </StyledChip>
);
