import crypto from 'node:crypto';

export function sha256Hex(raw: string): string {
  return crypto.createHash('sha256').update(raw).digest('hex');
}

export function generateSecureToken(byteLength = 48): string {
  return crypto.randomBytes(byteLength).toString('base64url');
}

export function generateShortHex(byteLength = 2): string {
  return crypto.randomBytes(byteLength).toString('hex');
}
