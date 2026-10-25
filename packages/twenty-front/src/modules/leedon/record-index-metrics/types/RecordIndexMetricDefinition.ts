import { type MetricDateContext } from '@/leedon/record-index-metrics/types/MetricDateContext';
import { type RecordGqlOperationFilter } from 'twenty-shared/types';

export type RecordIndexMetricDefinition = {
  key: string;
  label: string;
  // count = number of records matching view filter AND this filter
  // ratio = count(filter) / count(denominatorFilter), both within the view
  kind: 'count' | 'ratio';
  filter: (dates: MetricDateContext) => RecordGqlOperationFilter;
  denominatorFilter?: (dates: MetricDateContext) => RecordGqlOperationFilter;
  // tile turns to the danger colour when the count is above zero
  alertWhenPositive?: boolean;
  // name of a saved view to open when the tile is clicked
  viewName?: string;
};
