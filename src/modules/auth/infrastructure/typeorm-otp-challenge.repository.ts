import { Injectable } from '@nestjs/common';
import { IsNull } from 'typeorm';
import { isOtpPurpose } from '../../../common/constants/otp-purpose.js';
import { TypeOrmUnitOfWork } from '../../../database/typeorm-unit-of-work.js';
import type { OtpChallenge, OtpChallengeRepository } from '../domain/otp-challenge.js';
import { OtpChallengeOrmEntity } from './otp-challenge.orm-entity.js';

@Injectable()
export class TypeOrmOtpChallengeRepository implements OtpChallengeRepository {
  constructor(private readonly unitOfWork: TypeOrmUnitOfWork) {}

  async findLatestOpen(
    userId: string,
    purpose: OtpChallenge['purpose'],
  ): Promise<OtpChallenge | null> {
    const row = await this.unitOfWork.manager().findOne(OtpChallengeOrmEntity, {
      where: { userId, purpose, consumedAt: IsNull() },
      order: { createdAt: 'DESC' },
    });
    return row ? toChallenge(row) : null;
  }

  async insert(challenge: OtpChallenge): Promise<void> {
    await this.unitOfWork.manager().insert(OtpChallengeOrmEntity, toRow(challenge));
  }

  async update(challenge: OtpChallenge): Promise<void> {
    await this.unitOfWork
      .manager()
      .update(OtpChallengeOrmEntity, { id: challenge.id }, toRow(challenge));
  }

  async consumeOpen(
    userId: string,
    purpose: OtpChallenge['purpose'],
    consumedAt: Date,
  ): Promise<void> {
    await this.unitOfWork
      .manager()
      .update(OtpChallengeOrmEntity, { userId, purpose, consumedAt: IsNull() }, { consumedAt });
  }
}

function toRow(challenge: OtpChallenge): OtpChallengeOrmEntity {
  return { ...challenge };
}

function toChallenge(row: OtpChallengeOrmEntity): OtpChallenge {
  if (!isOtpPurpose(row.purpose)) {
    throw new Error('Défi OTP stocké avec un motif inconnu');
  }

  return { ...row, purpose: row.purpose };
}
