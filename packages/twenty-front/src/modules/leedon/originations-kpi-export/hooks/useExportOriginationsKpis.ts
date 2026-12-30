import { t } from '@lingui/core/macro';
import { saveAs } from 'file-saver';
import { useCallback, useState } from 'react';
import { type RecordGqlFields } from 'twenty-shared/types';
import { useToast } from 'twenty-ui/components/feedback';

import { MILESTONE_OBJECT_NAME_SINGULAR } from '@/leedon/originations-kpi-export/constants/MilestoneObjectNameSingular';
import { ORIGINATIONS_KPI_TEMPLATE_LAYOUT } from '@/leedon/originations-kpi-export/constants/OriginationsKpiTemplateLayout';
import { buildOriginationsKpiWorkbook } from '@/leedon/originations-kpi-export/utils/buildOriginationsKpiWorkbook';
import { getOriginationsKpiExportFileName } from '@/leedon/originations-kpi-export/utils/getOriginationsKpiExportFileName';
import { groupOriginationsKpiRows } from '@/leedon/originations-kpi-export/utils/groupOriginationsKpiRows';
import {
  type MilestoneExportRecord,
  toOriginationsKpiMilestones,
} from '@/leedon/originations-kpi-export/utils/toOriginationsKpiMilestones';
import { useLazyFetchAllRecords } from '@/object-record/hooks/useLazyFetchAllRecords';

const MILESTONE_EXPORT_RECORD_GQL_FIELDS: RecordGqlFields = {
  id: true,
  name: true,
  milestoneType: true,
  milestoneDate: true,
  notes: true,
  target: { id: true, name: true },
};

const XLSX_MIME_TYPE =
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

const toLocalIsoDate = (date: Date) =>
  [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');

export const useExportOriginationsKpis = () => {
  const [isExporting, setIsExporting] = useState(false);
  const { enqueueToast } = useToast();

  const { fetchAllRecords } = useLazyFetchAllRecords<MilestoneExportRecord>({
    objectNameSingular: MILESTONE_OBJECT_NAME_SINGULAR,
    recordGqlFields: MILESTONE_EXPORT_RECORD_GQL_FIELDS,
    orderBy: [{ milestoneDate: 'AscNullsLast' }],
    limit: 200,
  });

  const exportOriginationsKpis = useCallback(async () => {
    setIsExporting(true);

    try {
      const today = new Date();
      const [records, templateResponse] = await Promise.all([
        fetchAllRecords(),
        fetch(ORIGINATIONS_KPI_TEMPLATE_LAYOUT.templateUrl),
      ]);

      if (!templateResponse.ok) {
        throw new Error(t`Could not load the KPI export template.`);
      }

      const { sections, lastMonthIndex, outOfRangeCount } =
        groupOriginationsKpiRows({
          milestones: toOriginationsKpiMilestones(
            records as MilestoneExportRecord[],
          ),
          asOfIsoDate: toLocalIsoDate(today),
        });

      const workbook = await buildOriginationsKpiWorkbook({
        template: await templateResponse.arrayBuffer(),
        sections,
        lastMonthIndex,
      });

      saveAs(
        new Blob([workbook], { type: XLSX_MIME_TYPE }),
        getOriginationsKpiExportFileName(today),
      );

      if (outOfRangeCount > 0) {
        enqueueToast({
          variant: 'info',
          children: t`${outOfRangeCount} milestones fall outside Mar-25 to Dec-30 and were left out.`,
        });
      }
    } catch (error) {
      enqueueToast({
        variant: 'error',
        children:
          error instanceof Error
            ? error.message
            : t`The KPI export failed. Please try again.`,
      });
    } finally {
      setIsExporting(false);
    }
  }, [enqueueToast, fetchAllRecords]);

  return { exportOriginationsKpis, isExporting };
};
