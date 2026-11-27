import { ConfigService } from '@nestjs/config';
import { BUSINESS_CONFIG_NAMESPACE, type BusinessConfig } from '../../../config/business.config.js';

export const CATALOGS_POLICY = Symbol('CATALOGS_POLICY');

export interface CatalogsPolicy {
  codeMaxLength: number;
  labelMaxLength: number;
  descriptionMaxLength: number;
}

export function createCatalogsPolicy(config: ConfigService): CatalogsPolicy {
  const business = config.getOrThrow<BusinessConfig>(BUSINESS_CONFIG_NAMESPACE);
  return {
    codeMaxLength: business.catalogCodeMaxLength,
    labelMaxLength: business.catalogLabelMaxLength,
    descriptionMaxLength: business.catalogDescriptionMaxLength,
  };
}
