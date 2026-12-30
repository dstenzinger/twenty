import { readFileSync } from 'fs';
import JSZip from 'jszip';
import { join } from 'path';

import { buildOriginationsKpiWorkbook } from '@/leedon/originations-kpi-export/utils/buildOriginationsKpiWorkbook';
import { groupOriginationsKpiRows } from '@/leedon/originations-kpi-export/utils/groupOriginationsKpiRows';

const TEMPLATE_PATH = join(
  __dirname,
  '../../../../../../public/leedon/originations-kpis-template.xlsx',
);

const buildSheetXml = async () => {
  const { sections, lastMonthIndex } = groupOriginationsKpiRows({
    milestones: [
      {
        dealKey: 'deal-a',
        dealName: 'Deal A',
        milestoneType: 'NDA_SIGNED',
        milestoneDate: '2025-03-31',
        notes: 'NDA & side letter',
      },
      {
        dealKey: 'deal-b',
        dealName: 'Deal B',
        milestoneType: 'NDA_SIGNED',
        milestoneDate: '2025-05-31',
        notes: '',
      },
      {
        dealKey: 'deal-a',
        dealName: 'Deal A',
        milestoneType: 'IOI_SUBMITTED',
        milestoneDate: '2025-06-30',
        notes: '',
      },
    ],
    asOfIsoDate: '2026-12-30',
  });

  const workbook = await buildOriginationsKpiWorkbook({
    template: readFileSync(TEMPLATE_PATH),
    sections,
    lastMonthIndex,
  });
  const zip = await JSZip.loadAsync(workbook);

  return {
    sheetXml:
      (await zip.file('xl/worksheets/sheet2.xml')?.async('string')) ?? '',
    workbookXml: (await zip.file('xl/workbook.xml')?.async('string')) ?? '',
  };
};

describe('buildOriginationsKpiWorkbook', () => {
  it('writes one detail row per deal and points the summary at each section', async () => {
    const { sheetXml } = await buildSheetXml();

    // Rows: 39 NDA header, 40-41 deals, 42 spacer, 43 IOI header, 44 deal, 45 spacer
    expect(sheetXml).toContain('<t xml:space="preserve">Deal A</t>');
    expect(sheetXml).toContain(
      '<t xml:space="preserve">NDA &amp; side letter</t>',
    );
    expect(sheetXml).toContain(
      'COUNTIFS(D$40:D$41,"&lt;&gt;*[Open]*",D$40:D$41,"&lt;&gt;0")',
    );
    expect(sheetXml).toContain(
      'COUNTIFS(D$44:D$44,"&lt;&gt;*[Open]*",D$44:D$44,"&lt;&gt;0")',
    );
    expect(sheetXml).toContain('<f>+EOMONTH(E43,1)</f>');
    expect(sheetXml).toMatch(/<c r="D40"[^>]*><v>1<\/v><\/c>/);
    expect(sheetXml).toMatch(/<c r="F41"[^>]*><v>1<\/v><\/c>/);
  });

  it('marks empty sections open and hides months after the current one', async () => {
    const { sheetXml, workbookXml } = await buildSheetXml();

    expect(sheetXml).toContain('<t xml:space="preserve">[Open]</t>');
    // Dec-26 (column Y) stays visible, Jan-27 (column Z) is hidden
    expect(sheetXml).toMatch(/<col [^>]*min="25" max="25"\/>/);
    expect(sheetXml).toMatch(/<col [^>]*min="26" max="26"[^>]*hidden="1"/);
    expect(workbookXml).toContain('fullCalcOnLoad="1"');
  });
});
