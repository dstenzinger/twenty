import { styled } from '@linaria/react';
import { t } from '@lingui/core/macro';
import { IconFileExport } from 'twenty-ui/icon';
import { Button } from 'twenty-ui/primitives/input';
import { themeCssVariables } from 'twenty-ui/theme';

import { useExportOriginationsKpis } from '@/leedon/originations-kpi-export/hooks/useExportOriginationsKpis';

const StyledBar = styled.div`
  align-items: center;
  display: flex;
  flex-shrink: 0;
  gap: ${themeCssVariables.spacing[2]};
  padding: ${themeCssVariables.spacing[2]} ${themeCssVariables.spacing[3]};
`;

export const OriginationsKpiExportBar = () => {
  const { exportOriginationsKpis, isExporting } = useExportOriginationsKpis();

  return (
    <StyledBar data-testid="originations-kpi-export-bar">
      <Button
        variant="outline"
        color="neutral"
        size="sm"
        startIcon={<IconFileExport size={14} />}
        loading={isExporting}
        onClick={() => void exportOriginationsKpis()}
      >
        {isExporting ? t`Exporting...` : t`Export Originations KPIs (Excel)`}
      </Button>
    </StyledBar>
  );
};
