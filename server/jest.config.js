/**
 * Jest configuration.
 *   pnpm test            run everything once
 *   pnpm test:watch      re-run on file changes
 *
 * Unit tests (validations, helpers) need nothing else. API tests start an in-memory MongoDB
 * (mongodb-memory-server) in globalSetup; the first run downloads a MongoDB binary once.
 * To use an installed mongod instead, set MONGOMS_SYSTEM_BINARY=/usr/bin/mongod.
 */
/** @type {import('jest').Config} */
module.exports = {
  testEnvironment: "node",
  rootDir: "src",
  testRegex: ".*\\.spec\\.ts$",
  transform: { "^.+\\.ts$": ["ts-jest", { tsconfig: "<rootDir>/../tsconfig.test.json", diagnostics: { ignoreCodes: [151002] } }] },
  globalSetup: "<rootDir>/__tests__/setup/globalSetup.ts",
  globalTeardown: "<rootDir>/__tests__/setup/globalTeardown.ts",
  setupFiles: ["<rootDir>/__tests__/setup/env.ts"],
  collectCoverageFrom: ["**/*.ts", "!**/__tests__/**", "!**/__mocks__/**", "!index.ts", "!configs/swaggerConfig.ts"],
  coverageDirectory: "../coverage",
  testTimeout: 30000,
};
