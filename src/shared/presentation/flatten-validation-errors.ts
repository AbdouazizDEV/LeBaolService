import type { ValidationError } from 'class-validator';

export interface FieldViolation {
  field: string;
  constraints: string[];
}

export function flattenValidationErrors(errors: ValidationError[]): FieldViolation[] {
  return errors.flatMap((error) => {
    const constraints = error.constraints ? Object.keys(error.constraints) : [];
    const current = constraints.length > 0 ? [{ field: error.property, constraints }] : [];
    const children = error.children?.length
      ? flattenValidationErrors(error.children).map((child) => ({
          field: `${error.property}.${child.field}`,
          constraints: child.constraints,
        }))
      : [];

    return [...current, ...children];
  });
}
