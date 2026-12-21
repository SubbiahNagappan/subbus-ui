import { readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { getComponentNames } from './component-list.mjs';

const root = process.cwd();
const srcIndexPath = join(root, 'src', 'index.ts');
const componentNames = getComponentNames(join(root, 'src', 'components'));

const lines = [
  "import './styles/tokens.css';",
  '',
  '// Components',
  // `export *` so a component folder can also expose companions (e.g. GridItem)
  // and shared types alongside <Name> and <Name>Props.
  ...componentNames.map((componentName) => `export * from './components/${componentName}';`)
];

writeFileSync(srcIndexPath, `${lines.join('\n')}\n`);
