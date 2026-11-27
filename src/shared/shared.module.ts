import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { STORAGE_CONFIG_NAMESPACE, type StorageConfig } from '../config/storage.config.js';
import { SMS_CONFIG_NAMESPACE, type SmsConfig } from '../config/notifications.config.js';
import { CLOCK, type Clock } from './domain/clock.port.js';
import { FIELD_ENCRYPTOR } from './domain/field-encryptor.port.js';
import { OBJECT_STORAGE, type ObjectStorage } from './domain/object-storage.port.js';
import { PASSWORD_HASHER } from './domain/password-hasher.port.js';
import { SECRET_DIGEST } from './domain/secret-digest.port.js';
import { SMS_SENDER, type SmsSender } from './domain/sms-sender.port.js';
import { UUID_GENERATOR } from './domain/uuid-generator.port.js';
import { AesGcmFieldEncryptor } from './infrastructure/aes-gcm-field-encryptor.adapter.js';
import { Argon2PasswordHasher } from './infrastructure/argon2-password-hasher.adapter.js';
import { HmacSecretDigest } from './infrastructure/hmac-secret-digest.adapter.js';
import { createObjectStorage } from './infrastructure/object-storage.factory.js';
import { RandomUuidGenerator } from './infrastructure/random-uuid-generator.adapter.js';
import { createSmsSender } from './infrastructure/sms-sender.factory.js';
import { SystemClock } from './infrastructure/system-clock.adapter.js';
import { CatalogTranslator } from './i18n/catalog-translator.js';
import { TRANSLATOR } from './i18n/translator.port.js';
import { PasswordLengthConstraint } from './presentation/password-length.constraint.js';
import { SupportedLocaleConstraint } from './presentation/supported-locale.constraint.js';

const clock = { provide: CLOCK, useClass: SystemClock };
const uuids = { provide: UUID_GENERATOR, useClass: RandomUuidGenerator };
const passwords = { provide: PASSWORD_HASHER, useClass: Argon2PasswordHasher };
const digest = { provide: SECRET_DIGEST, useClass: HmacSecretDigest };
const fieldEncryptor = { provide: FIELD_ENCRYPTOR, useClass: AesGcmFieldEncryptor };
const translator = { provide: TRANSLATOR, useClass: CatalogTranslator };
const sms = {
  provide: SMS_SENDER,
  inject: [ConfigService],
  useFactory: (config: ConfigService): SmsSender =>
    createSmsSender(config.getOrThrow<SmsConfig>(SMS_CONFIG_NAMESPACE).provider),
};
const storage = {
  provide: OBJECT_STORAGE,
  inject: [ConfigService, CLOCK],
  useFactory: (config: ConfigService, clockPort: Clock): ObjectStorage =>
    createObjectStorage(
      config.getOrThrow<StorageConfig>(STORAGE_CONFIG_NAMESPACE).provider,
      config,
      clockPort,
    ),
};

@Module({
  providers: [
    clock,
    uuids,
    passwords,
    digest,
    fieldEncryptor,
    translator,
    sms,
    storage,
    PasswordLengthConstraint,
    SupportedLocaleConstraint,
  ],
  exports: [
    clock,
    uuids,
    passwords,
    digest,
    fieldEncryptor,
    translator,
    sms,
    storage,
    PasswordLengthConstraint,
    SupportedLocaleConstraint,
  ],
})
export class SharedModule {}
