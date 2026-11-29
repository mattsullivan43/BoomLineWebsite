// Run with the local Boomline frontend checkout as the first argument.
// The website serves the result statically and does not require the product repo to deploy.
const fs = require('node:fs')
const path = require('node:path')
const { createRequire } = require('node:module')
const { execFileSync } = require('node:child_process')
const root = fs.realpathSync(process.argv[2])
const load = createRequire(path.join(root, 'package.json'))
const out = path.resolve(__dirname, '../../public/product-demo')
fs.mkdirSync(out, { recursive: true })
async function build() {
  await load('esbuild').build({
    entryPoints: [path.join(__dirname, 'entry.tsx')],
    outfile: path.join(out, 'board.js'),
    absWorkingDir: root,
    nodePaths: [path.join(root, 'node_modules')],
    bundle: true,
    minify: true,
    legalComments: 'eof',
    jsx: 'automatic',
    alias: {
      ...Object.fromEntries(
        ['react', 'react-dom', 'react-router-dom', '@tanstack/react-query'].map(
          (name) => [name, path.join(root, 'node_modules', name)]
        )
      ),
      '@': path.join(root, 'src'),
      'dispatch-fixtures': path.join(root, 'tests/visual/dispatch-fixtures.ts'),
    },
    define: {
      global: 'globalThis',
      'process.env.NODE_ENV': '"production"',
      'import.meta.env': '{}',
    },
    loader: {
      '.css': 'empty',
      '.svg': 'empty',
      '.png': 'empty',
      '.woff2': 'empty',
    },
    plugins: [
      {
        name: 'demo-shell',
        setup(b) {
          b.onResolve({ filter: /contexts\/AuthContext$/ }, () => ({
            path: path.join(__dirname, 'demo-user.ts'),
          }))
          b.onResolve({ filter: /components\/DashboardLayout$/ }, () => ({
            path: path.join(__dirname, 'shell.tsx'),
          }))
          b.onResolve({ filter: /[?]url$/ }, () => ({
            path: 'unused-document-worker',
            namespace: 'demo',
          }))
          b.onLoad({ filter: /.*/, namespace: 'demo' }, () => ({
            contents: "export default ''",
          }))
        },
      },
    ],
  })
  execFileSync(
    path.join(root, 'node_modules/.bin/tailwindcss'),
    ['-i', 'src/index.css', '-o', path.join(out, 'board.css'), '--minify'],
    { cwd: root }
  )
  const css = path.join(out, 'board.css')
  fs.writeFileSync(
    css,
    fs
      .readFileSync(css, 'utf8')
      .replace(/@import[^;]*?display=swap[^;]*?;/g, '')
      .replace(/@import\s*url\([^)]*\);?/g, '')
  )
}
build().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
