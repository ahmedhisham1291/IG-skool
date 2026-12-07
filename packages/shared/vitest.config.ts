import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['src/**/*.test.ts'],
    passWithNoTests: true,
    coverage: {
      // A report, never a gate (docs/OPERATIONS.md, "Coverage"): no threshold.
      provider: 'v8',
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['src/**/*.test.{ts,tsx}', 'src/**/*.d.ts', 'src/database.types.ts'],
      reporter: ['text-summary', 'json-summary'],
    },
  },
});
