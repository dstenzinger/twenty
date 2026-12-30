import JSZip from 'jszip';
import { isDefined } from 'twenty-shared/utils';

import { ORIGINATIONS_KPI_TEMPLATE_LAYOUT } from '@/leedon/originations-kpi-export/constants/OriginationsKpiTemplateLayout';
import { type OriginationsKpiSectionRows } from '@/leedon/originations-kpi-export/types/OriginationsKpiSectionRows';
import { getExcelColumnLetter } from '@/leedon/originations-kpi-export/utils/getExcelColumnLetter';

const SPREADSHEET_NAMESPACE =
  'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
const RELATIONSHIP_NAMESPACE =
  'http://schemas.openxmlformats.org/officeDocument/2006/relationships';

const parseXml = (xml: string) =>
  new DOMParser().parseFromString(xml, 'application/xml');

const XML_DECLARATION =
  '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';

const serializeXml = (document: Document) =>
  XML_DECLARATION +
  new XMLSerializer()
    .serializeToString(document)
    .replace(/^<\?xml[^>]*>\s*/, '');

const getColumnNumber = (cellReference: string) => {
  const letters = cellReference.replace(/[0-9]/g, '');

  return [...letters].reduce(
    (total, letter) => total * 26 + letter.charCodeAt(0) - 64,
    0,
  );
};

const getChildElements = (parent: Element, localName: string) =>
  Array.from(parent.childNodes).filter(
    (node): node is Element =>
      node.nodeType === 1 && (node as Element).localName === localName,
  );

const findWorksheetPath = async (zip: JSZip, sheetName: string) => {
  const workbookXml = await zip.file('xl/workbook.xml')?.async('string');
  const relationshipsXml = await zip
    .file('xl/_rels/workbook.xml.rels')
    ?.async('string');

  if (!isDefined(workbookXml) || !isDefined(relationshipsXml)) {
    throw new Error('The export template is not a valid workbook.');
  }

  const sheet = Array.from(
    parseXml(workbookXml).getElementsByTagName('sheet'),
  ).find((element) => element.getAttribute('name') === sheetName);
  const relationshipId = sheet?.getAttributeNS(RELATIONSHIP_NAMESPACE, 'id');
  const target = Array.from(
    parseXml(relationshipsXml).getElementsByTagName('Relationship'),
  )
    .find((element) => element.getAttribute('Id') === relationshipId)
    ?.getAttribute('Target');

  if (!isDefined(target)) {
    throw new Error(`The export template has no "${sheetName}" sheet.`);
  }

  return target.startsWith('/') ? target.slice(1) : `xl/${target}`;
};

// Cells keep the template's styles; formulas lose their cached values so Excel recalculates them on open.
const cloneRow = (
  sampleRow: Element,
  sampleRowNumber: number,
  rowNumber: number,
) => {
  const row = sampleRow.cloneNode(true) as Element;
  const sampleReference = new RegExp(
    `([A-Z]+)${sampleRowNumber}(?![0-9])`,
    'g',
  );

  row.setAttribute('r', String(rowNumber));

  for (const cell of getChildElements(row, 'c')) {
    const reference = cell.getAttribute('r') ?? '';

    cell.setAttribute('r', reference.replace(/[0-9]+$/, String(rowNumber)));

    const formula = getChildElements(cell, 'f')[0];

    if (isDefined(formula)) {
      formula.textContent = (formula.textContent ?? '').replace(
        sampleReference,
        (_, column: string) => `${column}${rowNumber}`,
      );
      getChildElements(cell, 'v').forEach((value) => cell.removeChild(value));
    }
  }

  return row;
};

