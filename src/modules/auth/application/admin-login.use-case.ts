import { Inject, Injectable } from '@nestjs/common';
import { UserRole } from '../../../common/constants/user-role.js';
import type { PasswordHasher } from '../../../shared/domain/password-hasher.port.js';
import { PASSWORD_HASHER } from '../../../shared/domain/password-hasher.port.js';
import { normalizeEmail } from '../domain/auth-normalizer.js';
import { invalidAdminCredentials } from '../domain/auth.errors.js';
import { USER_REPOSITORY, type User, type UserRepository } from '../domain/user.js';
import type { AuthTokens } from './auth.mapper.js';
import type { ClientContext } from './client-context.js';
import { IssueSession } from './issue-session.js';
import { assertCanSignIn } from './login.use-case.js';

@Injectable()
export class AdminLoginUseCase {
  constructor(
    @Inject(USER_REPOSITORY) private readonly users: UserRepository,
    @Inject(PASSWORD_HASHER) private readonly passwords: PasswordHasher,
    private readonly issueSession: IssueSession,
  ) {}

  async execute(input: {
    email: string;
    password: string;
    client: ClientContext;
  }): Promise<AuthTokens> {
    const user = await this.users.findByEmail(normalizeEmail(input.email));
    const matches = await this.passwords.verify(input.password, user?.passwordHash);
    if (!user || !matches || !isBackOfficeRole(user)) {
      throw invalidAdminCredentials();
    }

    assertCanSignIn(user);
    const issued = await this.issueSession.issue(user, input.client);
    return issued.tokens;
  }
}

function isBackOfficeRole(user: User): boolean {
  return user.role === UserRole.Admin || user.role === UserRole.SuperAdmin;
}
