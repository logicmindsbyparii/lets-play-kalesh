// Escapes a value for CSV and neutralises spreadsheet formula injection (=, +, -, @).
// Pass { raw: value } for trusted, server-generated values that must not be prefixed.
function cell(value) {
  const trusted = value !== null && typeof value === 'object' && 'raw' in value;
  let s = String((trusted ? value.raw : value) ?? '');
  if (!trusted && /^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function toCsv(headers, rows) {
  return [headers, ...rows].map((r) => r.map(cell).join(',')).join('\r\n') + '\r\n';
}
