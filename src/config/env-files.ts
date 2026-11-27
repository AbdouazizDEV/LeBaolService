export const ENV_FILE_DEFAULT = '.env';
export const ENV_FILE_TEST = '.env.test';

export function resolveEnvFilePath(nodeEnv: string | undefined): string {
  if (nodeEnv === 'test') {
    return ENV_FILE_TEST;
  }

  return ENV_FILE_DEFAULT;
}
