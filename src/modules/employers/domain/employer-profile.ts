export interface EmployerProfile {
  id: string;
  userId: string;
  addressLine: string | null;
  city: string;
  district: string | null;
  region: string | null;
  preferredLanguages: string[];
  notes: string | null;
  householdSize: number | null;
  createdAt: Date;
  updatedAt: Date;
}

export const EMPLOYER_PROFILE_REPOSITORY = Symbol('EMPLOYER_PROFILE_REPOSITORY');

export interface EmployerProfileRepository {
  findByUserId(userId: string): Promise<EmployerProfile | null>;
  insert(profile: EmployerProfile): Promise<void>;
  update(profile: EmployerProfile): Promise<void>;
}
