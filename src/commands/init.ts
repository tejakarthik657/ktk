import path from 'path';
import inquirer from 'inquirer';
import { CommandOptions, KtkProject, ProjectFeatures } from '../types/ktk.types';
import { createProjectEngine } from '../engine/project-engine';
import { logger } from '../utils/logger';

export async function initCommand(
  name: string,
  options: CommandOptions
): Promise<void> {
  logger.title('🚀 KTK - AI RAG + Blockchain Project Generator');

  // Validate project name
  if (!name || name.trim() === '') {
    logger.error('Project name is required');
    process.exit(1);
  }

  // Interactive feature selection
  let features: ProjectFeatures = options.features || 'both';
  
  if (!options.features) {
    const answers = await inquirer.prompt([
      {
        type: 'list',
        name: 'features',
        message: 'What features do you want in your project?',
        choices: [
          { name: '🤖 AI RAG Only - Knowledge base with vector search', value: 'ai' },
          { name: '⛓️  Blockchain Only - Smart contracts and Web3 integration', value: 'blockchain' },
          { name: '🚀 Both AI + Blockchain - Full trustable AI system', value: 'both' }
        ],
        default: 'both'
      }
    ]);
    features = answers.features;
  }

  // Create project context
  const ctx: KtkProject = {
    name,
    root: path.resolve(name),
    features,
    stack: 'next-nest',
    db: 'postgres'
  };

  // Add AI-specific config
  if (features === 'ai' || features === 'both') {
    ctx.ai = 'rag';
    ctx.vector = 'qdrant';
  }

  // Add blockchain-specific config
  if (features === 'blockchain' || features === 'both') {
    ctx.chain = 'evm';
    ctx.network = (options.network as any) || 'sepolia';
  }

  // Log configuration
  logger.info(`Creating project: ${ctx.name}`);
  logger.info(`Location: ${ctx.root}`);
  logger.info(`Stack: Next.js + NestJS`);
  
  if (ctx.ai) {
    logger.info(`AI: RAG with Qdrant`);
  }
  if (ctx.chain) {
    logger.info(`Blockchain: EVM (${ctx.network})`);
  }

  // Create project
  const engine = createProjectEngine(ctx);
  await engine.create();

  // Print next steps
  printNextSteps(name, features);
}

function printNextSteps(name: string, features: ProjectFeatures): void {
  logger.title('✅ Project Created Successfully!');
  logger.info('');
  logger.info('Next steps:');
  logger.step(`cd ${name}`);
  logger.step('cp .env.example .env');
  logger.step('# Edit .env with your API keys');
  logger.step('docker-compose up -d');
  logger.step('# Install dependencies');
  logger.step('cd apps/web && npm install');
  logger.step('cd apps/api && npm install');
  
  if (features === 'ai' || features === 'both') {
    logger.step('cd ai && npm install');
  }
  
  if (features === 'blockchain' || features === 'both') {
    logger.step('cd blockchain && npm install');
    logger.step('# Deploy smart contracts');
    logger.step('cd blockchain && npm run deploy:sepolia');
  }
  
  logger.step('# Start development');
  logger.step('cd apps/api && npm run start:dev');
  logger.step('cd apps/web && npm run dev');
  logger.info('');
  
  if (features === 'both') {
    logger.success('Your AI + Blockchain startup is ready! 🎉');
  } else if (features === 'ai') {
    logger.success('Your AI Knowledge Base is ready! 🤖');
  } else {
    logger.success('Your Blockchain Web3 app is ready! ⛓️');
  }
}
