import { registerHooks } from 'node:module'
import { existsSync } from 'node:fs'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { dirname, resolve as resolvePath } from 'node:path'

const repoRoot = resolvePath(dirname(fileURLToPath(import.meta.url)), '..')

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === 'next/server') {
      return nextResolve('next/server.js', context)
    }
    if (specifier.startsWith('@/')) {
      const target = resolvePath(repoRoot, specifier.slice(2))
      for (const candidate of [target, `${target}.ts`, `${target}.tsx`, `${target}/index.ts`]) {
        if (existsSync(candidate)) {
          return nextResolve(pathToFileURL(candidate).href, context)
        }
      }
    }
    if (
      (specifier.startsWith('./') || specifier.startsWith('../')) &&
      context.parentURL?.startsWith('file:') &&
      !context.parentURL.includes('node_modules')
    ) {
      const parentDir = dirname(fileURLToPath(context.parentURL))
      const target = resolvePath(parentDir, specifier)
      for (const candidate of [`${target}.ts`, `${target}.tsx`, `${target}/index.ts`, target]) {
        if (existsSync(candidate)) {
          return nextResolve(pathToFileURL(candidate).href, context)
        }
      }
    }
    return nextResolve(specifier, context)
  },
})
