import { AppError } from './repo';

const RESEND_ENDPOINT = 'https://api.resend.com/emails';

export function isResendConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY?.trim() && process.env.RESEND_FROM_EMAIL?.trim());
}

export async function sendVerificationCode(email: string, code: string): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.RESEND_FROM_EMAIL?.trim();
  if (!apiKey || !from) {
    throw new AppError('EMAIL_NOT_CONFIGURED', 503, 'E-posta doğrulama hizmeti yapılandırılmamış.');
  }

  let response: Response;
  try {
    response = await fetch(RESEND_ENDPOINT, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [email],
        subject: 'Kampüs Pazar doğrulama kodun',
        text: `Doğrulama kodun: ${code}\n\nBu kod 10 dakika içinde geçerliliğini yitirir. Bu isteği sen yapmadıysan bu e-postayı yok sayabilirsin.`,
        html: `<div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;color:#173b35"><h1 style="font-size:22px">Kampüs Pazar</h1><p>Öğrenci hesabını doğrulamak için aşağıdaki kodu kullan:</p><p style="font-size:32px;font-weight:700;letter-spacing:8px">${code}</p><p>Bu kod 10 dakika içinde geçerliliğini yitirir. Bu isteği sen yapmadıysan bu e-postayı yok sayabilirsin.</p></div>`,
      }),
      signal: AbortSignal.timeout(10_000),
    });
  } catch (error) {
    console.error('Resend verification email request failed.', error);
    throw new AppError('EMAIL_SEND_FAILED', 502, 'Doğrulama e-postası gönderilemedi. Lütfen tekrar dene.');
  }

  if (!response.ok) {
    console.error(`Resend verification email failed with status ${response.status}.`);
    throw new AppError('EMAIL_SEND_FAILED', 502, 'Doğrulama e-postası gönderilemedi. Lütfen tekrar dene.');
  }
}
