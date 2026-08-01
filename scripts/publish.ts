#!/usr/bin/env bun
import { execSync } from 'child_process';
import readline from 'readline';
import path from 'path';
import fs from 'fs';

const ROOT = path.resolve(__dirname, '..');
const pkgPath = path.join(ROOT, 'package.json');

interface PackageJson {
  name: string;
  version: string;
  [key: string]: unknown;
}

const VALID_BUMPS = [
  'patch',
  'minor',
  'major',
  'prepatch',
  'preminor',
  'premajor',
  'prerelease',
] as const;
type VersionBump = (typeof VALID_BUMPS)[number];

function run(cmd: string): void {
  console.log(`\n$ ${cmd}`);
  execSync(cmd, { stdio: 'inherit', cwd: ROOT });
}

function runCapture(cmd: string): string {
  return execSync(cmd, { cwd: ROOT }).toString().trim();
}

function ask(question: string): Promise<string> {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      rl.close();
      resolve(answer.trim().toLowerCase());
    });
  });
}

function fail(msg: string): never {
  console.error(`\n❌ ${msg}`);
  process.exit(1);
}

function isValidBump(value: string): value is VersionBump {
  return (VALID_BUMPS as readonly string[]).includes(value);
}

async function main(): Promise<void> {
  const versionArg = process.argv[2] || 'patch';
  if (!isValidBump(versionArg)) {
    fail(`Invalid version type "${versionArg}". Use one of: ${VALID_BUMPS.join(', ')}`);
  }

  // 1. Check package.json exists
  if (!fs.existsSync(pkgPath)) fail('package.json not found.');
  const pkg: PackageJson = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));

  // 2. Check git working directory is clean
  let gitStatus = '';
  try {
    gitStatus = runCapture('git status --porcelain');
  } catch {
    console.warn('⚠️  Not a git repo or git unavailable — skipping clean-tree check.');
  }
  if (gitStatus) {
    fail('Uncommitted changes present. Commit or stash before publishing.');
  }

  // 3. Check correct branch (optional but common requirement)
  try {
    const branch = runCapture('git rev-parse --abbrev-ref HEAD');
    if (branch !== 'main' && branch !== 'master') {
      const proceed = await ask(`⚠️  You're on branch "${branch}", not main. Continue? (y/N) `);
      if (proceed !== 'y') {
        console.log('Aborted.');
        process.exit(0);
      }
    }
  } catch {
    // ignore if no git
  }

  // 4. Check npm auth (kept as npm — bun has no equivalent whoami check)
  try {
    const whoami = runCapture('npm whoami');
    console.log(`\n👤 Publishing as: ${whoami}`);
  } catch {
    fail('Not logged in to npm. Run `npm login` first.');
  }

  // 5. Install deps + build via bun
  console.log('\n📥 Installing dependencies...');
  run('bun install --frozen-lockfile');

  console.log('\n📦 Building...');
  run('bun run build');

  // 6. Verify dist exists and isn't empty
  const distPath = path.join(ROOT, 'dist');
  if (!fs.existsSync(distPath) || fs.readdirSync(distPath).length === 0) {
    fail('dist/ is missing or empty after build.');
  }

  // 7. Show what will actually be published (kept as npm pack — bun has no dry-run equivalent)
  console.log('\n🔍 Files that will be published:');
  run('npm pack --dry-run');

  // 8. Confirm
  const confirm = await ask(
    `\nPublish ${pkg.name} with a "${versionArg}" version bump? (y/N) `
  );
  if (confirm !== 'y') {
    console.log('Aborted.');
    process.exit(0);
  }

  // 9. Bump version (kept as npm version — creates git commit + tag, bun has no equivalent)
  run(`npm version ${versionArg}`);

  // 10. Publish via bun
  const access = pkg.name.startsWith('@') ? '--access public' : '';
  run(`bun publish ${access}`.trim());

  // 11. Push git commit + tag
  try {
    run('git push');
    run('git push --tags');
  } catch {
    console.warn('⚠️  Publish succeeded, but git push failed — push manually.');
  }

  const finalPkg: PackageJson = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
  console.log(`\n✅ Published ${finalPkg.name}@${finalPkg.version}`);
}

main().catch((err: unknown) => {
  fail(err instanceof Error ? err.message : String(err));
});