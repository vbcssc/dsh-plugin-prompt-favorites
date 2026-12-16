/**
 * Test setup for the plugin on its own.
 *
 * A published plugin resolves React, the testing library, and the shared client
 * libraries from the profile that installs it. The harness checkout beside this
 * directory keeps those in a workspace package rather than at its root, so the
 * aliases below borrow that package's resolution during development.
 * Longer specifiers come first: an alias matches by prefix, so `react` would
 * otherwise swallow `react/jsx-runtime`.
 */
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

/**
 * Absolute path of a file in this checkout.
 * @param path - path relative to this config.
 * @returns the absolute path.
 */
const at = (path: string): string => fileURLToPath(new URL(path, import.meta.url))

const resolveFromWorkspace = createRequire(at('../deepseek-harness/packages/client/ui-primitives/package.json'))

export default defineConfig({
  resolve: {
    alias: {
      'react/jsx-dev-runtime': resolveFromWorkspace.resolve('react/jsx-dev-runtime'),
      'react/jsx-runtime': resolveFromWorkspace.resolve('react/jsx-runtime'),
      'react-dom/client': resolveFromWorkspace.resolve('react-dom/client'),
      'react-dom': resolveFromWorkspace.resolve('react-dom'),
      react: resolveFromWorkspace.resolve('react'),
      '@testing-library/react': resolveFromWorkspace.resolve('@testing-library/react'),
      '@deepseek-ai/cordis': resolveFromWorkspace.resolve('@deepseek-ai/cordis'),
      '@deepseek-ai/dsh-client-ui-primitives': at('../deepseek-harness/packages/client/ui-primitives/src/client/index.ts'),
      clsx: resolveFromWorkspace.resolve('clsx'),
      '@deepseek-ai/dsh-client-store': at('../deepseek-harness/packages/client/store/src/index.ts'),
    },
  },
  test: {
    include: ['tests/**/*.spec.{ts,tsx}'],
    environment: 'node',
  },
})
