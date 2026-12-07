// CSV files for spreadsheets (RFC 4180). Cells that a spreadsheet would run as a formula (=, +,
// -, @, tab, carriage return) are prefixed with an apostrophe, so a name or a title can never
// execute anything on the reader's computer.

const FORMULA_START = /^[=+\-@\t\r]/;

export function csvCell(value: string | number | null): string {
  if (value === null) return '';
  let text = String(value);
  if (typeof value === 'string' && FORMULA_START.test(text)) text = `'${text}`;
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

export function toCsv(rows: ReadonlyArray<ReadonlyArray<string | number | null>>): string {
  // A byte order mark so spreadsheet apps read the file as UTF-8; CRLF line ends (RFC 4180).
  return `\uFEFF${rows.map((row) => row.map(csvCell).join(',')).join('\r\n')}\r\n`;
}

/** "reports-sections-2026-12-07.csv": letters, digits and dashes only, so the header stays safe. */
export function csvFileName(name: string, now: Date): string {
  const base =
    name
      .normalize('NFKD')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 60) || 'export';
  return `${base}-${now.toISOString().slice(0, 10)}.csv`;
}
