import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import dts from 'vite-plugin-dts'
import path from 'node:path'

export default defineConfig(({ mode }) => {
  if (mode === 'lib') {
    return {
      plugins: [react(), tailwindcss(), dts({ include: ['src'] })],
      resolve: {
        // Replace the CJS `use-sync-external-store` shims (transitive via Radix)
        // with native-React ESM shims; otherwise rolldown bakes a `require('react')`
        // shim into the lib bundle that throws in the browser.
        alias: [
          {
            find: 'use-sync-external-store/shim/with-selector',
            replacement: path.resolve(__dirname, '../vendor-shims/use-sync-external-store/shim-with-selector.js'),
          },
          {
            find: 'use-sync-external-store/shim',
            replacement: path.resolve(__dirname, '../vendor-shims/use-sync-external-store/shim.js'),
          },
        ],
      },
      build: {
        lib: {
          entry: path.resolve(__dirname, 'src/index.ts'),
          name: 'FamilyOsUI',
          formats: ['es'],
          fileName: 'index',
        },
        rollupOptions: {
          external: ['react', 'react-dom', 'react/jsx-runtime', '@familyos/i18n'],
          output: {
            globals: {
              react: 'React',
              'react-dom': 'ReactDOM',
              '@familyos/i18n': 'FamilyOsI18n',
            },
          },
        },
        cssCodeSplit: false,
      },
    }
  }

  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    server: {
      port: 6006,
    },
  }
})
