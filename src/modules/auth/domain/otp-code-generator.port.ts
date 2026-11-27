export const OTP_CODE_GENERATOR = Symbol('OTP_CODE_GENERATOR');

export interface OtpCodeGenerator {
  generate(length: number): string;
}
