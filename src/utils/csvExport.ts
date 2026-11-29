const FORMULA_PREFIX_REGEX = /^[=+\-@\t\r]/;

/**
 * Neutralizes spreadsheet formula injection (CSV injection) and applies
 * RFC-4180 quoting so downloaded sample files open safely in Excel.
 */
function escapeCsvCell(rawValue: string): string {
  const safeValue = FORMULA_PREFIX_REGEX.test(rawValue) ? `'${rawValue}` : rawValue;
  const needsQuoting = /[",\n\r]/.test(safeValue);
  if (!needsQuoting) {
    return safeValue;
  }
  return `"${safeValue.replace(/"/g, '""')}"`;
}

/**
 * Serializes tabular scenario data into a UTF-8 BOM CSV string compatible
 * with Microsoft Excel, LibreOffice Calc, and Google Sheets.
 */
export function serializeDatasetToCsv(
  columns: readonly string[],
  rows: readonly Record<string, string>[],
): string {
  const headerLine = columns.map((col) => escapeCsvCell(col)).join(',');
  const dataLines = rows.map((row) =>
    columns.map((col) => escapeCsvCell(row[col] ?? '')).join(','),
  );
  return `\uFEFF${[headerLine, ...dataLines].join('\r\n')}`;
}

export function downloadScenarioCsv(
  filename: string,
  columns: readonly string[],
  rows: readonly Record<string, string>[],
): void {
  const csvContent = serializeDatasetToCsv(columns, rows);
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
