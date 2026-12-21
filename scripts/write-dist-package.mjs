import { readFileSync, writeFileSync, mkdirSync, existsSync, cpSync, readdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { getComponentNames } from './component-list.mjs';

const root = process.cwd();
const distRoot = join(root, 'dist');
const pkgPath = join(root, 'package.json');
const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'));
const packageDirSegments = pkg.name.split('/');
const packageDir = join(distRoot, ...packageDirSegments);

rmSync(packageDir, { recursive: true, force: true });
mkdirSync(packageDir, { recursive: true });

const componentNames = getComponentNames(join(root, 'src', 'components'));
const { name, version, description, type, publishConfig } = pkg;

const componentExports = Object.fromEntries(
  componentNames.flatMap((componentName) => [
    [
      `./${componentName}`,
      {
        types: `./${componentName}/index.d.ts`,
        import: `./${componentName}/esm/index.js`,
        require: `./${componentName}/cjs/index.cjs`,
        default: `./${componentName}/esm/index.js`
      }
    ],
    [`./${componentName}.css`, `./${componentName}/esm/index.css`]
  ])
);

const packageJson = {
  name,
  version,
  description,
  type,
  sideEffects: ['**/*.css'],
  main: './cjs/index.cjs',
  module: './esm/index.js',
  types: './index.d.ts',
  exports: {
    '.': {
      types: './index.d.ts',
      import: './esm/index.js',
      require: './cjs/index.cjs',
      default: './esm/index.js'
    },
    './index.css': './esm/index.css',
    './fonts.css': './fonts.css',
    ...componentExports
  },
  publishConfig,
  peerDependencies: {
    react: '>=18.0.0',
    'react-dom': '>=18.0.0'
  }
};

writeFileSync(join(packageDir, 'package.json'), JSON.stringify(packageJson, null, 2) + '\n');

// Root entry: esm/cjs bundles plus the bundled, self-contained type declaration.
cpSync(join(distRoot, 'esm'), join(packageDir, 'esm'), { recursive: true });
cpSync(join(distRoot, 'cjs'), join(packageDir, 'cjs'), { recursive: true });
cpSync(join(distRoot, 'index.d.ts'), join(packageDir, 'index.d.ts'));
if (existsSync(join(distRoot, 'index.d.ts.map'))) {
  cpSync(join(distRoot, 'index.d.ts.map'), join(packageDir, 'index.d.ts.map'));
}

// Fonts: @font-face stylesheet plus the woff2 files and their licenses, laid out
// as in src/styles so the relative url()s in fonts.css still resolve.
const stylesDir = join(root, 'src', 'styles');
cpSync(join(stylesDir, 'fonts.css'), join(packageDir, 'fonts.css'));
cpSync(join(stylesDir, 'fonts'), join(packageDir, 'fonts'), { recursive: true });

// Per-component: esm/cjs bundles plus raw declaration files, all nested under the component's own folder.
const componentDeclDir = join(distRoot, 'components');

for (const componentName of componentNames) {
  const componentDir = join(packageDir, componentName);
  mkdirSync(componentDir, { recursive: true });

  cpSync(join(distRoot, componentName, 'esm'), join(componentDir, 'esm'), { recursive: true });
  cpSync(join(distRoot, componentName, 'cjs'), join(componentDir, 'cjs'), { recursive: true });

  const declSourceDir = join(componentDeclDir, componentName);
  if (existsSync(declSourceDir)) {
    cpSync(declSourceDir, componentDir, { recursive: true });
  }
}

// Keep the dist root clean: only the packaged output directory remains.
for (const entry of readdirSync(distRoot, { withFileTypes: true })) {
  if (entry.name === packageDirSegments[0]) continue;
  rmSync(join(distRoot, entry.name), { recursive: true, force: true });
}

