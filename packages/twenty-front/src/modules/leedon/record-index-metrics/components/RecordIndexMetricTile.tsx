import { styled } from '@linaria/react';

import { type MetricDateContext } from '@/leedon/record-index-metrics/types/MetricDateContext';
import { type RecordIndexMetricDefinition } from '@/leedon/record-index-metrics/types/RecordIndexMetricDefinition';
import { useAggregateRecords } from '@/object-record/hooks/useAggregateRecords';
import { AggregateOperations } from '@/object-record/record-table/constants/AggregateOperations';
import { type RecordGqlOperationFilter } from 'twenty-shared/types';
import { combineFilters, isDefined } from 'twenty-shared/utils';
import { themeCssVariables } from 'twenty-ui/theme';

const StyledTile = styled.button<{ clickable: boolean }>`
  align-items: flex-start;
  background: ${themeCssVariables.background.secondary};
  border: 1px solid ${themeCssVariables.border.color.light};
  border-radius: ${themeCssVariables.border.radius.md};
  cursor: ${({ clickable }) => (clickable ? 'pointer' : 'default')};
  display: flex;
  flex-direction: column;
  font-family: inherit;
  gap: 2px;
  min-width: 112px;
  padding: ${themeCssVariables.spacing[2]} ${themeCssVariables.spacing[3]};
  text-align: left;

  &:hover {
    border-color: ${({ clickable }) =>
      clickable
        ? themeCssVariables.border.color.strong
        : themeCssVariables.border.color.light};
  }
`;

const StyledLabel = styled.span`
  color: ${themeCssVariables.font.color.tertiary};
  font-size: ${themeCssVariables.font.size.xs};
  font-weight: ${themeCssVariables.font.weight.medium};
`;

const StyledValue = styled.span<{ alert: boolean }>`
  color: ${({ alert }) =>
    alert
      ? themeCssVariables.font.color.danger
      : themeCssVariables.font.color.primary};
  font-size: ${themeCssVariables.font.size.xl};
  font-variant-numeric: tabular-nums;
  font-weight: ${themeCssVariables.font.weight.semiBold};
  line-height: 1.2;
`;

const COUNT_AGGREGATE = { id: [AggregateOperations.COUNT] };

const useMetricCount = (
  objectNameSingular: string,
  filter: RecordGqlOperationFilter | undefined,
  skip = false,
) => {
  const { data } = useAggregateRecords<{
    id: { COUNT?: number | string };
  }>({
    objectNameSingular,
    filter,
    recordGqlFieldsAggregate: COUNT_AGGREGATE,
    skip,
  });

  const rawCount = data?.id?.COUNT;

  return isDefined(rawCount) ? Number(rawCount) : undefined;
};

type RecordIndexMetricTileProps = {
  objectNameSingular: string;
  viewFilter: RecordGqlOperationFilter | undefined;
  metric: RecordIndexMetricDefinition;
  dates: MetricDateContext;
  onClick?: () => void;
};

export const RecordIndexMetricTile = ({
  objectNameSingular,
  viewFilter,
  metric,
  dates,
  onClick,
}: RecordIndexMetricTileProps) => {
  const isRatio = metric.kind === 'ratio';

  const count = useMetricCount(
    objectNameSingular,
    combineFilters([viewFilter ?? {}, metric.filter(dates)]),
  );

  const denominatorCount = useMetricCount(
    objectNameSingular,
    combineFilters([viewFilter ?? {}, metric.denominatorFilter?.(dates) ?? {}]),
    !isRatio,
  );

  let display = '–';

  if (!isRatio && isDefined(count)) {
    display = count.toLocaleString();
  }

  if (
    isRatio &&
    isDefined(count) &&
    isDefined(denominatorCount) &&
    denominatorCount > 0
  ) {
    display = `${Math.round((100 * count) / denominatorCount)}%`;
  }

  const alert = metric.alertWhenPositive === true && (count ?? 0) > 0;
  const clickable = isDefined(onClick);

  return (
    <StyledTile
      type="button"
      clickable={clickable}
      onClick={onClick}
      title={clickable ? `Open "${metric.viewName}"` : undefined}
      data-testid={`record-index-metric-${metric.key}`}
    >
      <StyledLabel>{metric.label}</StyledLabel>
      <StyledValue alert={alert}>{display}</StyledValue>
    </StyledTile>
  );
};
