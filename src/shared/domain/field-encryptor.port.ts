export const FIELD_ENCRYPTOR = Symbol('FIELD_ENCRYPTOR');

export interface FieldEncryptor {
  encrypt(plainText: string): string;
  decrypt(cipherText: string): string;
}
