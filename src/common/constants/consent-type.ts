export const ConsentType = {
  TermsOfService: 'terms_of_service',
  PrivacyPolicy: 'privacy_policy',
  MarketingSms: 'marketing_sms',
  MarketingEmail: 'marketing_email',
} as const;

export type ConsentType = (typeof ConsentType)[keyof typeof ConsentType];

export const CONSENT_TYPES = Object.values(ConsentType);

export function isConsentType(value: string): value is ConsentType {
  return CONSENT_TYPES.some((type) => type === value);
}
