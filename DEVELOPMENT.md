# KTK CLI Development Guide

Guide for developers who want to contribute to or modify the KTK CLI tool itself.

## Project Structure

```
ktk-cli/
├── src/
│   ├── commands/          # CLI command implementations
│   │   └── init.ts       # ktk init command
│   │
│   ├── engine/           # Core generation logic
│   │   ├── project-engine.ts    # Main orchestrator
│   │   └── template-engine.ts   # Template processing
│   │
│   ├── generators/       # Component generators
│   │   ├── web/         # Next.js generator
│   │   ├── backend/     # NestJS generator
│   │   ├── ai/          # RAG engine generator
│   │   ├── blockchain/  # Smart contract generator
│   │   └── infra/       # Docker/infrastructure generator
│   │
│   ├── utils/           # Utility functions
│   │   ├── logger.ts   # Colored console output
│   │   ├── fs.ts       # File system operations
│   │   └── exec.ts     # Command execution
│   │
│   ├── types/           # TypeScript type definitions
│   │   └── ktk.types.ts
│   │
│   └── index.ts         # CLI entry point
│
├── bin/
│   └── ktk.js          # Executable entry point
│
├── dist/               # Compiled JavaScript (generated)
├── node_modules/       # Dependencies
├── package.json        # Package configuration
├── tsconfig.json       # TypeScript configuration
└── README.md          # Main documentation
```

## Development Setup

### 1. Clone and Install

```bash
git clone https://github.com/your-org/ktk-cli
cd ktk-cli
npm install
```

### 2. Build the Project

```bash
npm run build
```

This compiles TypeScript to JavaScript in the `dist/` directory.

### 3. Link for Local Testing

```bash
npm link
```

Now you can use `ktk` command globally, pointing to your local development version.

### 4. Make Changes

Edit files in `src/`, then rebuild:

```bash
npm run build
```

Or use watch mode:

```bash
npm run dev
```

### 5. Test Your Changes

```bash
# Create a test project
ktk init test-project

# Verify it works
cd test-project
docker-compose up -d
# ... test the generated project
```

## How the CLI Works

### Command Flow

```
User runs: ktk init my-app
    ↓
bin/ktk.js (entry point)
    ↓
src/index.ts (CLI setup with Commander)
    ↓
src/commands/init.ts (init command handler)
    ↓
src/engine/project-engine.ts (orchestrates generation)
    ↓
src/generators/*.ts (individual generators)
    ↓
Generated project files
```

### Key Concepts

#### 1. Project Context

Every generator receives a `KtkProject` context:

```typescript
interface KtkProject {
  name: string;        // Project name
  root: string;        // Absolute path to project root
  stack: 'next-nest';  // Tech stack
  ai: 'rag';          // AI type
  chain: 'evm';       // Blockchain type
  db: 'postgres';     // Database
  vector: 'qdrant';   // Vector DB
  network: string;    // Blockchain network
}
```

#### 2. Generators

Each generator is a function that:
- Takes `KtkProject` context
- Creates files and directories
- Returns a Promise

Example:
```typescript
export async function generateWeb(ctx: KtkProject): Promise<void> {
  const webRoot = path.join(ctx.root, 'apps/web');
  
  // Create package.json
  await fsUtils.writeJSON(
    path.join(webRoot, 'package.json'),
    { name: `${ctx.name}-web`, ... }
  );
  
  // Create source files
  await fsUtils.writeFile(
    path.join(webRoot, 'src/app/page.tsx'),
    pageContent
  );
}
```

#### 3. File System Utilities

Use `fsUtils` for all file operations:

```typescript
import { fsUtils } from '../utils/fs';

// Create directory
await fsUtils.ensureDir('/path/to/dir');

// Write file
await fsUtils.writeFile('/path/to/file.ts', content);

// Write JSON
await fsUtils.writeJSON('/path/to/file.json', data);

// Copy file
await fsUtils.copy(src, dest);
```

## Adding a New Generator

### Step 1: Create Generator File

```typescript
// src/generators/custom/my-feature.generator.ts
import path from 'path';
import { KtkProject } from '../../types/ktk.types';
import { fsUtils } from '../../utils/fs';

export async function generateMyFeature(ctx: KtkProject): Promise<void> {
  const featureRoot = path.join(ctx.root, 'my-feature');
  
  await fsUtils.ensureDir(featureRoot);
  
  const content = `// Generated for ${ctx.name}
export function myFeature() {
  console.log('Hello from my feature!');
}
`;
  
  await fsUtils.writeFile(
    path.join(featureRoot, 'index.ts'),
    content
  );
}
```

### Step 2: Import in Project Engine

```typescript
// src/engine/project-engine.ts
import { generateMyFeature } from '../generators/custom/my-feature.generator';

export class ProjectEngine {
  async create(): Promise<void> {
    // ... existing generators
    
    logger.step('Generating My Feature...');
    await generateMyFeature(this.ctx);
  }
}
```

