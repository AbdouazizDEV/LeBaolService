import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

export function loadEnvFile(name: string): Record<string, string> {
  const content = readFileSync(resolve(process.cwd(), name), 'utf8');
  const values: Record<string, string> = {};

  for (const line of content.split('\n')) {
    const trimmed = line.trim();
    if (trimmed.length === 0 || trimmed.startsWith('#')) {
      continue;
    }

    const separator = trimmed.indexOf('=');
    if (separator === -1) {
      continue;
    }

    values[trimmed.slice(0, separator)] = trimmed.slice(separator + 1);
  }

  return values;
}
