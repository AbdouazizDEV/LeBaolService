import { Inject, Injectable } from '@nestjs/common';
import { UserRole } from '../../../common/constants/user-role.js';
import { UserStatus } from '../../../common/constants/user-status.js';
import type { PasswordHasher } from '../../../shared/domain/password-hasher.port.js';
import { PASSWORD_HASHER } from '../../../shared/domain/password-hasher.port.js';
import { normalizePhone } from '../domain/auth-normalizer.js';
import { accountPending, accountSuspended, invalidCredentials } from '../domain/auth.errors.js';
import { USER_REPOSITORY, type User, type UserRepository } from '../domain/user.js';
import type { AuthTokens } from './auth.mapper.js';
import type { ClientContext } from './client-context.js';
import { IssueSession } from './issue-session.js';

@Injectable()
export class LoginUseCase {
  constructor(
    @Inject(USER_REPOSITORY) private readonly users: UserRepository,
    @Inject(PASSWORD_HASHER) private readonly passwords: PasswordHasher,
    private readonly issueSession: IssueSession,
  ) {}

  async execute(input: {
    phone: string;
    password: string;
    client: ClientContext;
  }): Promise<AuthTokens> {
    const user = await this.users.findByPhone(normalizePhone(input.phone));
    const matches = await this.passwords.verify(input.password, user?.passwordHash);
    if (!user || !matches || !isMobileRole(user)) {
      throw invalidCredentials();
    }

    assertCanSignIn(user);
    const issued = await this.issueSession.issue(user, input.client);
    return issued.tokens;
  }
}

function isMobileRole(user: User): boolean {
  return user.role === UserRole.Employer || user.role === UserRole.Employee;
}

export function assertCanSignIn(user: User): void {
  if (user.status === UserStatus.Pending) {
    throw accountPending();
  }

  if (user.status !== UserStatus.Active) {
    throw accountSuspended();
  }
}
