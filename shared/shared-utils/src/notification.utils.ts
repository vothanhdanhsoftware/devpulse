import type {
  DispatchNotificationParams,
  DispatchNotificationResult,
} from '@devpulse/shared-types';

const DEFAULT_SEND_TIMEOUT_MS = 8000;
const DEFAULT_MAIL_FROM = 'DevPulse Alerts <onboarding@resend.dev>';

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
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
          text: `*${params.title}*\n${params.body}`,
          parse_mode: 'Markdown',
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

    const htmlBody = params.body
      .split('\n')
      .map((line) => `<p style="margin:0 0 8px">${escapeHtml(line)}</p>`)
      .join('');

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
        text: params.body,
        html: `<div style="font-family:sans-serif;color:#0f172a;line-height:1.5"><h2 style="margin:0 0 12px">${escapeHtml(params.title)}</h2>${htmlBody}</div>`,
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
