/**
 * ChemLit Export Utilities
 * - Excel-compatible CSV (UTF-8 with BOM)
 * - Clean GitHub-Flavored Markdown table
 */

const COLUMNS = [
  { key: 'source', label: '文献来源' },
  { key: 'domain', label: '领域' },
  { key: 'verifiedLabel', label: '核查状态' },
  { key: 'substrate', label: '底物 (Substrate)' },
  { key: 'catalystReagent', label: '试剂/催化剂 (Catalyst / Reagent)' },
  { key: 'solvent', label: '溶剂 (Solvent)' },
  { key: 'temp', label: '温度 (Temp)' },
  { key: 'time', label: '时间 (Time)' },
  { key: 'yieldMetric', label: '收率/性能指标 (Yield / Metric)' },
  { key: 'characterization', label: '表征手段 (Characterization)' },
  { key: 'evidence', label: '原文依据片段 (Source Evidence)' }
];

function escapeCsvCell(value) {
  const str = String(value ?? '').replace(/\r?\n/g, ' ');
  if (/[",\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function escapeMdCell(value) {
  return String(value ?? '')
    .replace(/\r?\n/g, '<br>')
    .replace(/\|/g, '\\|')
    .trim() || '—';
}

function enrichRow(row) {
  return {
    ...row,
    verifiedLabel: row.verified ? '已核查' : '待核查'
  };
}

export function buildCsvContent(rows) {
  const header = COLUMNS.map((col) => escapeCsvCell(col.label)).join(',');
  const lines = rows.map((row) => {
    const enriched = enrichRow(row);
    return COLUMNS.map((col) => escapeCsvCell(enriched[col.key])).join(',');
  });
  // Prepend UTF-8 BOM so Microsoft Excel on Windows displays Chinese characters cleanly
  return `\uFEFF${[header, ...lines].join('\r\n')}`;
}

export function buildMarkdownTable(rows) {
  const header = `| ${COLUMNS.map((c) => c.label).join(' | ')} |`;
  const separator = `| ${COLUMNS.map(() => '---').join(' | ')} |`;
  const body = rows.map((row) => {
    const enriched = enrichRow(row);
    return `| ${COLUMNS.map((c) => escapeMdCell(enriched[c.key])).join(' | ')} |`;
  });
  return [header, separator, ...body].join('\n');
}

export function triggerFileDownload(content, filename, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function formatExportTimestamp() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}`;
}
