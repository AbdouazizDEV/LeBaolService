import { BEARER_SCHEME } from '../../../common/constants/validation.js';
import { passwordPolicy, validationFailed } from '../domain/auth.errors.js';
import type { User } from '../domain/user.js';
import type { AuthPolicy } from './auth-policy.js';

export interface PublicUser {
  id: string;
  role: User['role'];
  status: User['status'];
  phone: string;
  email: string | null;
  locale: string;
  firstName: string;
  lastName: string;
  photoMediaId: string | null;
  photoUrl: string | null;
}

export interface AuthTokens {
  tokenType: typeof BEARER_SCHEME;
  accessToken: string;
  refreshToken: string;
  accessTokenExpiresIn: number;
  refreshTokenExpiresAt: Date;
  user: PublicUser;
}

export function toPublicUser(user: User, photoUrl: string | null = null): PublicUser {
  return {
    id: user.id,
    role: user.role,
    status: user.status,
    phone: user.phone,
    email: user.email,
    locale: user.locale,
    firstName: user.firstName,
    lastName: user.lastName,
    photoMediaId: user.photoMediaId,
    photoUrl,
  };
}

export function assertPasswordLength(password: string, policy: AuthPolicy): void {
  if (password.length < policy.passwordMinLength || password.length > policy.passwordMaxLength) {
    throw passwordPolicy(policy.passwordMinLength, policy.passwordMaxLength);
  }
}

export function resolveAccountLocale(locale: string | undefined, policy: AuthPolicy): string {
  const chosen = locale ?? policy.defaultLocale;
  if (!policy.supportedLocales.includes(chosen)) {
    throw validationFailed('locale', 'supportedLocale');
  }

  return chosen;
}
