import { styled } from '@linaria/react';
import { useMemo } from 'react';

import { OriginationsKpiExportBar } from '@/leedon/originations-kpi-export/components/OriginationsKpiExportBar';
import { MILESTONE_OBJECT_NAME_SINGULAR } from '@/leedon/originations-kpi-export/constants/MilestoneObjectNameSingular';
import { TargetsPipelineBar } from '@/leedon/targets-pipeline/components/TargetsPipelineBar';
import { RecordIndexMetricTile } from '@/leedon/record-index-metrics/components/RecordIndexMetricTile';
import { RECORD_INDEX_METRICS_CONFIG } from '@/leedon/record-index-metrics/constants/RecordIndexMetricsConfig';
import { useFindViewIdByName } from '@/leedon/record-index-metrics/hooks/useFindViewIdByName';
import { type RecordIndexMetricDefinition } from '@/leedon/record-index-metrics/types/RecordIndexMetricDefinition';
import { getMetricDateContext } from '@/leedon/record-index-metrics/utils/getMetricDateContext';
import { useRecordIndexContextOrThrow } from '@/object-record/record-index/contexts/RecordIndexContext';
import { useFindManyRecordIndexTableParams } from '@/object-record/record-index/hooks/useFindManyRecordIndexTableParams';
import { useChangeView } from '@/views/hooks/useChangeView';
import { CoreObjectNameSingular } from 'twenty-shared/types';
import { isDefined } from 'twenty-shared/utils';
import { themeCssVariables } from 'twenty-ui/theme';

const StyledStrip = styled.div`
  display: flex;
  flex-shrink: 0;
  flex-wrap: wrap;
  gap: ${themeCssVariables.spacing[2]};
  padding: ${themeCssVariables.spacing[2]} ${themeCssVariables.spacing[3]};
`;

type RecordIndexMetricsStripContentProps = {
  metrics: RecordIndexMetricDefinition[];
};

const RecordIndexMetricsStripContent = ({
  metrics,
}: RecordIndexMetricsStripContentProps) => {
  const { objectNameSingular, objectMetadataItem, recordIndexId } =
    useRecordIndexContextOrThrow();

  // Current view filters + filter groups + search box, already combined upstream.
  const { filter: viewFilter } = useFindManyRecordIndexTableParams(
    objectNameSingular,
    recordIndexId,
  );

  const dates = useMemo(() => getMetricDateContext(), []);
  const { changeView } = useChangeView();
  const { findViewIdByName } = useFindViewIdByName(objectMetadataItem.id);

  return (
    <StyledStrip data-testid="record-index-metrics-strip">
      {metrics.map((metric) => {
        const viewId = isDefined(metric.viewName)
          ? findViewIdByName(metric.viewName)
          : undefined;

        return (
          <RecordIndexMetricTile
            key={metric.key}
            objectNameSingular={objectNameSingular}
            viewFilter={viewFilter}
            metric={metric}
            dates={dates}
            onClick={isDefined(viewId) ? () => changeView(viewId) : undefined}
          />
        );
      })}
    </StyledStrip>
  );
};

// Targets get the pipeline bar and Milestones the KPI export; other objects render nothing (and run no
// queries) without a config entry.
export const RecordIndexMetricsStrip = () => {
  const { objectNameSingular } = useRecordIndexContextOrThrow();

  if (objectNameSingular === CoreObjectNameSingular.Opportunity) {
    return <TargetsPipelineBar />;
  }

  if (objectNameSingular === MILESTONE_OBJECT_NAME_SINGULAR) {
    return <OriginationsKpiExportBar />;
  }

  const metrics = RECORD_INDEX_METRICS_CONFIG[objectNameSingular];

  if (!isDefined(metrics) || metrics.length === 0) {
    return null;
  }

  return <RecordIndexMetricsStripContent metrics={metrics} />;
};
