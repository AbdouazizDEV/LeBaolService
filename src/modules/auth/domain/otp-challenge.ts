import type { OtpPurpose } from '../../../common/constants/otp-purpose.js';

export interface OtpChallenge {
  id: string;
  userId: string;
  purpose: OtpPurpose;
  codeHash: string;
  expiresAt: Date;
  attempts: number;
  consumedAt: Date | null;
  createdAt: Date;
}

export const OTP_CHALLENGE_REPOSITORY = Symbol('OTP_CHALLENGE_REPOSITORY');

export interface OtpChallengeRepository {
  findLatestOpen(userId: string, purpose: OtpPurpose): Promise<OtpChallenge | null>;
  insert(challenge: OtpChallenge): Promise<void>;
  update(challenge: OtpChallenge): Promise<void>;
  consumeOpen(userId: string, purpose: OtpPurpose, consumedAt: Date): Promise<void>;
}
