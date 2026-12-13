const nodeGlobals = Object.fromEntries([
  'Buffer', 'clearInterval', 'clearTimeout', 'console', 'exports', 'global', 'module', 'process', 'require', 'setInterval', 'setTimeout',
].map((name) => [name, 'readonly']))
module.exports = [{
  files: ['**/*.cjs'],
  languageOptions: {
    ecmaVersion: 'latest',
    sourceType: 'commonjs',
    globals: nodeGlobals,
  },
  rules: {
    'no-undef': 'error',
    'no-unused-vars': ['error', { argsIgnorePattern: '^_', caughtErrorsIgnorePattern: '^_' }],
  },
}]
