import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'root-erp-super-admin-2026';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '15m';
const REFRESH_EXPIRES_DAYS = parseInt(process.env.REFRESH_TOKEN_EXPIRES_DAYS || '7', 10);

export interface JwtPayload {
  id: string;
  email: string;
  role: string;
  type: 'access' | 'refresh';
}

export function signAccessToken(payload: Omit<JwtPayload, 'type'>): string {
  return jwt.sign({ ...payload, type: 'access' }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN } as any);
}

export function signRefreshToken(payload: Omit<JwtPayload, 'type'>): string {
  return jwt.sign({ ...payload, type: 'refresh' }, JWT_SECRET, {
    expiresIn: `${REFRESH_EXPIRES_DAYS}d`,
  } as any);
}

export function verifyToken(token: string): JwtPayload {
  return jwt.verify(token, JWT_SECRET) as JwtPayload;
}

// ── SSO token (short-lived, used for cross-app auto-login) ──────────────────
const SSO_SECRET = process.env.ROOT_SSO_SECRET || 'root-erp-sso-2026-delta';

export interface SsoPayload {
  id: string;
  email: string;
  name: string;
  role: string;
  type: 'sso';
  issuedBy: 'root-erp';
}

export function signSsoToken(payload: Omit<SsoPayload, 'type' | 'issuedBy'>): string {
  return jwt.sign(
    { ...payload, type: 'sso', issuedBy: 'root-erp' },
    SSO_SECRET,
    { expiresIn: '5m' } as any
  );
}

export function verifySsoToken(token: string): SsoPayload {
  return jwt.verify(token, SSO_SECRET) as SsoPayload;
}
