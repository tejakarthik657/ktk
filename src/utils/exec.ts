import execa = require('execa');
import { logger } from './logger';

export const exec = async (command: string, options?: { cwd?: string }) => {
  try {
    const result = await execa(command, {
      shell: true,
      cwd: options?.cwd,
      stdio: 'inherit'
    });
    return result;
  } catch (error) {
    logger.error(`Command failed: ${command}`);
    throw error;
  }
};
