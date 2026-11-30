import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['tests/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      include: ['src/**/*.ts'],
      // text : console ; html : rapport navigable ; json-summary + json : commentaire de PR en CI
      reporter: ['text', 'html', 'json-summary', 'json'],
      reportOnFailure: true,
      // Sous ces seuils, la commande échoue (et donc la CI)
      thresholds: {
        lines: 80,
        branches: 80,
        functions: 80,
        statements: 80,
      },
    },
  },
});
