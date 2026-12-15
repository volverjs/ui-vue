import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, URL } from 'node:url'
import { globSync } from 'glob'
import { build, mergeConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { externalizeDeps } from 'vite-plugin-externalize-deps'
import ESLint from '@nabla/vite-plugin-eslint'
import AutoImport from 'unplugin-auto-import/vite'
import { kebabCase } from 'change-case'

const hot = process.argv.includes('--hot')
const watch = hot ? {} : undefined
const minify = hot ? false : 'esbuild'

// NOTE: do NOT clean ./dist here. `generate-tsd` runs before this script and
// emits the .d.ts declarations into ./dist; wiping the directory at this point
// would delete them (every build() below uses `emptyOutDir: false`, so the .js
// bundles are added alongside the declarations). The clean step runs as a
// separate `clean` npm script before `generate-tsd` instead.

// load package.json and reset exports
const packageJson = JSON.parse(fs.readFileSync('./package.json'))
packageJson.exports = {
    './src/*': './src/*',
    './dist/*': './dist/*',
}
packageJson.typesVersions = {
    '*': {},
}

const baseConfig = {
    plugins: [
        vue({
            template: {
                compilerOptions: {
                    comments: false,
                },
            },
        }),
        externalizeDeps(),
        ESLint(),
        AutoImport({
            // global imports to register
            imports: ['vue', '@vueuse/core'],
            // Auto import for module exports under directories
            // by default it only scan one level of modules under the directory
            dirs: ['./src/composables/**', './src/utils/'],
            // the builds below run in parallel, each with its own plugin, and
            // writing the same file from all of them left it corrupted. It is
            // kept up to date by the dev server, and `generate-tsd` has
            // already read it by now.
            dts: false,
        }),
    ],
    configFile: false,
    resolve: {
        alias: {
            '@': fileURLToPath(new URL('../src', import.meta.url)),
        },
    },
    build: {
        rollupOptions: {
            output: {
                globals: {
                    'vue': 'Vue',
                    '@vueuse/core': 'VueuseCore',
                    '@iconify/vue': 'IconifyVue',
                    '@floating-ui/vue': 'FloatingUiVue',
                    '@tanstack/vue-virtual': 'TanstackVueVirtual',
                    'mitt': 'mitt',
                    'dot-prop': 'dotProp',
                    'vuedraggable': 'vuedraggable',
                    'vue-imask': 'vueImask',
                    'comlink': 'comlink',
                    'pica': 'pica',
                },
            },
        },
    },
}

// build library
packageJson.exports['.'] = {
    types: './dist/index.d.ts',
    import: './dist/index.es.js',
    default: './dist/index.umd.js',
}
packageJson.typesVersions['*']['*'] = ['dist/index.d.ts']
build(mergeConfig(baseConfig, {
    build: {
        watch,
        minify,
        emptyOutDir: false,
        lib: {
            name: 'volver',
            entry: './src/index.ts',
            fileName: format => `index.${format}.js`,
        },
    },
}))

// build resolvers
packageJson.exports['./resolvers/unplugin'] = {
    types: './dist/resolvers/unplugin.d.ts',
    import: './dist/resolvers/unplugin.es.js',
    default: './dist/resolvers/unplugin.umd.js',
}
packageJson.typesVersions['*']['resolvers/unplugin'] = [
    'dist/resolvers/unplugin.d.ts',
]
build(mergeConfig(baseConfig, {
    build: {
        watch,
        minify,
        emptyOutDir: false,
        lib: {
            name: 'components',
            entry: './src/resolvers/unplugin.ts',
            fileName: format => `resolvers/unplugin.${format}.js`,
        },
    },
}))

// build icons
packageJson.exports[`./icons`] = {
    types: './dist/icons.d.ts',
    import: './dist/icons.es.js',
    default: './dist/icons.umd.js',
}
packageJson.typesVersions['*'].icons = ['dist/icons.d.ts']
build({
    configFile: false,
    build: {
        watch,
        minify,
        emptyOutDir: false,
        lib: {
            name: 'icons',
            entry: './src/icons.ts',
            fileName: format => `icons.${format}.js`,
        },
        rollupOptions: {
            output: {
                exports: 'named',
            },
        },
    },
})
build({
    configFile: false,
    build: {
        watch,
        minify,
        emptyOutDir: false,
        outDir: 'bin',
        ssr: true,
        lib: {
            name: 'generate-icons',
            entry: './scripts/icons.ts',
            fileName: format => `generate-icons.${format}.js`,
        },
    },
})

// build directives library
packageJson.exports['./directives'] = {
    types: './dist/directives/index.d.ts',
    import: './dist/directives/index.es.js',
    default: './dist/directives/index.umd.js',
}
packageJson.typesVersions['*'].directives = ['dist/directives/index.d.ts']
build(mergeConfig(baseConfig, {
    build: {
        watch,
        minify,
        emptyOutDir: false,
        lib: {
            name: 'directives',
            entry: './src/directives/index.ts',
            fileName: format => `directives/index.${format}.js`,
        },
    },
}))

// build single directives
const directives = globSync('./src/directives/v-!(_*).ts')
const directivesSources = directives.map((entry) => {
    const exportName = entry.replace(/.\/src\/|.ts|\/index/g, '')
    const splittedExportName = exportName.split('/')
    const name = splittedExportName.pop()
    return {
        name,
        entry,
    }
})
directivesSources.forEach(({ name, entry }) => {
    const paramCaseName = kebabCase(name)
    const subPath = `directives/${name}`
    packageJson.exports[`./${paramCaseName}`] = {
        types: `./dist/${subPath}.d.ts`,
        import: `./dist/${subPath}.es.js`,
        default: `./dist/${subPath}.umd.js`,
    }
    packageJson.typesVersions['*'][paramCaseName] = [`dist/${subPath}.d.ts`]

    build(mergeConfig(baseConfig, {
        build: {
            watch: hot ? {} : undefined,
            minify,
            lib: {
                name,
                entry,
                fileName: format => `${subPath}.${format}.js`,
            },
            emptyOutDir: false,
        },
    }))
})

// build composables library
packageJson.exports['./composables'] = {
    types: './dist/composables/index.d.ts',
    import: './dist/composables/index.es.js',
    default: './dist/composables/index.umd.js',
}
packageJson.typesVersions['*'].composables = ['dist/composables/index.d.ts']
build(mergeConfig(baseConfig, {
    build: {
        watch,
        minify,
        emptyOutDir: false,
        lib: {
            name: 'composables',
            entry: './src/composables/index.ts',
            fileName: format => `composables/index.${format}.js`,
        },
    },
}))

// build json-render catalog & registry
packageJson.exports['./json-render'] = {
    types: './dist/json-render/index.d.ts',
    import: './dist/json-render/index.es.js',
    default: './dist/json-render/index.umd.js',
}
packageJson.typesVersions['*']['json-render'] = ['dist/json-render/index.d.ts']
build(mergeConfig(baseConfig, {
    build: {
        watch,
        minify,
        emptyOutDir: false,
        lib: {
            name: 'jsonRender',
            entry: './src/json-render/index.ts',
            fileName: format => `json-render/index.${format}.js`,
        },
        rollupOptions: {
            output: {
                globals: {
                    '@json-render/core': 'JsonRenderCore',
                    '@json-render/vue': 'JsonRenderVue',
                    'zod': 'Zod',
                },
            },
        },
    },
}))

// build components library
packageJson.exports['./components'] = {
    types: './dist/components/index.d.ts',
    import: './dist/components/index.es.js',
    default: './dist/components/index.umd.js',
}
packageJson.typesVersions['*'].components = ['dist/components/index.d.ts']
build(mergeConfig(baseConfig, {
    build: {
        watch,
        minify,
        emptyOutDir: false,
        lib: {
            name: 'components',
            entry: './src/components/index.ts',
            fileName: format => `components/index.${format}.js`,
        },
    },
}))

// build single components
const components = globSync('./src/components/**/!(_*).vue')
const componentsSources = components.map((entry) => {
    const exportName = entry.replace(/.\/src\/|.vue|\/index/g, '')
    const splittedExportName = exportName.split('/')
    const name = splittedExportName.pop()
    return {
        name,
        entry,
    }
})
componentsSources.forEach(({ name, entry }) => {
    const paramCaseName = kebabCase(name)
    const subPath = `components/${name}/${name}`
    // vue-tsc mirrors the sources, so the declaration of a component that
    // shares a folder, such as VvDropdownAction, is in that folder
    const types = `dist/${path.posix.relative('src', entry)}.d.ts`
    packageJson.exports[`./${paramCaseName}`] = {
        types: `./${types}`,
        import: `./dist/${subPath}.es.js`,
        default: `./dist/${subPath}.umd.js`,
    }
    packageJson.typesVersions['*'][paramCaseName] = [types]

    build(mergeConfig(baseConfig, {
        build: {
            watch: hot ? {} : undefined,
            minify,
            lib: {
                name,
                entry,
                fileName: format => `${subPath}.${format}.js`,
            },
            emptyOutDir: false,
        },
    }))
})

// sort the exports, `.` first, and the paths of `typesVersions`. The
// comparator returned a boolean, which is no order: the keys kept the order
// glob found the files in, and glob 15 walks in another one
function byKey(a, b) {
    if (a === b) {
        return 0
    }
    if (a === '.' || b === '.') {
        return a === '.' ? -1 : 1
    }
    return a < b ? -1 : 1
}
function sortKeys(object) {
    return Object.fromEntries(
        Object.entries(object).sort(([a], [b]) => byKey(a, b)),
    )
}
packageJson.exports = sortKeys(packageJson.exports)
packageJson.typesVersions['*'] = sortKeys(packageJson.typesVersions['*'])

// update package.json
fs.writeFileSync('./package.json', JSON.stringify(packageJson, null, 2))
