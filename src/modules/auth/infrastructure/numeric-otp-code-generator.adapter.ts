import { randomInt } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import type { OtpCodeGenerator } from '../domain/otp-code-generator.port.js';

const DECIMAL_BASE = 10;

@Injectable()
export class NumericOtpCodeGenerator implements OtpCodeGenerator {
  generate(length: number): string {
    return randomInt(0, DECIMAL_BASE ** length)
      .toString()
      .padStart(length, '0');
  }
}
