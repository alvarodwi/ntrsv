import path from 'path'

import UnoCSS from '@unocss/vite'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vitest/config'

import packageJson from './package.json' with { type: 'json' }

export default defineConfig({
  plugins: [vue(), UnoCSS()],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
  define: {
    __APP_VERSION__: JSON.stringify(packageJson.version),
  },
  test: {
    environment: 'happy-dom',
    restoreMocks: true,
    unstubGlobals: true,
    coverage: {
      // V8 coverage is not supported on Bun.
      provider: 'istanbul',
      include: ['src/**/*.{ts,vue}'],
      // Tests and their helpers. main.ts only starts the app. Sonar excludes the same files.
      exclude: ['**/*.test.ts', 'src/testing/**', 'src/main.ts'],
      reporter: ['text-summary', 'lcovonly'],
    },
  },
})
