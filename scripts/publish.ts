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

function hasNpmToken(): boolean {
  // Token-based auth (granular access token w/ 2FA bypass) — set via
  // NPM_TOKEN env var, consumed by an .npmrc containing:
  //   //registry.npmjs.org/:_authToken=${NPM_TOKEN}
  return Boolean(process.env.NPM_TOKEN && process.env.NPM_TOKEN.trim().length > 0);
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
  const usingToken = hasNpmToken();
  if (usingToken) {
    console.log('\n🔑 Using NPM_TOKEN from environment (2FA-bypass token auth).');
  } else {
    try {
      const whoami = runCapture('npm whoami');
      console.log(`\n👤 Publishing as: ${whoami}`);
    } catch {
      fail(
        'Not logged in to npm and no NPM_TOKEN set. Run `npm login`, or set NPM_TOKEN ' +
          'to a granular access token with 2FA bypass enabled.'
      );
    }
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

  // 10. Publish (kept as npm publish — bun publish's 2FA/token handling is
  // less mature, and this is exactly the step that error came from)
  const access = pkg.name.startsWith('@') ? '--access public' : '';
  let otpFlag = '';
  if (!usingToken) {
    const otp = await ask('\n🔐 Enter your npm OTP (2FA code): ');
    if (!otp) {
      fail('OTP is required to publish without a bypass token.');
    }
    otpFlag = `--otp=${otp}`;
  }
  run(`npm publish ${access} ${otpFlag}`.trim());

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