const getOrCreateCell = (row: Element, columnNumber: number) => {
  const existingCell = getChildElements(row, 'c').find(
    (cell) => getColumnNumber(cell.getAttribute('r') ?? '') === columnNumber,
  );

  if (isDefined(existingCell)) {
    return existingCell;
  }

  const document = row.ownerDocument;
  const cell = document.createElementNS(SPREADSHEET_NAMESPACE, 'c');

  cell.setAttribute(
    'r',
    `${getExcelColumnLetter(columnNumber)}${row.getAttribute('r')}`,
  );

  const nextCell = getChildElements(row, 'c').find(
    (candidate) =>
      getColumnNumber(candidate.getAttribute('r') ?? '') > columnNumber,
  );

  row.insertBefore(cell, nextCell ?? null);

  return cell;
};

const clearCellContent = (cell: Element) => {
  while (isDefined(cell.firstChild)) {
    cell.removeChild(cell.firstChild);
  }
  cell.removeAttribute('t');
};

const setCellText = (row: Element, columnNumber: number, text: string) => {
  const cell = getOrCreateCell(row, columnNumber);
  const document = row.ownerDocument;
  const inlineString = document.createElementNS(SPREADSHEET_NAMESPACE, 'is');
  const textElement = document.createElementNS(SPREADSHEET_NAMESPACE, 't');

  clearCellContent(cell);
  cell.setAttribute('t', 'inlineStr');
  textElement.setAttributeNS(
    'http://www.w3.org/XML/1998/namespace',
    'xml:space',
    'preserve',
  );
  textElement.textContent = text;
  inlineString.appendChild(textElement);
  cell.appendChild(inlineString);
};

const setCellNumber = (row: Element, columnNumber: number, value: number) => {
  const cell = getOrCreateCell(row, columnNumber);
  const valueElement = row.ownerDocument.createElementNS(
    SPREADSHEET_NAMESPACE,
    'v',
  );

  clearCellContent(cell);
  valueElement.textContent = String(value);
  cell.appendChild(valueElement);
};

const setCellFormula = (
  row: Element,
  columnNumber: number,
  formula: string,
) => {
  const cell = getOrCreateCell(row, columnNumber);
  const formulaElement = row.ownerDocument.createElementNS(
    SPREADSHEET_NAMESPACE,
    'f',
  );

  clearCellContent(cell);
  formulaElement.textContent = formula;
  cell.appendChild(formulaElement);
};

