export const SECRET_DIGEST = Symbol('SECRET_DIGEST');

export interface SecretDigest {
  hash(value: string): string;
  verify(value: string, digest: string): boolean;
}
