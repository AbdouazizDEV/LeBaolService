export const PASSWORD_HASHER = Symbol('PASSWORD_HASHER');

export interface PasswordHasher {
  hash(password: string): Promise<string>;
  /**
   * Si passwordHash est absent, compare à un hash fictif et renvoie false,
   * pour que l'absence de compte prenne le même temps qu'un mot de passe faux.
   */
  verify(password: string, passwordHash: string | undefined): Promise<boolean>;
}
