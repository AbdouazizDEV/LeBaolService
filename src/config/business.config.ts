import type { Environment } from './env.schema.js';
import type { PlacementFeeMode } from './provider-keys.js';

export const BUSINESS_CONFIG_NAMESPACE = 'business';

export interface BusinessConfig {
  placementFeeMode: PlacementFeeMode;
  placementFeeFixedAmount: number;
  nonCircumventionDays: number;
  accountDeletionGraceDays: number;
  dataExportRetentionDays: number;
  consentPolicyVersion: string;
  employerHouseholdSizeMax: number;
  employerNotesMaxLength: number;
  employeeBioMaxLength: number;
  employeeYearsExperienceMax: number;
  employeeJobCategoryMaxLength: number;
  employeeSkillCodeMaxLength: number;
  employeeZoneCodeMaxLength: number;
  employeeSkillsMaxCount: number;
  employeeZonesMaxCount: number;
  employeeScheduleSlotsMax: number;
  catalogCodeMaxLength: number;
  catalogLabelMaxLength: number;
  catalogDescriptionMaxLength: number;
  verificationMinIdentityDocuments: number;
  verificationMinReferences: number;
  verificationReferenceNotesMaxLength: number;
  verificationRelationshipMaxLength: number;
  verificationYearsWorkedMax: number;
  paginationDefaultLimit: number;
  paginationMaxLimit: number;
  subscriptions: {
    employerStandardMonthlyAmount?: number;
    employerPremiumMonthlyAmount?: number;
    employeeVisibilityMonthlyAmount?: number;
  };
  media: {
    maxImageBytes: number;
    maxVideoBytes: number;
    allowedImageMimeTypes: string[];
    allowedVideoMimeTypes: string[];
  };
  encryptionKey: string;
}

export function mapBusinessConfig(env: Environment): BusinessConfig {
  return {
    placementFeeMode: env.PLACEMENT_FEE_MODE,
    placementFeeFixedAmount: env.PLACEMENT_FEE_FIXED_AMOUNT,
    nonCircumventionDays: env.NON_CIRCUMVENTION_DAYS,
    accountDeletionGraceDays: env.ACCOUNT_DELETION_GRACE_DAYS,
    dataExportRetentionDays: env.DATA_EXPORT_RETENTION_DAYS,
    consentPolicyVersion: env.CONSENT_POLICY_VERSION,
    employerHouseholdSizeMax: env.EMPLOYER_HOUSEHOLD_SIZE_MAX,
    employerNotesMaxLength: env.EMPLOYER_NOTES_MAX_LENGTH,
    employeeBioMaxLength: env.EMPLOYEE_BIO_MAX_LENGTH,
    employeeYearsExperienceMax: env.EMPLOYEE_YEARS_EXPERIENCE_MAX,
    employeeJobCategoryMaxLength: env.EMPLOYEE_JOB_CATEGORY_MAX_LENGTH,
    employeeSkillCodeMaxLength: env.EMPLOYEE_SKILL_CODE_MAX_LENGTH,
    employeeZoneCodeMaxLength: env.EMPLOYEE_ZONE_CODE_MAX_LENGTH,
    employeeSkillsMaxCount: env.EMPLOYEE_SKILLS_MAX_COUNT,
    employeeZonesMaxCount: env.EMPLOYEE_ZONES_MAX_COUNT,
    employeeScheduleSlotsMax: env.EMPLOYEE_SCHEDULE_SLOTS_MAX,
    catalogCodeMaxLength: env.CATALOG_CODE_MAX_LENGTH,
    catalogLabelMaxLength: env.CATALOG_LABEL_MAX_LENGTH,
    catalogDescriptionMaxLength: env.CATALOG_DESCRIPTION_MAX_LENGTH,
    verificationMinIdentityDocuments: env.VERIFICATION_MIN_IDENTITY_DOCUMENTS,
    verificationMinReferences: env.VERIFICATION_MIN_REFERENCES,
    verificationReferenceNotesMaxLength: env.VERIFICATION_REFERENCE_NOTES_MAX_LENGTH,
    verificationRelationshipMaxLength: env.VERIFICATION_RELATIONSHIP_MAX_LENGTH,
    verificationYearsWorkedMax: env.VERIFICATION_YEARS_WORKED_MAX,
    paginationDefaultLimit: env.PAGINATION_DEFAULT_LIMIT,
    paginationMaxLimit: env.PAGINATION_MAX_LIMIT,
    subscriptions: {
      ...(env.SUBSCRIPTION_EMPLOYER_STANDARD_MONTHLY_AMOUNT !== undefined
        ? { employerStandardMonthlyAmount: env.SUBSCRIPTION_EMPLOYER_STANDARD_MONTHLY_AMOUNT }
        : {}),
      ...(env.SUBSCRIPTION_EMPLOYER_PREMIUM_MONTHLY_AMOUNT !== undefined
        ? { employerPremiumMonthlyAmount: env.SUBSCRIPTION_EMPLOYER_PREMIUM_MONTHLY_AMOUNT }
        : {}),
      ...(env.SUBSCRIPTION_EMPLOYEE_VISIBILITY_MONTHLY_AMOUNT !== undefined
        ? {
            employeeVisibilityMonthlyAmount: env.SUBSCRIPTION_EMPLOYEE_VISIBILITY_MONTHLY_AMOUNT,
          }
        : {}),
    },
    media: {
      maxImageBytes: env.MEDIA_MAX_IMAGE_BYTES,
      maxVideoBytes: env.MEDIA_MAX_VIDEO_BYTES,
      allowedImageMimeTypes: env.MEDIA_ALLOWED_IMAGE_MIME,
      allowedVideoMimeTypes: env.MEDIA_ALLOWED_VIDEO_MIME,
    },
    encryptionKey: env.DATA_ENCRYPTION_KEY,
  };
}
