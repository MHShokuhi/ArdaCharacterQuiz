import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import globals from 'globals';

export default tseslint.config(
  js.configs.recommended,
  ...tseslint.configs.recommended,
  { ignores: ['dist/**', 'node_modules/**', 'coverage/**'] },
  {
    rules: {
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
      '@typescript-eslint/no-explicit-any': 'warn',
    },
  },
  // Node build scripts (.mjs)
  {
    files: ['scripts/**/*.mjs', '*.mjs', '**/*.config.js', '**/*.config.mjs'],
    languageOptions: { globals: { ...globals.node } },
  },
);