export const buildOriginationsKpiWorkbook = async ({
  template,
  sections,
  lastMonthIndex,
}: {
  template: ArrayBuffer | Uint8Array;
  sections: OriginationsKpiSectionRows[];
  lastMonthIndex: number;
}) => {
  const layout = ORIGINATIONS_KPI_TEMPLATE_LAYOUT;
  const zip = await JSZip.loadAsync(template);
  const worksheetPath = await findWorksheetPath(zip, layout.sheetName);
  const worksheetXml = await zip.file(worksheetPath)?.async('string');

  if (!isDefined(worksheetXml)) {
    throw new Error('The export template is missing its KPI sheet.');
  }

  const worksheet = parseXml(worksheetXml);
  const sheetData = worksheet.getElementsByTagName('sheetData')[0];
  const rowsByNumber = new Map(
    getChildElements(sheetData, 'row').map((row) => [
      Number(row.getAttribute('r')),
      row,
    ]),
  );
  const sampleHeaderRow = rowsByNumber.get(layout.sampleHeaderRow);
  const sampleDataRow = rowsByNumber.get(layout.sampleDataRow);
  const sampleSpacerRow = rowsByNumber.get(layout.sampleSpacerRow);

  if (
    !isDefined(sampleHeaderRow) ||
    !isDefined(sampleDataRow) ||
    !isDefined(sampleSpacerRow)
  ) {
    throw new Error('The export template is missing its sample rows.');
  }

  for (const [rowNumber, row] of rowsByNumber) {
    if (rowNumber >= layout.firstDetailRow) {
      sheetData.removeChild(row);
    }
  }

  const monthColumns = Array.from(
    { length: layout.monthCount },
    (_, monthIndex) => layout.firstMonthColumn + monthIndex,
  );
  const sectionRanges: { firstRow: number; lastRow: number }[] = [];
  let rowNumber = layout.firstDetailRow;

  for (const section of sections) {
    const headerRow = cloneRow(
      sampleHeaderRow,
      layout.sampleHeaderRow,
      rowNumber,
    );

    setCellText(headerRow, layout.dealNameColumn, section.label);
    sheetData.appendChild(headerRow);
    rowNumber++;

    const firstRow = rowNumber;
    const detailRows =
      section.rows.length > 0
        ? section.rows
        : [{ dealKey: '', dealName: '[Open]', monthIndexes: [], notes: [] }];

    for (const detailRow of detailRows) {
      const row = cloneRow(sampleDataRow, layout.sampleDataRow, rowNumber);

      setCellText(row, layout.dealNameColumn, detailRow.dealName);
      monthColumns.forEach((columnNumber, monthIndex) =>
        setCellNumber(
          row,
          columnNumber,
          detailRow.monthIndexes.includes(monthIndex) ? 1 : 0,
        ),
      );

      if (detailRow.notes.length > 0) {
        setCellText(row, layout.notesColumn, detailRow.notes.join('; '));
      }

      sheetData.appendChild(row);
      rowNumber++;
    }

    sectionRanges.push({ firstRow, lastRow: rowNumber - 1 });
    sheetData.appendChild(
      cloneRow(sampleSpacerRow, layout.sampleSpacerRow, rowNumber),
    );
    rowNumber++;
  }

  const lastRowNumber = rowNumber - 1;

  sectionRanges.forEach(({ firstRow, lastRow }, sectionIndex) => {
    const summaryRow = rowsByNumber.get(layout.summaryFirstRow + sectionIndex);

    if (!isDefined(summaryRow)) {
      return;
    }

    for (const columnNumber of monthColumns) {
      const column = getExcelColumnLetter(columnNumber);
      const range = `${column}$${firstRow}:${column}$${lastRow}`;

      setCellFormula(
        summaryRow,
        columnNumber,
        `COUNTIFS(${range},"<>*[Open]*",${range},"<>0")`,
      );
    }
  });

  // Months after the last one with data (or the current month) stay in the file but hidden,
  // and the chart only plots visible cells.
  const lastVisibleColumn = layout.firstMonthColumn + lastMonthIndex;

  for (const column of Array.from(worksheet.getElementsByTagName('col'))) {
    const min = Number(column.getAttribute('min'));
    const max = Number(column.getAttribute('max'));

    if (
      min === max &&
      min > lastVisibleColumn &&
      min < layout.firstMonthColumn + layout.monthCount
    ) {
      column.setAttribute('hidden', '1');
    } else if (column.getAttribute('hidden') === '1' && min === max) {
      column.removeAttribute('hidden');
    }
  }

  const dimension = worksheet.getElementsByTagName('dimension')[0];
  const notesColumnLetter = getExcelColumnLetter(layout.notesColumn);

  dimension?.setAttribute('ref', `B3:${notesColumnLetter}${lastRowNumber}`);
  zip.file(worksheetPath, serializeXml(worksheet));

  const workbookXml = await zip.file('xl/workbook.xml')?.async('string');

  if (isDefined(workbookXml)) {
    const workbook = parseXml(workbookXml);

    for (const definedName of Array.from(
      workbook.getElementsByTagName('definedName'),
    )) {
      const content = definedName.textContent ?? '';

      if (
        definedName.getAttribute('name') === '_xlnm.Print_Area' &&
        content.includes(layout.sheetName)
      ) {
        definedName.textContent = content.replace(
          /\$[0-9]+$/,
          () => `$${lastRowNumber}`,
        );
      }
    }

    const calculationProperties = workbook.getElementsByTagName('calcPr')[0];

    calculationProperties?.setAttribute('fullCalcOnLoad', '1');
    zip.file('xl/workbook.xml', serializeXml(workbook));
  }

  return zip.generateAsync({ type: 'arraybuffer', compression: 'DEFLATE' });
};
