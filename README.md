# subbus-ui

A React-based design system component library for building consistent product interfaces.

## Features

- ⚛️ React 18 compatible
- 📘 TypeScript-first API
- 🎨 Reusable components built from scratch, with no external UI libraries
- 📐 CSS Grid layout system (`Grid`, `GridItem`) with responsive props
- 📏 Spacing driven by CSS custom properties (`--space-*` tokens)
- 🔤 Two bundled font families, Inter and JetBrains Mono, with typography tokens (`--font-*`)
- 📦 Per-component entry points for importing only what you use
- 📚 Storybook examples for component exploration

## Components

| Component  | Import path          | Styles                   |
| ---------- | -------------------- | ------------------------ |
| `Button`   | `subbus-ui/Button`   | `subbus-ui/Button.css`   |
| `Grid`, `GridItem` | `subbus-ui/Grid` | `subbus-ui/Grid.css` |
| `Modal`    | `subbus-ui/Modal`    | `subbus-ui/Modal.css`    |
| `TextLink` | `subbus-ui/TextLink` | `subbus-ui/TextLink.css` |

Everything is also exported from the package root (`subbus-ui`).

## Installation

```bash
npm install subbus-ui
# or
pnpm add subbus-ui
# or
yarn add subbus-ui
# or
bun add subbus-ui
```

`react` and `react-dom` 18 or later are peer dependencies.

## Usage

Import the fonts once (for example in your app entry), then the CSS for every component you use. Each component ships its own stylesheet:

```tsx
import { Button, Grid, GridItem, TextLink } from 'subbus-ui';
import 'subbus-ui/fonts.css';
import 'subbus-ui/Button.css';
import 'subbus-ui/Grid.css';
import 'subbus-ui/TextLink.css';

export function Example() {
  return (
    <Grid columns={{ base: 4, md: 8, lg: 12 }} gap={4}>
      <GridItem span={{ base: 4, md: 6 }}>
        <Button label="Get started" variant="primary" />
      </GridItem>
      <GridItem span={{ base: 4, md: 2 }}>
        <TextLink label="Learn more" href="https://example.com" target="_blank" />
      </GridItem>
    </Grid>
  );
}
```

A `Modal` is controlled: keep `open` in state and update it from `onClose`. `width` and `height` take px numbers or CSS lengths, per breakpoint if needed, and are capped at the viewport:

```tsx
import { useState } from 'react';
import { Button, Modal } from 'subbus-ui';
import 'subbus-ui/Button.css';
import 'subbus-ui/Modal.css';

export function ConfirmDelete() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button label="Delete" variant="danger" onClick={() => setOpen(true)} />
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Delete project?"
        width={{ base: '100vw', md: 480 }}
        height="auto"
        footer={<Button label="Delete" variant="danger" onClick={() => setOpen(false)} />}
      >
        This can't be undone.
      </Modal>
    </>
  );
}
```

Or import a single component through its own entry point:

```tsx
import { Button } from 'subbus-ui/Button';
import 'subbus-ui/Button.css';
```

> `subbus-ui/index.css` contains only the design tokens, not component styles or fonts. You don't need it when you import component stylesheets, which already include the tokens.
>
> Without `subbus-ui/fonts.css`, text falls back to the system sans and mono fonts.

### Spacing tokens

All spacing uses CSS custom properties on a 4px scale, defined on `:root`:

| Token        | Value |
| ------------ | ----- |
| `--space-0`  | 0     |
| `--space-1`  | 4px   |
| `--space-2`  | 8px   |
| `--space-3`  | 12px  |
| `--space-4`  | 16px  |
| `--space-5`  | 20px  |
| `--space-6`  | 24px  |
| `--space-8`  | 32px  |
| `--space-10` | 40px  |
| `--space-12` | 48px  |
| `--space-16` | 64px  |

Spacing props such as `Grid`'s `gap` take the token number (`gap={4}` → `var(--space-4)`). Override a token on `:root` or any ancestor to retheme spacing.

### Typography tokens

Two families, bundled as variable woff2 files (latin and latin-ext subsets) in `subbus-ui/fonts.css`:

| Token                | Value                                       |
| -------------------- | ------------------------------------------- |
| `--font-family-sans` | Inter, then the system sans-serif stack     |
| `--font-family-mono` | JetBrains Mono, then the system mono stack  |

| Size token        | Value | Weight token             | Value |
| ----------------- | ----- | ------------------------ | ----- |
| `--font-size-xs`  | 12px  | `--font-weight-regular`  | 400   |
| `--font-size-sm`  | 14px  | `--font-weight-medium`   | 500   |
| `--font-size-md`  | 16px  | `--font-weight-semibold` | 600   |
| `--font-size-lg`  | 18px  | `--font-weight-bold`     | 700   |
| `--font-size-xl`  | 20px  |                          |       |
| `--font-size-2xl` | 24px  |                          |       |
| `--font-size-3xl` | 30px  |                          |       |
| `--font-size-4xl` | 36px  |                          |       |

| Line-height token       | Value | Letter-spacing token      | Value   |
| ----------------------- | ----- | ------------------------- | ------- |
| `--line-height-tight`   | 1.25  | `--letter-spacing-tight`  | -0.01em |
| `--line-height-snug`    | 1.375 | `--letter-spacing-normal` | 0       |
| `--line-height-normal`  | 1.5   | `--letter-spacing-wide`   | 0.02em  |
| `--line-height-relaxed` | 1.625 |                           |         |

Inter and JetBrains Mono are licensed under the [SIL Open Font License 1.1](https://openfontlicense.org); the license files ship in `subbus-ui/fonts/`.

## Development

This project uses [Bun](https://bun.sh).

```bash
bun install
bun run dev        # Storybook at http://localhost:9001
```

## Scripts

- `bun run dev` / `bun run storybook` - Start the Storybook dev server on port 9001
- `bun run build-storybook` - Build static Storybook into `storybook-static/`
- `bun run build` - Build the library into `dist/subbus-ui/`
- `bun run lint` - Lint source files
- `bun run type-check` - Run TypeScript type-checking
- `bun run publish [patch|minor|major]` - Release to npm (see below)

## Publishing

Release with the publish script. Don't run `npm publish` from the repo root: the package is published from the generated `dist/subbus-ui/` folder.

```bash
bun run publish patch   # or minor / major / prepatch / preminor / premajor / prerelease
```

The script:

1. Requires a clean git working tree (and asks before releasing from a branch other than `main`).
2. Checks npm auth, using `NPM_TOKEN` if set or `npm whoami` otherwise. Without a token it prompts for your 2FA code.
3. Bumps the version in `package.json`, commits `chore(release): vX.Y.Z` and tags it.
4. Installs dependencies, builds, and checks that the built package has the new version.
5. Publishes `dist/subbus-ui/` to npm, then pushes the commit and tag.

If any step fails, the version bump, commit and tag are rolled back.

## License

MIT
