#!/usr/bin/env node

import { Command } from 'commander';
import { initCommand } from './commands/init';
import { logger } from './utils/logger';

const program = new Command();

program
  .name('ktk')
  .description('Production-grade CLI for AI RAG + Blockchain Web3 Startups')
  .version('1.0.0');

program
  .command('init <name>')
  .description('Create a new project with AI, Blockchain, or both')
  .option('--features <type>', 'Features to include: ai, blockchain, or both', 'both')
  .option('--network <network>', 'Blockchain network (sepolia, mainnet, localhost)', 'sepolia')
  .action(async (name: string, options: any) => {
    try {
      await initCommand(name, options);
    } catch (error) {
      logger.error('Failed to create project');
      console.error(error);
      process.exit(1);
    }
  });

program
  .command('dev')
  .description('Start development environment')
  .action(() => {
    logger.info('Starting development environment...');
    logger.warn('This command should be run from within a ktk project');
    // TODO: Implement dev command
  });

program
  .command('build')
  .description('Build the project for production')
  .action(() => {
    logger.info('Building project...');
    logger.warn('This command should be run from within a ktk project');
    // TODO: Implement build command
  });

program
  .command('deploy')
  .description('Deploy smart contracts')
  .option('--network <network>', 'Network to deploy to', 'sepolia')
  .action((options: any) => {
    logger.info(`Deploying to ${options.network}...`);
    logger.warn('This command should be run from within a ktk project');
    // TODO: Implement deploy command
  });

program
  .command('info')
  .description('Show project information')
  .action(() => {
    logger.info('Project information');
    logger.warn('This command should be run from within a ktk project');
    // TODO: Implement info command
  });

program.parse(process.argv);

// Show help if no command provided
if (!process.argv.slice(2).length) {
  program.outputHelp();
}
