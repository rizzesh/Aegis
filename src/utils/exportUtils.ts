/**
 * Client-side CSV and JSON export utilities for audit logs and violation reports.
 */
export function escapeCsvCell(value: unknown): string {
  const raw = value === null || value === undefined ? '' : String(value);
  const isPlainNumber =
    typeof value === 'number'
      ? Number.isFinite(value)
      : /^-?\d+(\.\d+)?$/.test(raw);
  const str = !isPlainNumber && /^(?:\s*[=+\-@]|[\t\r])/.test(raw) ? `'${raw}` : raw;
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function toCsv(rows: Record<string, unknown>[], columns?: string[]): string {
  if (rows.length === 0) return '';
  const headers = columns ?? Object.keys(rows[0]);
  const headerLine = headers.map(escapeCsvCell).join(',');
  const dataLines = rows.map((row) =>
    headers.map((header) => escapeCsvCell(row[header])).join(','),
  );
  return [headerLine, ...dataLines].join('\n');
}

function triggerDownload(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  globalThis.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadCsv(
  rows: Record<string, unknown>[],
  filename: string,
  columns?: string[],
): boolean {
  const csv = toCsv(rows, columns);
  if (!csv) return false;
  triggerDownload(csv, filename.endsWith('.csv') ? filename : `${filename}.csv`, 'text/csv;charset=utf-8;');
  return true;
}

export function downloadJson(data: unknown, filename: string): boolean {
  const json = JSON.stringify(data, null, 2);
  if (!json) return false;
  triggerDownload(json, filename.endsWith('.json') ? filename : `${filename}.json`, 'application/json');
  return true;
}
