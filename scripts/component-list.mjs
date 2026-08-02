import { readdirSync } from 'node:fs';
import { join } from 'node:path';

export function getComponentNames(componentsDir = join(process.cwd(), 'src', 'components')) {
  return readdirSync(componentsDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
}
