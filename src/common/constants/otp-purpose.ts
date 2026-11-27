export const OtpPurpose = {
  Registration: 'registration',
  PasswordReset: 'password_reset',
  PhoneChange: 'phone_change',
} as const;

export type OtpPurpose = (typeof OtpPurpose)[keyof typeof OtpPurpose];

const OTP_PURPOSES = Object.values(OtpPurpose);

export function isOtpPurpose(value: string): value is OtpPurpose {
  return OTP_PURPOSES.some((purpose) => purpose === value);
}
