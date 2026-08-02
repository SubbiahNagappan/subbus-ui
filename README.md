# subbus-ui

A React-based design system component library for building consistent product interfaces.

## Features

- ⚛️ React 18 compatible
- 📘 TypeScript-first API
- 🎨 Reusable design system components
- 📦 Scalable package structure for adoption
- 🌳 Tree-shake friendly ESM build
- 📚 Storybook examples for component exploration

## Installation

```bash
npm install subbus-ui
# or
pnpm add subbus-ui
# or
yarn add subbus-ui
```

## Usage

```tsx
import { Button, TextLink } from 'subbus-ui';
import 'subbus-ui/index.css';

export function Example() {
  return (
    <>
      <Button label="Get started" variant="primary" />
      <TextLink label="Learn more" href="https://example.com" target="_blank" />
    </>
  );
}
```

## Development

Install dependencies:

```bash
npm install
```

Start Storybook:

```bash
npm run storybook
```

Build the library:

```bash
npm run build
```

## Scripts

- `npm run storybook` - Start the Storybook dev server
- `npm run build-storybook` - Build Storybook for deployment
- `npm run build` - Compile and bundle the component library
- `npm run lint` - Lint source files
- `npm run type-check` - Run TypeScript type-checking

## Publishing

1. Update the version in `package.json`
2. Run `npm run build`
3. Publish with:

```bash
npm publish --access public
```

## License

MIT
