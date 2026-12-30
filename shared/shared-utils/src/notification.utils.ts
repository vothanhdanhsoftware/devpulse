import type {
  DispatchNotificationParams,
  DispatchNotificationResult,
  NotificationField,
  NotificationSeverity,
} from '@devpulse/shared-types';

const DEFAULT_SEND_TIMEOUT_MS = 8000;
const DEFAULT_MAIL_FROM = 'DevPulse Alerts <onboarding@resend.dev>';

const SEVERITY_META: Record<
  NotificationSeverity,
  { emoji: string; accent: string; badgeBg: string; badgeText: string; label: string }
> = {
  error: {
    emoji: '🔴',
    accent: '#dc2626',
    badgeBg: '#fee2e2',
    badgeText: '#991b1b',
    label: 'INCIDENT',
  },
  success: {
    emoji: '🟢',
    accent: '#16a34a',
    badgeBg: '#dcfce7',
    badgeText: '#166534',
    label: 'RECOVERED',
  },
  info: {
    emoji: '🔔',
    accent: '#4E61F6',
    badgeBg: '#eef2ff',
    badgeText: '#3730a3',
    label: 'NOTIFICATION',
  },
};

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildTelegramMessage(params: DispatchNotificationParams): string {
  const severity = params.severity ?? 'info';
  const meta = SEVERITY_META[severity];
  const lines: string[] = [`${meta.emoji} <b>${escapeHtml(params.title)}</b>`];

  if (params.body.trim()) {
    lines.push(escapeHtml(params.body.trim()));
  }

  if (params.fields && params.fields.length > 0) {
    lines.push('');
    for (const field of params.fields) {
      lines.push(
        `• <b>${escapeHtml(field.label)}:</b> <code>${escapeHtml(field.value)}</code>`,
      );
    }
  }

  if (params.actionUrl) {
    const label = params.actionLabel ?? 'Open in DevPulse';
    lines.push('');
    lines.push(`🔗 <a href="${escapeHtml(params.actionUrl)}">${escapeHtml(label)}</a>`);
  }

  return lines.join('\n');
}

function buildPlainTextEmail(params: DispatchNotificationParams): string {
  const lines: string[] = [params.title, ''];
  if (params.body.trim()) {
    lines.push(params.body.trim(), '');
  }
  if (params.fields && params.fields.length > 0) {
    for (const field of params.fields) {
      lines.push(`${field.label}: ${field.value}`);
    }
    lines.push('');
  }
  if (params.actionUrl) {
    lines.push(`${params.actionLabel ?? 'Open in DevPulse'}: ${params.actionUrl}`);
  }
  return lines.join('\n');
}

function buildFieldRowsHtml(fields: NotificationField[]): string {
  return fields
    .map(
      (field) => `
      <tr>
        <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;color:#64748b;font-size:13px;font-weight:600;width:36%;vertical-align:top;">
          ${escapeHtml(field.label)}
        </td>
        <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;color:#0f172a;font-size:13px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;word-break:break-word;">
          ${escapeHtml(field.value)}
        </td>
      </tr>`,
    )
    .join('');
}

