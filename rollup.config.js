import esbuild from 'rollup-plugin-esbuild';
import dts from 'rollup-plugin-dts';
import postcss from 'rollup-plugin-postcss';

const external = ['react', 'react-dom', 'react/jsx-runtime'];

const entries = {
  index: 'src/index.ts',
  Button: 'src/components/Button/index.ts',
  Carousel: 'src/components/Carousel/index.ts',
  Grid: 'src/components/Grid/index.ts',
  Modal: 'src/components/Modal/index.ts',
  TextLink: 'src/components/TextLink/index.ts',
  TileContainer: 'src/components/TileContainer/index.ts'
};

const componentNames = Object.keys(entries).filter((name) => name !== 'index');

// Matches a component source id (e.g. './components/Button' or its resolved
// absolute path) and returns the component name, or null if it isn't one.
const componentNameFromId = (id) => {
  const match = /components\/([^/\\]+)(?:\/index(?:\.tsx?)?)?$/.exec(id.replace(/\\/g, '/'));
  return match && componentNames.includes(match[1]) ? match[1] : null;
};

// The root index only re-exports components (see src/index.ts), so instead of
// inlining each component's source again, its bundle imports the already-built
// per-component bundles from their sibling dist folders.
const componentPath = (id, format) => {
  const name = componentNameFromId(id);
  if (!name) return id;
  return format === 'es' ? `../${name}/esm/index.js` : `../${name}/cjs/index.cjs`;
};

// Each entry is built independently (not as a multi-input build) so its bundle
// is fully self-contained under its own folder, with no shared chunks at the dist root.
const bundleConfigs = Object.entries(entries).map(([name, input]) => {
  const outDir = name === 'index' ? 'dist' : `dist/${name}`;
  const isIndex = name === 'index';

  return {
    input,
    output: [
      {
        dir: `${outDir}/esm`,
        format: 'es',
        sourcemap: true,
        entryFileNames: 'index.js',
        ...(isIndex && { paths: (id) => componentPath(id, 'es') })
      },
      {
        dir: `${outDir}/cjs`,
        format: 'cjs',
        sourcemap: true,
        exports: 'named',
        entryFileNames: 'index.cjs',
        ...(isIndex && { paths: (id) => componentPath(id, 'cjs') })
      }
    ],
    external: isIndex ? (id) => external.includes(id) || Boolean(componentNameFromId(id)) : external,
    treeshake: true,
    plugins: [
      postcss({
        sourceMap: true,
        extract: true,
        minimize: false,
        // Keep CSS Modules' class-name-to-key mapping but skip the hash, so
        // `.module.scss` files still produce a styles object with plain class names.
        modules: {
          generateScopedName: '[local]'
        }
      }),
      esbuild({
        target: 'ES2020',
        sourceMap: true
      })
    ]
  };
});

const config = [
  ...bundleConfigs,
  {
    input: 'dist/index.d.ts',
    output: {
      file: 'dist/index.d.ts',
      format: 'es'
    },
    plugins: [
      // tsc keeps side-effect CSS imports (e.g. './styles/tokens.css') in the
      // .d.ts output; drop them so the bundled declaration has no CSS references.
      {
        name: 'drop-css-imports',
        resolveId: (id) => (id.endsWith('.css') ? '\0empty-css' : null),
        load: (id) => (id === '\0empty-css' ? 'export {};' : null)
      },
      dts()
    ]
  }
];

export default config;

