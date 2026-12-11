import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'path'

// Pass 2: UMD single-file bundle + combined mfs-theme.css
export default defineConfig({
  publicDir: false,
  plugins: [vue()],
  build: {
    emptyOutDir: false,
    cssCodeSplit: false,
    lib: {
      entry: resolve(__dirname, 'src/lib/full.ts'),
      name: 'MfsTheme',
      formats: ['umd'],
      fileName: () => 'mfs-theme.umd.cjs',
      cssFileName: 'mfs-theme'
    },
    rollupOptions: {
      external: ['vue'],
      output: {
        globals: {
          vue: 'Vue'
        },
        exports: 'named'
      }
    }
  }
})
