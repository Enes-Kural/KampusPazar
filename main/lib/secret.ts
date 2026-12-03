const DEV_SECRET = 'dev-only-secret-change-me';

export function appSecret(): string {
  const secret = process.env.KP_SECRET?.trim();
  if (!secret && process.env.NODE_ENV === 'production') {
    throw new Error('KP_SECRET yapılandırılmamış.');
  }
  return secret || DEV_SECRET;
}
