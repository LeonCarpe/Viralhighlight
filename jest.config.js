module.exports = {
    testEnvironment: 'node',
    preset: 'ts-jest',
    testMatch: ['**/__tests__/**/*.test.ts', '**/tests/**/*.test.ts'],
    moduleNameMapper: {
        '^@/(.*)$': '<rootDir>/$1',
    },
    setupFilesAfterEnv: ['<rootDir>/tests/setup.ts'],
    collectCoverageFrom: ['app/api/**/*.ts', 'lib/**/*.ts', '!lib/i18n/**', '!**/*.d.ts'],
    coveragePathIgnorePatterns: ['/node_modules/', '/tests/'],
    testTimeout: 30000,
}
