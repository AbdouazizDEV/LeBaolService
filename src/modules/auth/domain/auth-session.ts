export interface AuthSession {
  id: string;
  userId: string;
  familyId: string;
  refreshTokenHash: string;
  expiresAt: Date;
  revokedAt: Date | null;
  replacedBySessionId: string | null;
  userAgent: string | null;
  ipAddress: string | null;
  createdAt: Date;
  lastUsedAt: Date;
}

export const SESSION_REPOSITORY = Symbol('SESSION_REPOSITORY');

export interface SessionRepository {
  findById(id: string): Promise<AuthSession | null>;
  lockById(id: string): Promise<AuthSession | null>;
  listActiveByUserId(userId: string, now: Date): Promise<AuthSession[]>;
  insert(session: AuthSession): Promise<void>;
  markReplaced(sessionId: string, replacedBySessionId: string, revokedAt: Date): Promise<void>;
  revoke(sessionId: string, revokedAt: Date): Promise<void>;
  revokeAllForUser(userId: string, revokedAt: Date): Promise<void>;
  revokeAllExcept(userId: string, sessionId: string, revokedAt: Date): Promise<void>;
  revokeFamily(familyId: string, revokedAt: Date): Promise<void>;
}
