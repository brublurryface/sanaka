import typescript from 'typescript-eslint';
import angular from '@angular-eslint/eslint-plugin';
import templates from '@angular-eslint/eslint-plugin-template';
import templateParser from '@angular-eslint/template-parser';
import rxjs from 'eslint-plugin-rxjs-x';

// Tipos e templates seguem os mesmos projetos usados pelos compiladores do Sanaka.
export default [
  {
    ignores: ['node_modules/**', 'dist/**', '.angular/**', 'coverage/**'],
  },
  {
    files: [
      'src/**/*.ts',
      'e2e/**/*.ts',
      'testing/**/*.{ts,mts}',
      'experiments/**/*.ts',
      '.storybook/**/*.{ts,mts}',
      'storybook/**/*.ts',
      '*.ts',
      '*.mts',
    ],
    languageOptions: {
      parser: typescript.parser,
      parserOptions: {
        project: './tsconfig.check.json',
        tsconfigRootDir: import.meta.dirname,
      },
    },
    plugins: {
      '@typescript-eslint': typescript.plugin,
      '@angular-eslint': angular,
      'rxjs-x': rxjs,
    },
    processor: templates.processors['extract-inline-html'],
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-floating-promises': 'error',
      '@typescript-eslint/no-misused-promises': 'error',
      '@typescript-eslint/await-thenable': 'error',
      '@angular-eslint/no-output-on-prefix': 'error',
      '@angular-eslint/no-output-native': 'error',
      '@angular-eslint/no-input-rename': 'error',
      'rxjs-x/no-async-subscribe': 'error',
      'rxjs-x/no-ignored-notifier': 'error',
      'rxjs-x/no-unsafe-takeuntil': ['error', { alias: ['takeUntilDestroyed'] }],
    },
  },
  {
    files: ['src/**/*.ts'],
    ignores: ['**/*.spec.ts'],
    rules: {
      // Os testes de recuperação exercitam deliberadamente uma assinatura reentrante.
      'rxjs-x/no-nested-subscribe': 'error',
    },
  },
  {
    files: ['src/**/*.html', 'storybook/**/*.html'],
    languageOptions: { parser: templateParser },
    plugins: { '@angular-eslint/template': templates },
    rules: {
      '@angular-eslint/template/banana-in-box': 'error',
      '@angular-eslint/template/eqeqeq': 'error',
      '@angular-eslint/template/valid-aria': 'error',
      '@angular-eslint/template/alt-text': 'error',
      '@angular-eslint/template/label-has-associated-control': 'error',
      '@angular-eslint/template/no-positive-tabindex': 'error',
    },
  },
];
