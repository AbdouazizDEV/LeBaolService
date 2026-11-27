export interface EmployerFavorite {
  id: string;
  employerUserId: string;
  employeeUserId: string;
  createdAt: Date;
}

export interface FavoritePage {
  items: EmployerFavorite[];
  total: number;
}

export const EMPLOYER_FAVORITE_REPOSITORY = Symbol('EMPLOYER_FAVORITE_REPOSITORY');

export interface EmployerFavoriteRepository {
  countByEmployer(employerUserId: string): Promise<number>;
  findPair(employerUserId: string, employeeUserId: string): Promise<EmployerFavorite | null>;
  listByEmployer(employerUserId: string, offset: number, limit: number): Promise<FavoritePage>;
  insert(favorite: EmployerFavorite): Promise<void>;
  deletePair(employerUserId: string, employeeUserId: string): Promise<boolean>;
}
