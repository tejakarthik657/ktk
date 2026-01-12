# KTK CLI - Complete Project Index

## 📁 Project File Structure

### Root Files
- [`package.json`](package.json) - npm package configuration
- [`tsconfig.json`](tsconfig.json) - TypeScript compiler configuration
- [`.gitignore`](.gitignore) - Git ignore rules
- [`LICENSE`](LICENSE) - MIT License

### Documentation
- [`README.md`](README.md) - Main project documentation
- [`QUICKSTART.md`](QUICKSTART.md) - 5-minute quick start guide
- [`SETUP_GUIDE.md`](SETUP_GUIDE.md) - Comprehensive setup instructions
- [`DEVELOPMENT.md`](DEVELOPMENT.md) - Developer contribution guide
- [`CONTRIBUTING.md`](CONTRIBUTING.md) - Contribution guidelines
- [`PROJECT_SUMMARY.md`](PROJECT_SUMMARY.md) - Complete project overview
- [`PROJECT_INDEX.md`](PROJECT_INDEX.md) - This file

### CLI Entry Point
- [`bin/ktk.js`](bin/ktk.js) - Executable entry point

### Source Code

#### Core CLI (`src/`)
- [`src/index.ts`](src/index.ts) - Main CLI setup with Commander.js

#### Commands (`src/commands/`)
- [`src/commands/init.ts`](src/commands/init.ts) - `ktk init` command implementation

#### Engine (`src/engine/`)
- [`src/engine/project-engine.ts`](src/engine/project-engine.ts) - Main project generation orchestrator
- [`src/engine/template-engine.ts`](src/engine/template-engine.ts) - Template processing engine

#### Generators (`src/generators/`)

**Web Generator:**
- [`src/generators/web/next.generator.ts`](src/generators/web/next.generator.ts) - Next.js 14 frontend generator

**Backend Generator:**
- [`src/generators/backend/nest.generator.ts`](src/generators/backend/nest.generator.ts) - NestJS API generator

**AI Generator:**
- [`src/generators/ai/rag.generator.ts`](src/generators/ai/rag.generator.ts) - RAG engine generator

**Blockchain Generator:**
- [`src/generators/blockchain/evm.generator.ts`](src/generators/blockchain/evm.generator.ts) - EVM smart contract generator

**Infrastructure Generator:**
- [`src/generators/infra/docker.generator.ts`](src/generators/infra/docker.generator.ts) - Docker & infrastructure generator

#### Utilities (`src/utils/`)
- [`src/utils/logger.ts`](src/utils/logger.ts) - Colored console logging
- [`src/utils/fs.ts`](src/utils/fs.ts) - File system operations
- [`src/utils/exec.ts`](src/utils/exec.ts) - Command execution

#### Types (`src/types/`)
- [`src/types/ktk.types.ts`](src/types/ktk.types.ts) - TypeScript type definitions

## 🎯 What Each File Does

### CLI Core

**[`src/index.ts`](src/index.ts)**
- Sets up Commander.js CLI
- Registers all commands (init, dev, build, deploy, info)
- Handles command routing and error handling

**[`src/commands/init.ts`](src/commands/init.ts)**
- Implements `ktk init <name>` command
- Creates project context
- Calls project engine
- Prints next steps

### Generation Engine

**[`src/engine/project-engine.ts`](src/engine/project-engine.ts)**
- Orchestrates entire project generation
- Creates folder structure
- Calls all generators in sequence
- Writes configuration files
- Generates .env.example

**[`src/engine/template-engine.ts`](src/engine/template-engine.ts)**
- Processes Handlebars templates
- Copies template files
- Injects variables into templates

### Generators

**[`src/generators/web/next.generator.ts`](src/generators/web/next.generator.ts)**
Generates:
- Next.js 14 app with App Router
- RainbowKit wallet integration
- Tailwind CSS configuration
- Query interface component
- Providers setup

**[`src/generators/backend/nest.generator.ts`](src/generators/backend/nest.generator.ts)**
Generates:
- NestJS application structure
- Auth module (wallet authentication)
- AI module (RAG integration)
- Blockchain module (smart contract integration)
- Rate limiting module
- Swagger documentation setup

**[`src/generators/ai/rag.generator.ts`](src/generators/ai/rag.generator.ts)**
Generates:
- RAG pipeline implementation
- Document ingestion system
- Embedding generation
- Vector search logic
- Context building
- System prompts

**[`src/generators/blockchain/evm.generator.ts`](src/generators/blockchain/evm.generator.ts)**
Generates:
- AuditTrail.sol smart contract
- Hardhat configuration
- Deployment scripts
- Blockchain service integration
- ABI management

**[`src/generators/infra/docker.generator.ts`](src/generators/infra/docker.generator.ts)**
Generates:
- docker-compose.yml (Qdrant, PostgreSQL, Hardhat, Redis)
- Dockerfile for API
- Dockerfile for Web

## 📦 Generated Project Structure

When you run `ktk init my-project`, it creates:

