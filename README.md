# test-ui

A React UI library built with TypeScript and Storybook for learning.

## Features

- ⚛️ Built with React 18
- 📘 TypeScript support
- 📚 Storybook integration
- 🎨 Component library foundation
- 📦 Ready to publish

## Getting Started

### Installation

```bash
npm install
# or
yarn install
```

### Development

Run the development server with TypeScript watch mode:

```bash
npm run dev
```

### Storybook

View components in isolation with Storybook:

```bash
npm run storybook
```

Then open [http://localhost:6006](http://localhost:6006) in your browser.

### Build

Build the library for production:

```bash
npm run build
```

Build Storybook for deployment:

```bash
npm run build-storybook
```

## Available Scripts

- `npm run storybook` - Start Storybook dev server
- `npm run build-storybook` - Build static Storybook
- `npm run build` - Build library
- `npm run dev` - Watch TypeScript compilation
- `npm run lint` - Run ESLint
- `npm run type-check` - Type check without emitting

## Project Structure

```
src/
├── components/
│   ├── Button/
│   │   ├── Button.tsx       # Component implementation
│   │   ├── Button.css       # Component styles
│   │   ├── Button.stories.tsx # Storybook stories
│   │   └── index.ts         # Component exports
│   └── ...
└── index.ts                 # Library entry point

.storybook/
├── main.ts                  # Storybook configuration
└── preview.ts               # Storybook preview settings

dist/                        # Build output
```

## Creating New Components

1. Create a new directory under `src/components/`
2. Add the component file (e.g., `MyComponent.tsx`)
3. Add styles (e.g., `MyComponent.css`)
4. Create stories file (e.g., `MyComponent.stories.tsx`)
5. Create `index.ts` for exports
6. Export from `src/index.ts`

## Publishing

To publish to npm:

1. Update version in `package.json`
2. Run `npm run build`
3. Run `npm publish`

## License

MIT
