# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

`subbus-ui` is a React 18 component library (TypeScript + SCSS Modules) published to npm, with Storybook as the dev environment. Bun is the package manager/runner (`bun.lock`). The README is user-facing: update its component table, usage example and token table when you add a component or token.

## Commands

```bash
bun install
bun run dev              # Storybook on port 9001 (same as `bun run storybook`)
bun run build            # Library build -> dist/subbus-ui/
bun run lint             # eslint src/**/*.{ts,tsx}
bun run type-check       # tsc --noEmit
bun run build-storybook  # Static Storybook -> storybook-static/
bun run publish [patch|minor|major|pre*]  # Interactive release (see below)
```

There is no test runner configured.

## Build pipeline

`bun run build` runs, in order:
1. `scripts/generate-index.mjs` — **regenerates `src/index.ts`** from the directories in `src/components/`. Don't hand-edit `src/index.ts`; it is overwritten. It writes `export * from './components/<Name>'` for each component dir, so everything a component's `index.ts` exports reaches the root. That includes companions such as `GridItem` and shared types. Each dir must still export `<Name>` and `<Name>Props`.
2. `tsc --emitDeclarationOnly` — declarations into `dist/`.
3. `rollup -c` — each entry is built as a **separate, self-contained bundle** (ESM + CJS + extracted CSS) under `dist/<Name>/`. The root `index` bundle does not inline components; rollup's `paths` rewrites component imports to `../<Name>/esm/index.js` / `../<Name>/cjs/index.cjs`. Root types are bundled with `rollup-plugin-dts`.
4. `scripts/write-dist-package.mjs` — assembles the publishable package in `dist/subbus-ui/` with its own generated `package.json` (exports map built from the component list, version copied from root), then deletes everything else in `dist/`.

The publish happens from `dist/subbus-ui/`, not the repo root.

## Adding a component

Create `src/components/<Name>/` with `<Name>.tsx`, `<Name>.module.scss`, `<Name>.stories.tsx`, and `index.ts`. Then update the places that are **not** auto-generated:
- `entries` in `rollup.config.js`
- the `exports` map in the root `package.json` (`./<Name>` and `./<Name>.css`) — keep it in sync with what `write-dist-package.mjs` generates

## Styling conventions

- Use `*.module.scss` with camelCase class names (e.g. `styles.buttonPrimary`); typed via `src/global.d.ts`.
- Rollup builds CSS Modules with `generateScopedName: '[local]'` — class names are **not hashed** in the published CSS, so they must be unique across the library. Storybook (webpack, `.storybook/main.ts`) hashes them, so collisions won't show up there.
- `src/components/Button/Button.css` is a legacy BEM stylesheet that nothing imports.
- Components use `React.forwardRef` and set `displayName`.
- Use CSS Grid (not Flexbox) for the layout system.
- Avoid external UI libraries; build from scratch.
- Ensure all spacing uses CSS custom properties (variables).
- Spacing tokens (`--space-0` … `--space-16`, 4px scale) and color tokens live in `src/styles/tokens.css`. Components and stories must not contain raw colors or spacing: use the semantic color tokens (`--color-primary`, `--color-accent`, `--color-danger`, their `-hover`/`on-` pairs, `--color-text`, `--color-link`, `--color-border`, `--color-surface`, ...), never palette tokens or hex values. When a new color role is needed, add a semantic token in `tokens.css` first. Every component's `.module.scss` must start with `@use '../../styles/tokens';` so its standalone CSS (`subbus-ui/<Name>.css`) carries the tokens. Don't import the tokens file from `.ts`/`.tsx`: tsc would keep that import in the per-component `.d.ts` files with a path that doesn't exist in the package. The root `index.css` gets the tokens through the `import './styles/tokens.css'` that `generate-index.mjs` writes. A small rollup plugin removes that import from the bundled `index.d.ts`.
- Typography: two families only, Inter (`--font-family-sans`) and JetBrains Mono (`--font-family-mono`). Every font value (family, size, weight, line-height, letter-spacing) must use the `--font-*` / `--line-height-*` / `--letter-spacing-*` tokens in `tokens.css`, in components and stories alike. `@font-face` rules live only in `src/styles/fonts.css`, which ships separately as `subbus-ui/fonts.css` (copied with `src/styles/fonts/` by `write-dist-package.mjs`). Never put `@font-face` or font `url()`s in `tokens.css` or component SCSS: component CSS sits at different depths in `dist/`, so relative URLs would break. The woff2 files and OFL licenses in `src/styles/fonts/` come from `@fontsource-variable/inter` 5.3.2 and `@fontsource-variable/jetbrains-mono` 5.3.1, committed directly with no dependency.

## Releasing

`scripts/publish.ts` (run with bun) requires a clean git tree, checks npm auth (`NPM_TOKEN` env var or `npm whoami`, prompts for OTP otherwise), bumps the root version, commits + tags `chore(release): vX.Y.Z`, builds, verifies the dist version matches, publishes, then pushes. On any failure it restores `package.json` and runs `git reset --hard` to the pre-bump commit.

## Deployment (Storybook only)

The `Jenkinsfile` deploys Storybook, not the library: install → lint + type-check → `build-storybook` → Docker image (nginx serving `storybook-static/`) → push to ECR (`subbus-ui-storybook`, us-east-1) → `kubectl` rollout of `deployment/storybook` on EKS cluster `subbus-ui-cluster`. Manifests live in `k8s/`; AWS bootstrap (eksctl cluster, ECR, Jenkins IAM/EC2) in `aws/`. Lint and type-check failures break this pipeline.