```
my-project/
├── apps/
│   ├── web/                          # Next.js Frontend
│   │   ├── src/
│   │   │   ├── app/
│   │   │   │   ├── layout.tsx       # Root layout
│   │   │   │   ├── page.tsx         # Home page
│   │   │   │   ├── providers.tsx    # Web3 providers
│   │   │   │   └── globals.css      # Global styles
│   │   │   └── components/
│   │   │       └── QueryInterface.tsx # AI query UI
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   ├── next.config.js
│   │   └── tailwind.config.js
│   │
│   └── api/                          # NestJS Backend
│       ├── src/
│       │   ├── modules/
│       │   │   ├── ai/
│       │   │   │   ├── ai.controller.ts
│       │   │   │   ├── ai.service.ts
│       │   │   │   ├── ai.module.ts
│       │   │   │   └── dto/query.dto.ts
│       │   │   ├── auth/
│       │   │   │   ├── auth.guard.ts
│       │   │   │   ├── wallet.strategy.ts
│       │   │   │   └── auth.module.ts
│       │   │   ├── blockchain/
│       │   │   │   ├── blockchain.service.ts
│       │   │   │   └── blockchain.module.ts
│       │   │   └── rate-limit/
│       │   │       ├── rate-limit.guard.ts
│       │   │       └── rate-limit.module.ts
│       │   ├── app.module.ts
│       │   └── main.ts
│       ├── package.json
│       ├── tsconfig.json
│       └── nest-cli.json
│
├── ai/                               # AI RAG Engine
│   ├── ingestion/
│   │   ├── chunker.ts               # Text chunking
│   │   ├── ingest.ts                # Ingestion orchestrator
│   │   └── loaders/
│   │       ├── pdf.loader.ts
│   │       └── md.loader.ts
│   ├── embeddings/
│   │   ├── embedder.ts              # OpenAI embeddings
│   │   └── embedding.service.ts
│   ├── retrieval/
│   │   ├── vector.store.ts          # Qdrant client
│   │   └── retriever.ts             # Vector search
│   ├── rag-engine/
│   │   ├── rag.pipeline.ts          # Main RAG logic
│   │   └── context.builder.ts
│   ├── prompts/
│   │   ├── system.prompt.ts
│   │   └── qa.prompt.ts
│   └── package.json
│
├── blockchain/                       # Blockchain Layer
│   ├── contracts/
│   │   └── AuditTrail.sol           # Smart contract
│   ├── scripts/
│   │   └── deploy.ts                # Deployment script
│   ├── services/
│   │   └── audit.service.ts         # Blockchain integration
│   ├── abi/                         # Generated ABIs
│   ├── hardhat.config.ts
│   ├── package.json
│   └── tsconfig.json
│
├── infra/                            # Infrastructure
│   └── docker/
│       ├── Dockerfile.api
│       └── Dockerfile.web
│
├── packages/                         # Shared Code
│   └── shared/
│       ├── types/
│       ├── utils/
│       └── constants/
│
├── docker-compose.yml                # Local development stack
├── .env.example                      # Environment template
└── ktk.config.json                   # Project configuration
```

## 🔑 Key Files Explained

### Smart Contract
**`blockchain/contracts/AuditTrail.sol`**
- Stores immutable audit records
- Each record contains: user, docHash, promptHash, responseHash, timestamp
- Emits events for off-chain indexing
- Provides verification methods

### RAG Pipeline
**`ai/rag-engine/rag.pipeline.ts`**
- Main AI orchestration
- Retrieves context from vector DB
- Generates AI response
- Creates audit hash
- Returns answer + proof

### API Integration
**`apps/api/src/modules/ai/ai.service.ts`**
- Receives user queries
- Calls RAG pipeline
- Logs to blockchain
- Returns response with on-chain proof

### Frontend Interface
**`apps/web/src/components/QueryInterface.tsx`**
- User input form
- AI response display
- Blockchain verification link
- Loading states

## 📊 File Statistics

### Total Files Generated
- **CLI Source Files:** 15
- **Documentation Files:** 7
- **Generated Project Files:** 50+

### Lines of Code
- **CLI Implementation:** ~3,000 lines
- **Generated Code:** ~5,000 lines
- **Documentation:** ~2,500 lines

### Languages
- TypeScript: 95%
- Solidity: 3%
- Markdown: 2%

## 🎯 Critical Paths

### User Query Flow
1. `apps/web/src/components/QueryInterface.tsx` - User input
2. `apps/api/src/modules/ai/ai.controller.ts` - API endpoint
3. `apps/api/src/modules/ai/ai.service.ts` - Service layer
4. `ai/rag-engine/rag.pipeline.ts` - RAG execution
5. `ai/retrieval/retriever.ts` - Vector search
6. `apps/api/src/modules/blockchain/blockchain.service.ts` - Blockchain logging
7. `blockchain/services/audit.service.ts` - Smart contract call
8. `blockchain/contracts/AuditTrail.sol` - On-chain storage

### Project Generation Flow
1. `bin/ktk.js` - Entry point
2. `src/index.ts` - CLI setup
3. `src/commands/init.ts` - Init command
4. `src/engine/project-engine.ts` - Orchestration
5. `src/generators/*/` - Component generation
6. Generated project files

## 🔧 Maintenance

### Files to Update for New Features

**Adding a new LLM provider:**
- `ai/rag-engine/rag.pipeline.ts`
- `ai/embeddings/embedder.ts`

**Adding a new blockchain:**
- `src/generators/blockchain/evm.generator.ts`
- `blockchain/hardhat.config.ts`

**Adding a new frontend framework:**
- Create `src/generators/web/[framework].generator.ts`
- Update `src/engine/project-engine.ts`

**Adding a new backend framework:**
- Create `src/generators/backend/[framework].generator.ts`
- Update `src/engine/project-engine.ts`

## 📚 Further Reading

- **Architecture:** [`PROJECT_SUMMARY.md`](PROJECT_SUMMARY.md)
- **Setup:** [`SETUP_GUIDE.md`](SETUP_GUIDE.md)
- **Development:** [`DEVELOPMENT.md`](DEVELOPMENT.md)
- **Contributing:** [`CONTRIBUTING.md`](CONTRIBUTING.md)

---

**This index provides a complete map of the KTK CLI project.** 🗺️
