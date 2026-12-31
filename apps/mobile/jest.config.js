/** @type {import('jest').Config} */
module.exports = {
  preset: 'jest-expo',
  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
  // scripts/*.test.mjs are node tests that CI runs with `node --test`.
  testPathIgnorePatterns: ['/node_modules/', '/dist/', '/.screenshots/', '<rootDir>/scripts/'],
  // pnpm keeps packages under node_modules/.pnpm/<name>/node_modules/<name>: transform the
  // React Native, Expo and icon packages that ship untranspiled code.
  transformIgnorePatterns: [
    'node_modules/(?!(?:\\.pnpm/[^/]+/node_modules/)?((jest-)?react-native|@react-native(-community)?|expo(nent)?|@expo(nent)?/.*|@expo-google-fonts/.*|expo-router|react-navigation|@react-navigation/.*|react-native-svg|lucide-react-native|standard-navigation))',
  ],
  // lucide-react-native resolves to an .mjs build that Jest's transform skips; use its CommonJS build.
  moduleNameMapper: {
    '^lucide-react-native/icons/(.*)$':
      '<rootDir>/node_modules/lucide-react-native/dist/cjs/icons/$1.js',
    '^lucide-react-native$':
      '<rootDir>/node_modules/lucide-react-native/dist/cjs/lucide-react-native.js',
  },
  maxWorkers: 2,
  // The first test of a file loads the whole screen; on a slow machine that took more than 5 seconds.
  testTimeout: 20000,
  // A report, never a gate (docs/OPERATIONS.md, "Coverage"): no threshold.
  collectCoverageFrom: ['src/**/*.{ts,tsx}', 'app/**/*.{ts,tsx}', '!**/__tests__/**', '!**/*.d.ts'],
  coverageReporters: ['text-summary', 'json-summary'],
};
