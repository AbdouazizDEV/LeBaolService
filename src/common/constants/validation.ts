/** Contrat d'API E.164. Ce n'est pas un paramètre métier modifiable. */
export const PHONE_E164_PATTERN = /^\+[1-9]\d{7,14}$/;

export const OTP_CODE_MIN_LENGTH = 4;
export const OTP_CODE_MAX_LENGTH = 8;
export const OTP_DIGITS_PATTERN = /^\d+$/;
export const PERSON_NAME_MAX_LENGTH = 80;
export const ADDRESS_LINE_MAX_LENGTH = 255;
export const CITY_MAX_LENGTH = 120;
export const DISTRICT_MAX_LENGTH = 120;
export const REGION_MAX_LENGTH = 120;
/** Borne haute du contrat query `limit` (le plafond runtime vient de la config). */
export const PAGINATION_QUERY_MAX_LIMIT = 100;
export const SESSION_USER_AGENT_MAX_LENGTH = 512;
export const SESSION_IP_MAX_LENGTH = 64;
export const BEARER_SCHEME = 'Bearer';
/** Codes métier skills/zones (référentiels à venir). Contrat d'API, pas un plafond runtime. */
export const SKILL_CODE_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const ZONE_CODE_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const JOB_CATEGORY_CODE_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const TIME_HH_MM_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;
export const WEEKDAY_MIN = 1;
export const WEEKDAY_MAX = 7;