function buildHtmlEmail(params: DispatchNotificationParams): string {
  const severity = params.severity ?? 'info';
  const meta = SEVERITY_META[severity];
  const fieldsHtml =
    params.fields && params.fields.length > 0
      ? `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;margin-top:16px;border:1px solid #e2e8f0;border-radius:8px;overflow:hidden;">
          ${buildFieldRowsHtml(params.fields)}
        </table>`
      : '';

  const buttonHtml = params.actionUrl
    ? `<div style="margin-top:22px;">
        <a href="${escapeHtml(params.actionUrl)}" style="display:inline-block;background:${meta.accent};color:#ffffff;text-decoration:none;font-size:14px;font-weight:600;padding:10px 18px;border-radius:8px;">
          ${escapeHtml(params.actionLabel ?? 'View in DevPulse')}
        </a>
      </div>`
    : '';

  return `<!DOCTYPE html>
    <html>
      <body style="margin:0;padding:24px;background:#f5f7fa;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#0f172a;">
        <div style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;">
          <div style="height:5px;background:${meta.accent};"></div>
          <div style="padding:24px;">
            <span style="display:inline-block;background:${meta.badgeBg};color:${meta.badgeText};font-size:11px;font-weight:700;letter-spacing:0.05em;padding:4px 10px;border-radius:999px;">
              ${meta.emoji} ${meta.label}
            </span>
            <h2 style="margin:12px 0 8px;font-size:20px;line-height:1.3;color:#0f172a;">
              ${escapeHtml(params.title)}
            </h2>
            ${
              params.body.trim()
                ? `<p style="margin:0;font-size:14px;line-height:1.6;color:#475569;">${escapeHtml(params.body.trim())}</p>`
                : ''
            }
            ${fieldsHtml}
            ${buttonHtml}
          </div>
          <div style="padding:14px 24px;background:#f8fafc;border-top:1px solid #e2e8f0;font-size:12px;color:#94a3b8;">
            DevPulse Monitoring · Automated Alert Notification
          </div>
        </div>
      </body>
    </html>`;
}

export async function dispatchNotification(
  params: DispatchNotificationParams,
): Promise<DispatchNotificationResult> {
  const controller = new AbortController();
  const timeout = setTimeout(
    () => controller.abort(),
    params.timeoutMs ?? DEFAULT_SEND_TIMEOUT_MS,
  );

  try {
    if (params.type === 'TELEGRAM') {
      const botToken =
        typeof params.config.botToken === 'string' ? params.config.botToken : '';
      const chatId = typeof params.config.chatId === 'string' ? params.config.chatId : '';

      if (!botToken || !chatId) {
        return { ok: false, error: 'Missing Telegram botToken or chatId' };
      }

      const res = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: chatId,
          text: buildTelegramMessage(params),
          parse_mode: 'HTML',
          disable_web_page_preview: true,
        }),
        signal: controller.signal,
      });

      if (!res.ok) {
        const errBody = await res.text().catch(() => '');
        return {
          ok: false,
          error: `Telegram API HTTP ${res.status}: ${errBody.slice(0, 200)}`,
        };
      }
      return { ok: true };
    }

    if (params.type === 'WEBHOOK') {
      const url = typeof params.config.url === 'string' ? params.config.url : '';
      const secret =
        typeof params.config.secret === 'string' ? params.config.secret : undefined;

      if (!url) {
        return { ok: false, error: 'Missing Webhook URL' };
      }

      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'User-Agent': 'DevPulse-Alerts/1.0',
      };
      if (secret) {
        headers['X-DevPulse-Secret'] = secret;
      }

      const res = await fetch(url, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          title: params.title,
          body: params.body,
          severity: params.severity ?? 'info',
          fields: params.fields ?? [],
          actionUrl: params.actionUrl ?? null,
          timestamp: new Date().toISOString(),
          ...(params.payload ?? {}),
        }),
        signal: controller.signal,
      });

      if (!res.ok) {
        return { ok: false, error: `Webhook HTTP ${res.status}` };
      }
      return { ok: true };
    }

    // EMAIL via Resend API
    const apiKey = params.resendApiKey?.trim() ?? '';
    const from = params.mailFrom?.trim() || DEFAULT_MAIL_FROM;
    const recipients = Array.isArray(params.config.recipients)
      ? params.config.recipients.filter((v): v is string => typeof v === 'string')
      : [];

    if (!apiKey) {
      return { ok: false, error: 'Missing RESEND_API_KEY in environment' };
    }
    if (recipients.length === 0) {
      return { ok: false, error: 'Missing email recipients' };
    }

    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: recipients,
        subject: params.title,
        text: buildPlainTextEmail(params),
        html: buildHtmlEmail(params),
      }),
      signal: controller.signal,
    });

    if (!res.ok) {
      const errBody = await res.text().catch(() => '');
      return {
        ok: false,
        error: `Resend API HTTP ${res.status}: ${errBody.slice(0, 200)}`,
      };
    }

    return { ok: true };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return { ok: false, error: message };
  } finally {
    clearTimeout(timeout);
  }
}
