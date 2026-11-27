export const PhoneChangeStatus = {
  Pending: 'PENDING',
  Confirmed: 'CONFIRMED',
  Cancelled: 'CANCELLED',
  Expired: 'EXPIRED',
} as const;

export type PhoneChangeStatus = (typeof PhoneChangeStatus)[keyof typeof PhoneChangeStatus];

export function isPhoneChangeStatus(value: string): value is PhoneChangeStatus {
  return Object.values(PhoneChangeStatus).some((status) => status === value);
}
