import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { BUSINESS_CONFIG_NAMESPACE, type BusinessConfig } from '../../config/business.config.js';
import type { FieldEncryptor } from '../domain/field-encryptor.port.js';

const ALGORITHM = 'aes-256-gcm';
const IV_LENGTH = 12;
const AUTH_TAG_LENGTH = 16;
const VERSION_PREFIX = 'v1';

@Injectable()
export class AesGcmFieldEncryptor implements FieldEncryptor {
  private readonly key: Buffer;

  constructor(config: ConfigService) {
    const business = config.getOrThrow<BusinessConfig>(BUSINESS_CONFIG_NAMESPACE);
    this.key = createHash('sha256').update(business.encryptionKey).digest();
  }

  encrypt(plainText: string): string {
    const iv = randomBytes(IV_LENGTH);
    const cipher = createCipheriv(ALGORITHM, this.key, iv);
    const encrypted = Buffer.concat([cipher.update(plainText, 'utf8'), cipher.final()]);
    const tag = cipher.getAuthTag();
    return [
      VERSION_PREFIX,
      iv.toString('base64url'),
      tag.toString('base64url'),
      encrypted.toString('base64url'),
    ].join('.');
  }

  decrypt(cipherText: string): string {
    const [version, ivPart, tagPart, dataPart] = cipherText.split('.');
    if (version !== VERSION_PREFIX || !ivPart || !tagPart || !dataPart) {
      throw new Error('Ciphertext invalide');
    }
    const iv = Buffer.from(ivPart, 'base64url');
    const tag = Buffer.from(tagPart, 'base64url');
    const data = Buffer.from(dataPart, 'base64url');
    if (iv.length !== IV_LENGTH || tag.length !== AUTH_TAG_LENGTH) {
      throw new Error('Ciphertext invalide');
    }
    const decipher = createDecipheriv(ALGORITHM, this.key, iv);
    decipher.setAuthTag(tag);
    return Buffer.concat([decipher.update(data), decipher.final()]).toString('utf8');
  }
}
