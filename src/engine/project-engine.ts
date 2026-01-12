import path from 'path';
import { KtkProject } from '../types/ktk.types';
import { fsUtils } from '../utils/fs';
import { logger } from '../utils/logger';
import { generateWeb } from '../generators/web/next.generator';
import { generateBackend } from '../generators/backend/nest.generator';
import { generateRag } from '../generators/ai/rag.generator';
import { generateEvm } from '../generators/blockchain/evm.generator';
import { generateInfra } from '../generators/infra/docker.generator';

export class ProjectEngine {
  private ctx: KtkProject;

  constructor(ctx: KtkProject) {
    this.ctx = ctx;
  }

  async create(): Promise<void> {
    logger.title(`🚀 Creating ${this.ctx.name}`);

    // Create root directory
    await fsUtils.ensureDir(this.ctx.root);

    // Create folder structure
    await this.createFolderStructure();

    // Generate components
    logger.step('Generating Web App (Next.js)...');
    await generateWeb(this.ctx);

    logger.step('Generating Backend API (NestJS)...');
    await generateBackend(this.ctx);

    // Conditional AI generation
    if (this.ctx.features === 'ai' || this.ctx.features === 'both') {
      logger.step('Generating AI RAG Engine...');
      await generateRag(this.ctx);
    }

    // Conditional Blockchain generation
    if (this.ctx.features === 'blockchain' || this.ctx.features === 'both') {
      logger.step('Generating Blockchain Layer (EVM)...');
      await generateEvm(this.ctx);
    }

    logger.step('Generating Infrastructure...');
    await generateInfra(this.ctx);

    // Write configuration
    await this.writeConfig();

    // Write environment files
    await this.writeEnvFiles();

    logger.success('Project created successfully!');
  }

  private async createFolderStructure(): Promise<void> {
    const folders = [
      'apps/web',
      'apps/api',
      'packages/shared/types',
      'packages/shared/utils',
      'packages/shared/constants',
      'infra/docker',
      'infra/postgres',
      'scripts'
    ];

    // Add AI folders if needed
    if (this.ctx.features === 'ai' || this.ctx.features === 'both') {
      folders.push(
        'ai/ingestion',
        'ai/embeddings',
        'ai/retrieval',
        'ai/rag-engine',
        'ai/prompts',
        'infra/qdrant'
      );
    }

    // Add Blockchain folders if needed
    if (this.ctx.features === 'blockchain' || this.ctx.features === 'both') {
      folders.push(
        'blockchain/contracts',
        'blockchain/scripts',
        'blockchain/services',
        'blockchain/abi',
        'blockchain/listeners'
      );
    }

    for (const folder of folders) {
      await fsUtils.ensureDir(path.join(this.ctx.root, folder));
    }
  }

  private async writeConfig(): Promise<void> {
    const config: any = {
      version: '2.0.1',
      name: this.ctx.name,
      features: this.ctx.features,
      stack: this.ctx.stack,
      database: this.ctx.db
    };

    if (this.ctx.ai) {
      config.ai = this.ctx.ai;
      config.vector = this.ctx.vector;
    }

    if (this.ctx.chain) {
      config.blockchain = this.ctx.chain;
      config.network = this.ctx.network;
    }

    await fsUtils.writeJSON(
      path.join(this.ctx.root, 'ktk.config.json'),
      config
    );
  }

  private async writeEnvFiles(): Promise<void> {
    let envExample = `# PostgreSQL Database
DATABASE_URL=postgresql://ktk_admin:password123@localhost:5432/ktk_db

# JWT Secret
JWT_SECRET=your_jwt_secret_here

# Application
PORT=4000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
`;

    // Add AI-specific env vars
    if (this.ctx.features === 'ai' || this.ctx.features === 'both') {
      envExample = `# OpenAI Configuration
OPENAI_API_KEY=your_openai_api_key_here

# Vector Database (Qdrant)
QDRANT_URL=http://localhost:6333

` + envExample;
    }

    // Add Blockchain-specific env vars
    if (this.ctx.features === 'blockchain' || this.ctx.features === 'both') {
      envExample += `
# Blockchain Configuration
RPC_URL=https://sepolia.infura.io/v3/YOUR_INFURA_KEY
PRIVATE_KEY=your_private_key_here
AUDIT_CONTRACT=
`;
    }

    await fsUtils.writeFile(
      path.join(this.ctx.root, '.env.example'),
      envExample
    );
  }
}

export function createProjectEngine(ctx: KtkProject): ProjectEngine {
  return new ProjectEngine(ctx);
}
