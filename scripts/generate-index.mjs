import { readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { getComponentNames } from './component-list.mjs';

const root = process.cwd();
const srcIndexPath = join(root, 'src', 'index.ts');
const componentNames = getComponentNames(join(root, 'src', 'components'));

const lines = [
  '// Components',
  ...componentNames.flatMap((componentName) => [
    `export { ${componentName} } from './components/${componentName}';`,
    `export type { ${componentName}Props } from './components/${componentName}';`
  ])
];

writeFileSync(srcIndexPath, `${lines.join('\n')}\n`);
