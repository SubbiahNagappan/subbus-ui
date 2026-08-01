import esbuild from 'rollup-plugin-esbuild';
import dts from 'rollup-plugin-dts';
import postcss from 'rollup-plugin-postcss';

const external = ['react', 'react-dom', 'react/jsx-runtime'];

const config = [
  {
    input: {
      index: 'src/index.ts',
      Button: 'src/components/Button/index.ts',
      TextLink: 'src/components/TextLink/index.ts'
    },
    output: [
      {
        dir: 'dist',
        format: 'es',
        sourcemap: true,
        entryFileNames: (chunkInfo) => {
          if (chunkInfo.name === 'index') {
            return 'index.js';
          }

          return `${chunkInfo.name}/index.js`;
        },
        chunkFileNames: '[name].js'
      },
      {
        dir: 'dist',
        format: 'cjs',
        sourcemap: true,
        exports: 'named',
        entryFileNames: (chunkInfo) => {
          if (chunkInfo.name === 'index') {
            return 'index.cjs';
          }

          return `${chunkInfo.name}/index.cjs`;
        },
        chunkFileNames: '[name].cjs'
      }
    ],
    external,
    treeshake: true,
    plugins: [
      postcss({
        sourceMap: true,
        extract: false,
        minimize: false,
        modules: false
      }),
      esbuild({
        target: 'ES2020',
        sourceMap: true
      })
    ]
  },
  {
    input: 'dist/index.d.ts',
    output: {
      file: 'dist/index.d.ts',
      format: 'es'
    },
    plugins: [dts()]
  }
];

export default config;
