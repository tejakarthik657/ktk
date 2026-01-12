# Contributing to KTK CLI

Thank you for your interest in contributing to KTK! This project aims to be the best AI + Blockchain development accelerator.

## Development Setup

1. **Clone the repository**
```bash
git clone https://github.com/your-org/ktk-cli
cd ktk-cli
```

2. **Install dependencies**
```bash
npm install
```

3. **Build the project**
```bash
npm run build
```

4. **Link for local testing**
```bash
npm link
```

5. **Test the CLI**
```bash
ktk init test-project
```

## Project Structure

```
ktk-cli/
├── src/
│   ├── commands/          # CLI commands
│   ├── engine/            # Core generation logic
│   ├── generators/        # Component generators
│   │   ├── web/          # Next.js generator
│   │   ├── backend/      # NestJS generator
│   │   ├── ai/           # RAG engine generator
│   │   ├── blockchain/   # Smart contract generator
│   │   └── infra/        # Infrastructure generator
│   ├── utils/            # Utility functions
│   └── types/            # TypeScript types
├── templates/            # File templates (if using template files)
└── bin/                  # CLI entry point
```

## Adding a New Generator

1. Create a new file in `src/generators/`
2. Export an async function that takes `KtkProject` context
3. Use `fsUtils` to write files
4. Import and call from `project-engine.ts`

Example:
```typescript
// src/generators/custom/my.generator.ts
import { KtkProject } from '../../types/ktk.types';
import { fsUtils } from '../../utils/fs';
import path from 'path';

export async function generateMyFeature(ctx: KtkProject): Promise<void> {
  const content = `// Generated code for ${ctx.name}`;
  await fsUtils.writeFile(
    path.join(ctx.root, 'my-feature.ts'),
    content
  );
}
```

## Code Style

- Use TypeScript strict mode
- Follow existing naming conventions
- Add JSDoc comments for public APIs
- Keep functions focused and small
- Use async/await over promises

## Testing

Before submitting a PR:

1. Test the full generation flow:
```bash
ktk init test-project
cd test-project
docker-compose up -d
# Verify all services start
```

2. Test generated code compiles:
```bash
cd apps/api && npm install && npm run build
cd apps/web && npm install && npm run build
```

3. Test blockchain deployment:
```bash
cd blockchain && npm install && npm run compile
```

## Pull Request Process

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### PR Guidelines

- Describe what your PR does
- Include before/after examples if applicable
- Update README.md if adding features
- Ensure all generated code works
- Keep PRs focused on a single feature/fix

## Feature Requests

We welcome feature requests! Please:

1. Check existing issues first
2. Describe the use case
3. Explain why it's valuable for Web3 + AI startups
4. Provide examples if possible

## Bug Reports

When reporting bugs:

1. Describe the issue clearly
2. Include steps to reproduce
3. Share your environment (OS, Node version)
4. Include error messages/logs
5. Mention ktk version (`ktk --version`)

## Areas for Contribution

### High Priority
- [ ] Additional LLM providers (Anthropic, Cohere)
- [ ] More blockchain networks (Polygon, Arbitrum)
- [ ] Advanced RAG techniques (HyDE, Multi-query)
- [ ] Testing framework integration
- [ ] CI/CD templates

### Medium Priority
- [ ] GraphQL API option
- [ ] Mobile app templates
- [ ] Analytics dashboard
- [ ] Monitoring setup
- [ ] Performance optimizations

### Nice to Have
- [ ] Alternative frontend frameworks (Vue, Svelte)
- [ ] Alternative backends (FastAPI, Go)
- [ ] Decentralized storage (IPFS)
- [ ] DAO governance templates

## Code of Conduct

- Be respectful and inclusive
- Focus on constructive feedback
- Help others learn and grow
- Celebrate diverse perspectives

## Questions?

- Open a GitHub Discussion
- Join our Discord
- Tag @maintainers in issues

Thank you for making KTK better! 🚀
