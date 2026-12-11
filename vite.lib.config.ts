import { defineConfig, type Plugin } from 'vite'
import vue from '@vitejs/plugin-vue'
import dts from 'vite-plugin-dts'
import { transform } from 'esbuild'
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'fs'
import { resolve } from 'path'

function copyThemesPlugin(): Plugin {
  return {
    name: 'mfs-copy-themes',
    generateBundle(_, bundle) {
      for (const [fileName, item] of Object.entries(bundle)) {
        if (item.type !== 'chunk') continue
        const match = fileName.match(/^components\/(.+)\.vue\.js$/)
        if (!match) continue
        const cssAsset = `assets/components/${match[1]}.css`
        if (!(cssAsset in bundle)) continue
        const importStmt = `import "../${cssAsset}";\n`
        const emptyCssRe = /\/\* empty css[^*]*\*\/\n?/
        item.code = emptyCssRe.test(item.code)
          ? item.code.replace(emptyCssRe, importStmt)
          : importStmt + item.code
      }
    },
    async closeBundle() {
      const srcDir = resolve(__dirname, 'src/lib/themes')
      const outDir = resolve(__dirname, 'dist/themes')
      mkdirSync(outDir, { recursive: true })

      for (const file of readdirSync(srcDir)) {
        if (!file.endsWith('.css')) continue
        const css = readFileSync(resolve(srcDir, file), 'utf8')
        const result = await transform(css, { loader: 'css', minify: true })
        writeFileSync(resolve(outDir, file), result.code)
      }
    }
  }
}

// Pass 1: ESM modular library build for tree-shaking & per-theme CSS
export default defineConfig({
  publicDir: false,
  plugins: [
    vue(),
    dts({
      tsconfigPath: './tsconfig.app.json',
      include: ['src/lib'],
      entryRoot: 'src/lib',
      rollupTypes: false
    }),
    copyThemesPlugin()
  ],
  build: {
    emptyOutDir: true,
    cssCodeSplit: true,
    lib: {
      entry: {
        index: resolve(__dirname, 'src/lib/index.ts'),
        resolver: resolve(__dirname, 'src/lib/resolver.ts')
      },
      formats: ['es']
    },
    rollupOptions: {
      external: ['vue'],
      output: {
        preserveModules: true,
        preserveModulesRoot: 'src/lib',
        entryFileNames: '[name].js',
        chunkFileNames: '[name].js',
        assetFileNames: 'assets/[name][extname]'
      }
    }
  }
})
