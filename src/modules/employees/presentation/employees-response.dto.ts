import { ApiProperty } from '@nestjs/swagger';
import { AvailabilityStatus } from '../../../common/constants/availability-status.js';
import { VerificationStatus } from '../../../common/constants/verification-status.js';

export class AvailabilitySlotResponseDto {
  @ApiProperty({ example: 1 })
  dayOfWeek!: number;

  @ApiProperty({ example: '08:00' })
  startTime!: string;

  @ApiProperty({ example: '17:00' })
  endTime!: string;
}

export class EmployeeProfileDto {
  @ApiProperty({ example: '3f1c2a64-0d7e-4b1a-9c2e-6b8a1d4e5f70' })
  id!: string;

  @ApiProperty({ example: 'd0829f6b-b73b-4905-8ac7-0899e42cc5e7' })
  userId!: string;

  @ApiProperty({ example: 'menage' })
  jobCategory!: string;

  @ApiProperty({ example: 3 })
  yearsOfExperience!: number;

  @ApiProperty({ example: 150000 })
  expectedSalaryAmount!: number;

  @ApiProperty({ example: 'XOF' })
  currency!: string;

  @ApiProperty({ example: 'Expérience en ménage.', nullable: true })
  bio!: string | null;

  @ApiProperty({ example: ['fr', 'wo'], type: [String] })
  preferredLanguages!: string[];

  @ApiProperty({ example: AvailabilityStatus.Available, enum: Object.values(AvailabilityStatus) })
  availabilityStatus!: string;

  @ApiProperty({ type: [AvailabilitySlotResponseDto] })
  availabilitySchedule!: AvailabilitySlotResponseDto[];

  @ApiProperty({ example: VerificationStatus.Pending, enum: Object.values(VerificationStatus) })
  verificationStatus!: string;

  @ApiProperty({ example: false })
  verifiedBadge!: boolean;

  @ApiProperty({ example: ['menage'], type: [String] })
  skills!: string[];

  @ApiProperty({ example: ['dakar-plateau'], type: [String] })
  zones!: string[];

  @ApiProperty()
  createdAt!: Date;

  @ApiProperty()
  updatedAt!: Date;
}

export class EmployeeProfileEnvelopeDto {
  @ApiProperty({ example: true })
  success!: boolean;

  @ApiProperty({ type: EmployeeProfileDto })
  data!: EmployeeProfileDto;

  @ApiProperty({ example: 'Profil employé créé.' })
  message!: string;
}

export class EmployeeDashboardDto {
  @ApiProperty({ example: true })
  profileComplete!: boolean;

  @ApiProperty({ example: VerificationStatus.Pending })
  verificationStatus!: string;

  @ApiProperty({ example: false })
  verifiedBadge!: boolean;

  @ApiProperty({
    example: { pending: 0, accepted: 0, rejected: 0 },
  })
  proposals!: { pending: number; accepted: number; rejected: number };

  @ApiProperty({ example: { active: 0, completed: 0 } })
  missions!: { active: number; completed: number };

  @ApiProperty({ example: { average: null, count: 0 } })
  ratings!: { average: number | null; count: number };
}

export class EmployeeDashboardEnvelopeDto {
  @ApiProperty({ example: true })
  success!: boolean;

  @ApiProperty({ type: EmployeeDashboardDto })
  data!: EmployeeDashboardDto;

  @ApiProperty({ example: 'Tableau de bord récupéré.' })
  message!: string;
}

export class EmployeeEarningsEnvelopeDto {
  @ApiProperty({ example: true })
  success!: boolean;

  @ApiProperty({
    example: {
      currency: 'XOF',
      totalReceivedAmount: 0,
      items: [],
      meta: { page: 1, limit: 20, total: 0, totalPages: 1 },
    },
  })
  data!: Record<string, unknown>;

  @ApiProperty({ example: 'Historique des revenus récupéré.' })
  message!: string;
}

export class PublicEmployeeDto {
  @ApiProperty({ example: '36573abb-b26a-4a8c-963b-61c5d6880394' })
  employeeId!: string;

  @ApiProperty({ example: 'Fatou' })
  firstName!: string;

  @ApiProperty({ example: 'Ndiaye' })
  lastName!: string;

  @ApiProperty({ example: 'fr' })
  locale!: string;

  @ApiProperty({ nullable: true })
  photoMediaId!: string | null;

  @ApiProperty({ nullable: true })
  photoUrl!: string | null;

  @ApiProperty({ example: 'menage' })
  jobCategory!: string;

  @ApiProperty({ example: 3 })
  yearsOfExperience!: number;

  @ApiProperty({ example: 150000 })
  expectedSalaryAmount!: number;

  @ApiProperty({ example: 'XOF' })
  currency!: string;

  @ApiProperty({ nullable: true })
  bio!: string | null;

  @ApiProperty({ type: [String] })
  preferredLanguages!: string[];

  @ApiProperty()
  availabilityStatus!: string;

  @ApiProperty({ type: [AvailabilitySlotResponseDto] })
  availabilitySchedule!: AvailabilitySlotResponseDto[];

  @ApiProperty({ type: [String] })
  skills!: string[];

  @ApiProperty({ type: [String] })
  zones!: string[];

  @ApiProperty({ example: true })
  verifiedBadge!: boolean;

  @ApiProperty({ example: { average: null, count: 0 } })
  ratings!: { average: number | null; count: number };
}

export class PublicEmployeeEnvelopeDto {
  @ApiProperty({ example: true })
  success!: boolean;

  @ApiProperty({ type: PublicEmployeeDto })
  data!: PublicEmployeeDto;

  @ApiProperty({ example: 'Fiche employé récupérée.' })
  message!: string;
}

export class EmployeeReviewsEnvelopeDto {
  @ApiProperty({ example: true })
  success!: boolean;

  @ApiProperty({
    example: {
      items: [],
      meta: { page: 1, limit: 20, total: 0, totalPages: 1 },
    },
  })
  data!: Record<string, unknown>;

  @ApiProperty({ example: 'Avis récupérés.' })
  message!: string;
}
