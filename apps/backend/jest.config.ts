import type { Config } from 'jest';

const config: Config = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  rootDir: '.',
  testMatch: ['<rootDir>/tests/**/*.test.ts'],
  moduleNameMapper: {
    // Map any remaining shared-types cross-package imports in tests
    '^../../../packages/shared-types/src$': '<rootDir>/tests/__mocks__/shared-types.ts',
    '^../../../packages/shared-types/src/(.*)$': '<rootDir>/tests/__mocks__/shared-types.ts',
    // Map local shared types for test files if needed
    '^../../types/shared$': '<rootDir>/tests/__mocks__/shared-types.ts',
  },
  clearMocks: true,
  coverageDirectory: 'coverage',
  coverageReporters: ['text', 'lcov'],
  collectCoverageFrom: ['src/**/*.ts', '!src/server.ts'],
  globals: {
    'ts-jest': {
      tsconfig: {
        strict: true,
        esModuleInterop: true,
        paths: {},
      },
    },
  },
};

export default config;
