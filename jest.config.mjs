import { sharedJestConfig } from './jest.shared.mjs';

const coverageThreshold = Number(process.env.COVERAGE_THRESHOLD ?? '80');

export default {
  ...sharedJestConfig,
  testMatch: ['<rootDir>/src/**/*.spec.ts'],
  collectCoverageFrom: ['src/config/**/*.ts', '!src/config/**/*.spec.ts'],
  coverageDirectory: 'coverage',
  coverageThreshold: {
    './src/config/': {
      branches: coverageThreshold,
      functions: coverageThreshold,
      lines: coverageThreshold,
      statements: coverageThreshold,
    },
  },
};
