import { readFileSync, writeFileSync, mkdirSync, existsSync, cpSync, readdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const distRoot = join(root, 'dist');
const pkgPath = join(root, 'package.json');
const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'));
const packageDirSegments = pkg.name.split('/');
const packageDirName = packageDirSegments.at(-1) ?? pkg.name;
const packageDir = join(distRoot, ...packageDirSegments);

rmSync(packageDir, { recursive: true, force: true });
mkdirSync(packageDir, { recursive: true });

const { name, version, description, type, sideEffects, publishConfig } = pkg;

const packageJson = {
  name,
  version,
  description,
  type,
  sideEffects,
  main: './index.cjs',
  module: './index.js',
  types: './index.d.ts',
  exports: {
    '.': {
      types: './index.d.ts',
      import: './index.js',
      require: './index.cjs',
      default: './index.js'
    }
  },
  publishConfig,
  peerDependencies: {
    react: '>=18.0.0',
    'react-dom': '>=18.0.0'
  }
};

writeFileSync(join(packageDir, 'package.json'), JSON.stringify(packageJson, null, 2) + '\n');

const componentSourceDir = join(distRoot, 'components');
if (existsSync(componentSourceDir)) {
  for (const componentName of ['Button', 'TextLink']) {
    const sourceDir = join(componentSourceDir, componentName);
    const targetDir = join(packageDir, componentName);

    if (!existsSync(sourceDir)) continue;

    mkdirSync(targetDir, { recursive: true });

    for (const fileName of readdirSync(sourceDir)) {
      const sourceFile = join(sourceDir, fileName);
      const targetFile = join(targetDir, fileName);
      cpSync(sourceFile, targetFile);
    }
  }

  rmSync(componentSourceDir, { recursive: true, force: true });
}

const keepRootFiles = new Set(['index.js', 'index.cjs', 'index.js.map', 'index.cjs.map', 'index.d.ts', 'index.d.ts.map']);
const keepComponentDirs = new Set(['Button', 'TextLink']);
const distEntries = readdirSync(distRoot, { withFileTypes: true });

for (const entry of distEntries) {
  if (entry.name === packageDirName) continue;

  const source = join(distRoot, entry.name);
  const target = join(packageDir, entry.name);

  if (keepRootFiles.has(entry.name) || keepComponentDirs.has(entry.name)) {
    if (existsSync(source)) {
      cpSync(source, target, { recursive: true });
    }
    continue;
  }

  rmSync(source, { recursive: true, force: true });
}

for (const entry of distEntries) {
  if (entry.name === packageDirName) continue;
  const source = join(distRoot, entry.name);
  if (keepRootFiles.has(entry.name) || keepComponentDirs.has(entry.name)) {
    rmSync(source, { recursive: true, force: true });
  }
}
