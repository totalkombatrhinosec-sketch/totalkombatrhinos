import { envConfig } from '../config/env.config';

export interface EmailPayload {
    to: string;
    subject: string;
    html: string;
    text?: string;
}

export async function sendEmail(payload: EmailPayload): Promise<{ sent: boolean; provider: string }> {
    const resendKey = process.env.RESEND_API_KEY;
    const webhookUrl = process.env.EMAIL_WEBHOOK_URL;
    const fromEmail = process.env.EMAIL_FROM || 'no-reply@tkdsaas.local';

    if (resendKey) {
        try {
            const res = await fetch('https://api.resend.com/emails', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${resendKey}`,
                },
                body: JSON.stringify({
                    from: fromEmail,
                    to: [payload.to],
                    subject: payload.subject,
                    html: payload.html,
                    text: payload.text,
                }),
            });
            return { sent: res.ok, provider: 'resend' };
        } catch (err) {
            console.error('Error sending email via Resend:', err);
            return { sent: false, provider: 'resend' };
        }
    }

    if (webhookUrl) {
        try {
            const res = await fetch(webhookUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ from: fromEmail, ...payload }),
            });
            return { sent: res.ok, provider: 'webhook' };
        } catch (err) {
            console.error('Error sending email via webhook:', err);
            return { sent: false, provider: 'webhook' };
        }
    }

    if (envConfig.nodeEnv === 'development') {
        console.log(`📧 [DEV MAILER] To: ${payload.to} | Subject: ${payload.subject}`);
    }
    return { sent: false, provider: 'dev-log' };
}
