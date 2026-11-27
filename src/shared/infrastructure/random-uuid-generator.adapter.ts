import { randomUUID } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import type { UuidGenerator } from '../domain/uuid-generator.port.js';

@Injectable()
export class RandomUuidGenerator implements UuidGenerator {
  next(): string {
    return randomUUID();
  }
}
