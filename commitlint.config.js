/** @type {import('@commitlint/types').UserConfig} */
export default {
  extends: ['@commitlint/config-conventional'],
  // Les commits de Dependabot ont des lignes de corps trop longues : on les ignore
  ignores: [(message) => message.includes('Signed-off-by: dependabot[bot]')],
};
