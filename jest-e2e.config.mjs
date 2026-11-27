import { sharedJestConfig } from './jest.shared.mjs';

export default {
  ...sharedJestConfig,
  testMatch: ['<rootDir>/test/**/*.e2e-spec.ts'],
  testTimeout: 30000,
};
