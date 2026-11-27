export const AvailabilityStatus = {
  Available: 'AVAILABLE',
  Busy: 'BUSY',
  Unavailable: 'UNAVAILABLE',
} as const;

export type AvailabilityStatus = (typeof AvailabilityStatus)[keyof typeof AvailabilityStatus];

export const AVAILABILITY_STATUSES = Object.values(AvailabilityStatus);

export function isAvailabilityStatus(value: string): value is AvailabilityStatus {
  return AVAILABILITY_STATUSES.some((status) => status === value);
}
