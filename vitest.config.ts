import path from 'node:path'
import { defineConfig } from 'vitest/config'

export default defineConfig({
    esbuild: { jsx: 'automatic' },
    resolve: { alias: { '@': path.resolve(__dirname) } },
    test: {
        // jest-based suites live elsewhere under tests/; vitest owns only the i18n suite
        include: ['tests/i18n/**/*.test.{ts,tsx}', 'tests/tools/**/*.test.ts', 'tests/unit/**/*.test.{ts,tsx}'],
        environment: 'node',
        testTimeout: 30_000,
        // next-intl's ESM build imports 'next/server' without an extension; Vite must resolve it
        server: { deps: { inline: ['next-intl'] } },
        coverage: {
            provider: 'v8',
            reporter: ['text'], reportOnFailure: true,
            include: [
                'lib/credits/**/*.ts',
                'lib/auth/**/*.ts',
                'lib/tools/registry.ts',
                'lib/trend-engine/analyzer.ts',
                'lib/data-validation/**/*.ts',
                'lib/i18n/**/*.ts',
                'app/[[]locale]/tools/hook-generator/processor.js',
                'app/[[]locale]/tools/hashtag-generator/processor.js',
                'app/[[]locale]/tools/title-generator/processor.js',
            ],
        },
    },
})
