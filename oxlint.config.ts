import { baseConfig } from '@marcalexiei/oxlint-config/base';
import { domConfig } from '@marcalexiei/oxlint-config/dom';
import { typescriptConfig } from '@marcalexiei/oxlint-config/typescript';
import { vitestConfig } from '@marcalexiei/oxlint-config/vitest';
import { defineConfig } from 'oxlint';

export default defineConfig({
  extends: [baseConfig, domConfig, typescriptConfig],

  env: {
    browser: true,
  },

  options: {
    // A rule on by default only warns, and a passing check is never read.
    denyWarnings: true,
  },

  overrides: [
    {
      files: ['test/**/*.spec.ts'],
      ...vitestConfig,
      // Enabling `jest` alongside `vitest` reports every shared rule twice.
      plugins: ['vitest'],
      rules: {
        ...vitestConfig.rules,
        // The rule counts the `?.` and `??` that `noUncheckedIndexedAccess` forces.
        'vitest/no-conditional-in-test': 'off',
      },
    },
    {
      // Each glyph is keyed by the letter it draws, and `x` is its SVG coordinate.
      files: ['src/logo/letters.ts'],
      rules: { 'eslint/id-length': 'off' },
    },
  ],
});
