export const TOKEN_ISSUER = Symbol('TOKEN_ISSUER');

export interface AccessTokenPayload {
  userId: string;
  sessionId: string;
}

export interface RefreshTokenPayload {
  userId: string;
  sessionId: string;
  familyId: string;
}

export interface TokenIssuer {
  signAccess(payload: AccessTokenPayload): Promise<string>;
  signRefresh(payload: RefreshTokenPayload): Promise<string>;
  verifyAccess(token: string): Promise<AccessTokenPayload>;
  verifyRefresh(token: string): Promise<RefreshTokenPayload>;
}
