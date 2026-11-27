export function uniqueConstraintName(error: unknown): string | undefined {
  if (typeof error !== 'object' || error === null || !('driverError' in error)) {
    return undefined;
  }

  const driverError = error.driverError;
  if (typeof driverError !== 'object' || driverError === null) {
    return undefined;
  }

  if (!('code' in driverError) || driverError.code !== '23505') {
    return undefined;
  }

  if (!('constraint' in driverError) || typeof driverError.constraint !== 'string') {
    return undefined;
  }

  return driverError.constraint;
}
