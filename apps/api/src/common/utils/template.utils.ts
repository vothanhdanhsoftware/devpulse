import fs from 'node:fs';
import path from 'node:path';

function escapeHtmlValue(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function renderHtmlTemplate(
  templateFileName: string,
  variables: Record<string, string | number>,
): string {
  const templatePath = path.resolve(
    process.cwd(),
    'apps/api/src/templates',
    templateFileName,
  );
  let html = fs.readFileSync(templatePath, 'utf8');

  for (const [key, rawValue] of Object.entries(variables)) {
    const safeValue = escapeHtmlValue(String(rawValue));
    html = html.replaceAll(`{{${key}}}`, safeValue);
  }

  return html;
}
