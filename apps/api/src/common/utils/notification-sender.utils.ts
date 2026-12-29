import type { NotificationChannelType } from '@devpulse/shared-types';

const SEND_TIMEOUT_MS = 8000;

export interface DispatchNotificationParams {
  type: NotificationChannelType;
  config: Record<string, unknown>;
  title: string;
  body: string;
  payload?: Record<string, unknown>;
}

export interface DispatchNotificationResult {
  ok: boolean;
  error?: string;
}

export async function dispatchNotification(
  params: DispatchNotificationParams,
): Promise<DispatchNotificationResult> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), SEND_TIMEOUT_MS);

  try {
    if (params.type === 'TELEGRAM') {
      const botToken =
        typeof params.config.botToken === 'string' ? params.config.botToken : '';
      const chatId = typeof params.config.chatId === 'string' ? params.config.chatId : '';

      if (!botToken || !chatId) {
        return { ok: false, error: 'Missing Telegram botToken or chatId' };
      }

      const text = `*${params.title}*\n${params.body}`;
      const res = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: chatId,
          text,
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
    const apiKey = process.env.RESEND_API_KEY?.trim() ?? '';
    const from =
      process.env.MAIL_FROM?.trim() || 'DevPulse Alerts <onboarding@resend.dev>';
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
      .map((line) => `<p style="margin:0 0 8px">${line}</p>`)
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
        html: `<div style="font-family:sans-serif;color:#0f172a;line-height:1.5"><h2 style="margin:0 0 12px">${params.title}</h2>${htmlBody}</div>`,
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
