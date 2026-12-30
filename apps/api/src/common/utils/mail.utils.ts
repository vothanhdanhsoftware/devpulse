import { Logger } from '@nestjs/common';

export interface SendTransactionalEmailParams {
  resendApiKey?: string;
  from: string;
  to: string;
  subject: string;
  html: string;
}

const RESEND_ENDPOINT = 'https://api.resend.com/emails';
const MAIL_TIMEOUT_MS = 10_000;
const logger = new Logger('TransactionalMail');

export async function sendTransactionalEmail(
  params: SendTransactionalEmailParams,
): Promise<boolean> {
  const apiKey = params.resendApiKey?.trim();
  if (!apiKey) {
    logger.warn(
      `RESEND_API_KEY is not configured. Skipped sending "${params.subject}" to ${params.to}`,
    );
    return false;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), MAIL_TIMEOUT_MS);

  try {
    const response = await fetch(RESEND_ENDPOINT, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: params.from,
        to: [params.to],
        subject: params.subject,
        html: params.html,
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => '');
      logger.error(
        `Resend API returned HTTP ${response.status} for ${params.to}: ${errorText.slice(0, 300)}`,
      );
      return false;
    }

    return true;
  } catch (error) {
    logger.error(
      `Failed to send email to ${params.to}: ${error instanceof Error ? error.message : 'Unknown error'}`,
    );
    return false;
  } finally {
    clearTimeout(timeout);
  }
}
