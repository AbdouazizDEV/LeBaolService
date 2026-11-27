export interface Zone {
  id: string;
  parentId: string | null;
  code: string;
  label: string;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export const ZONE_REPOSITORY = Symbol('ZONE_REPOSITORY');

export interface ZoneRepository {
  listActive(parentId?: string | null): Promise<Zone[]>;
  findActiveById(id: string): Promise<Zone | null>;
  findActiveByCode(code: string): Promise<Zone | null>;
  countActiveChildren(parentId: string): Promise<number>;
  insert(zone: Zone): Promise<void>;
  update(zone: Zone): Promise<void>;
}
