import js from '@eslint/js';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  { ignores: ['build/**', 'node_modules/**', 'worker/**'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['src/**/*.{js,jsx,ts,tsx}'],
    languageOptions: {
      ecmaVersion: 2022,
      globals: {
        ...globals.browser,
        ...globals.es2021,
      },
      parserOptions: {
        ecmaFeatures: { jsx: true },
      },
    },
    plugins: {
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/no-unused-vars': [
        'warn',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
      '@typescript-eslint/ban-ts-comment': 'off',
      'no-unused-vars': 'off',
    },
  },
  {
    // Pre-existing violations. CI runs `npm run lint` and must stay green
    // without hiding the same rules in new files.
    files: [
      'src/components/github/ContributionCalendar.tsx',
      'src/components/layout/SiteHeader.tsx',
      'src/pages/Traffic/components/NotifyRecipientsSection.tsx',
      'src/pages/Traffic/useTrafficData.ts',
    ],
    rules: {
      'react-hooks/set-state-in-effect': 'off',
      'no-useless-catch': 'off',
    },
  }
);
