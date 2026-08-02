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

function readPkg(p: string): PackageJson {
  return JSON.parse(fs.readFileSync(p, 'utf8'));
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

function run(cmd: string, cwd: string = ROOT): void {
  console.log(`\n$ ${cmd}`);
  execSync(cmd, { stdio: 'inherit', cwd });
}

function runCapture(cmd: string, cwd: string = ROOT): string {
  return execSync(cmd, { cwd }).toString().trim();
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

  // 1. Check root package.json exists — this is the single source of truth
  // for the version. The dist copy is always derived FROM this, never the
  // other way around.
  if (!fs.existsSync(pkgPath)) fail('package.json not found.');
  const pkg = readPkg(pkgPath);
  const PUBLISH_DIR = path.join(ROOT, 'dist', ...pkg.name.split('/'));
  const PUBLISH_PKG_PATH = path.join(PUBLISH_DIR, 'package.json');

  // 2. Check git working directory is clean
  let gitAvailable = true;
  let gitStatus = '';
  try {
    gitStatus = runCapture('git status --porcelain');
  } catch {
    gitAvailable = false;
    console.warn('⚠️  Not a git repo or git unavailable — skipping clean-tree check and commit/tag rollback safety net.');
  }
  if (gitStatus) {
    fail('Uncommitted changes present. Commit or stash before publishing.');
  }

  // 3. Check correct branch (optional but common requirement)
  if (gitAvailable) {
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
      // ignore
    }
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

  // 5. Confirm BEFORE touching anything — nothing is mutated yet at this point.
  const confirm = await ask(
    `\nBump ${pkg.name} from ${pkg.version} with a "${versionArg}" release, build, and publish? (y/N) `
  );
  if (confirm !== 'y') {
    console.log('Aborted.');
    process.exit(0);
  }

  // --- Everything from here on mutates state (package.json, git, registry).
  // If ANY step from here fails, we roll back the version bump so
  // package.json is left exactly as it was before this run, regardless of
  // where in the pipeline the failure happened (build error, version
  // mismatch, npm publish rejection, network failure, etc.)

  const originalPkgRaw = fs.readFileSync(pkgPath, 'utf8');
  const preBumpCommit = gitAvailable ? runCapture('git rev-parse HEAD') : null;
  let bumpedPkg: PackageJson | null = null;
  let tagName: string | null = null;

  function rollback(reason: string): never {
    console.log(`\n↩️  Rolling back version bump (${reason})...`);

    // Always restore package.json content directly, regardless of git state —
    // this is the actual guarantee: publish failed, so the version bump
    // must not persist.
    try {
      fs.writeFileSync(pkgPath, originalPkgRaw);
      console.log('   package.json restored to previous version.');
    } catch (e) {
      console.error('   ⚠️  Failed to restore package.json automatically:', e);
      console.error(`   Manually restore it — previous content is:\n${originalPkgRaw}`);
    }

    if (gitAvailable && preBumpCommit) {
      try {
        run(`git reset --hard ${preBumpCommit}`);
      } catch {
        console.warn('   ⚠️  Could not git-reset automatically — check `git log` and `git status`.');
      }
      if (tagName) {
        try {
          run(`git tag -d ${tagName}`);
        } catch {
          // tag may not have been created yet — fine
        }
      }
    }

    fail(`Publish failed and was rolled back: ${reason}`);
  }

  try {
    // 6. Bump the ROOT package.json. Must happen before the build, so the
    // build copies the correct, already-bumped version into dist.
    console.log(`\n⬆️  Bumping root package.json (${versionArg})...`);
    run(`npm version ${versionArg} --no-git-tag-version`);
    bumpedPkg = readPkg(pkgPath);
    tagName = `v${bumpedPkg.version}`;
    console.log(`   ${pkg.version} → ${bumpedPkg.version}`);

    if (gitAvailable) {
      run('git add package.json');
      run(`git commit -m "chore(release): ${tagName}"`);
      run(`git tag ${tagName}`);
    }

    // 7. Install deps + build via bun — after the bump, so dist picks up
    // the new version.
    console.log('\n📥 Installing dependencies...');
    run('bun install --frozen-lockfile');

    console.log('\n📦 Building...');
    run('bun run build');

    // 8. Verify dist exists and isn't empty
    const distPath = path.join(ROOT, 'dist');
    if (!fs.existsSync(distPath) || fs.readdirSync(distPath).length === 0) {
      rollback('dist/ is missing or empty after build.');
    }
    if (!fs.existsSync(PUBLISH_DIR) || !fs.existsSync(PUBLISH_PKG_PATH)) {
      rollback(`generated package folder not found at ${path.relative(ROOT, PUBLISH_DIR)}.`);
    }

    // 9. Hard check: dist's package.json version MUST match the bump.
    const publishPkg = readPkg(PUBLISH_PKG_PATH);
    if (publishPkg.version !== bumpedPkg.version) {
      rollback(
        `version mismatch — root is ${bumpedPkg.version} but ` +
          `${path.relative(ROOT, PUBLISH_PKG_PATH)} is ${publishPkg.version}. ` +
          `Your build step isn't syncing the version from root into dist.`
      );
    }

    // 10. Show what will actually be published
    console.log('\n🔍 Files that will be published:');
    run('npm pack --dry-run', PUBLISH_DIR);

    // 11. Publish
    const access = pkg.name.startsWith('@') ? '--access public' : '';
    let otpFlag = '';
    if (!usingToken) {
      const otp = await ask('\n🔐 Enter your npm OTP (2FA code): ');
      if (!otp) {
        rollback('OTP is required to publish without a bypass token.');
      }
      otpFlag = `--otp=${otp}`;
    }
    run(`npm publish ${access} ${otpFlag}`.trim(), PUBLISH_DIR);

    // 12. Only push git commit + tag AFTER a successful publish — pushing
    // before this point would advertise a version that was never actually
    // published if something failed downstream.
    if (gitAvailable) {
      try {
        run('git push');
        run('git push --tags');
      } catch {
        console.warn('⚠️  Publish succeeded, but git push failed — push manually.');
      }
    }

    console.log(`\n✅ Published ${publishPkg.name}@${publishPkg.version}`);
  } catch (err: unknown) {
    // Catches any run()/execSync failure not already routed through
    // rollback() above (e.g. bun install/build/publish throwing directly).
    rollback(err instanceof Error ? err.message : String(err));
  }
}

main().catch((err: unknown) => {
  fail(err instanceof Error ? err.message : String(err));
});