### Step 3: Test

```bash
npm run build
ktk init test-with-my-feature
cd test-with-my-feature
ls my-feature/  # Should see index.ts
```

## Adding a New Command

### Step 1: Create Command File

```typescript
// src/commands/my-command.ts
import { logger } from '../utils/logger';

export async function myCommand(options: any): Promise<void> {
  logger.info('Running my command...');
  // Implementation
}
```

### Step 2: Register in CLI

```typescript
// src/index.ts
import { myCommand } from './commands/my-command';

program
  .command('my-command')
  .description('Description of my command')
  .option('--flag <value>', 'Some option')
  .action(async (options) => {
    try {
      await myCommand(options);
    } catch (error) {
      logger.error('Command failed');
      console.error(error);
      process.exit(1);
    }
  });
```

### Step 3: Test

```bash
npm run build
ktk my-command --flag test
```

## Code Style Guidelines

### TypeScript

- Use `async/await` over promises
- Use `const` over `let`
- Prefer interfaces over types
- Add JSDoc comments for public APIs

```typescript
/**
 * Generates the web application
 * @param ctx - Project context
 */
export async function generateWeb(ctx: KtkProject): Promise<void> {
  // Implementation
}
```

### File Organization

- One generator per file
- Group related utilities
- Keep files under 500 lines
- Use descriptive names

### Error Handling

```typescript
try {
  await riskyOperation();
} catch (error) {
  logger.error('Operation failed');
  throw error; // Re-throw for caller to handle
}
```

## Testing

### Manual Testing

```bash
# Build
npm run build

# Test generation
ktk init test-project
cd test-project

# Test infrastructure
docker-compose up -d
docker-compose ps  # All should be healthy

# Test dependencies
cd apps/api && npm install && npm run build
cd ../web && npm install && npm run build
cd ../../ai && npm install
cd ../blockchain && npm install && npm run compile
```

### Automated Testing (Future)

```bash
npm test
```

## Debugging

### Enable Verbose Logging

```typescript
// src/utils/logger.ts
export const logger = {
  debug: (message: string) => {
    if (process.env.DEBUG) {
      console.log(chalk.gray('🐛'), message);
    }
  },
  // ... other methods
};
```

Use:
```bash
DEBUG=1 ktk init test-project
```

### Inspect Generated Files

```bash
ktk init test-project
cd test-project
tree -L 3  # View structure
cat apps/web/package.json  # Inspect specific files
```

## Publishing

### 1. Update Version

```bash
npm version patch  # or minor, or major
```

### 2. Build

```bash
npm run build
```

### 3. Test Locally

```bash
npm link
ktk init final-test
# Verify everything works
```

### 4. Publish to npm

```bash
npm publish
```

### 5. Create GitHub Release

```bash
git tag v1.0.0
git push origin v1.0.0
```

## Common Issues

### "Cannot find module"

**Cause:** Missing dependency or incorrect import path

**Fix:**
```bash
npm install
npm run build
```

### "Permission denied" when running ktk

**Cause:** bin/ktk.js not executable

**Fix:**
```bash
chmod +x bin/ktk.js
```

### Generated project has errors

**Cause:** Generator code has bugs

**Fix:**
1. Check generator implementation
2. Verify file paths are correct
3. Test generated code manually

## Performance Optimization

### Current Performance

- Project generation: ~5-10 seconds
- Mostly I/O bound (file writing)

### Optimization Ideas

1. **Parallel Generation**
```typescript
await Promise.all([
  generateWeb(ctx),
  generateBackend(ctx),
  generateAi(ctx),
  generateBlockchain(ctx)
]);
```

2. **Template Caching**
```typescript
const templateCache = new Map();
```

3. **Streaming File Writes**
```typescript
const stream = fs.createWriteStream(path);
stream.write(content);
```

## Roadmap

### Short Term
- [ ] Add unit tests
- [ ] Add integration tests
- [ ] Improve error messages
- [ ] Add progress bars

### Medium Term
- [ ] Template system for customization
- [ ] Plugin architecture
- [ ] Interactive mode improvements
- [ ] Performance optimizations

### Long Term
- [ ] Web-based generator
- [ ] Cloud deployment integration
- [ ] Marketplace for templates
- [ ] Enterprise features

## Resources

- **TypeScript Docs:** [typescriptlang.org](https://www.typescriptlang.org)
- **Commander.js:** [github.com/tj/commander.js](https://github.com/tj/commander.js)
- **Node.js File System:** [nodejs.org/api/fs.html](https://nodejs.org/api/fs.html)

## Getting Help

- **GitHub Issues:** Report bugs or request features
- **Discussions:** Ask questions
- **Discord:** Real-time chat with maintainers

---

**Happy coding! Build amazing tools.** 🛠️
