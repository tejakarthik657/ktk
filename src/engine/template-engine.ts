import path from 'path';
import Handlebars from 'handlebars';
import { fsUtils } from '../utils/fs';
import { GeneratorOptions } from '../types/ktk.types';

export class TemplateEngine {
  private templatesDir: string;

  constructor() {
    this.templatesDir = path.join(__dirname, '../../templates');
  }

  async copyTemplate(options: GeneratorOptions): Promise<void> {
    const { from, to, variables = {} } = options;
    const srcPath = path.join(this.templatesDir, from);
    
    await fsUtils.ensureDir(to);
    await this.processDirectory(srcPath, to, variables);
  }

  private async processDirectory(
    src: string,
    dest: string,
    variables: Record<string, any>
  ): Promise<void> {
    const fs = require('fs-extra');
    const items = await fs.readdir(src);

    for (const item of items) {
      const srcPath = path.join(src, item);
      const destPath = path.join(dest, item);
      const stat = await fs.stat(srcPath);

      if (stat.isDirectory()) {
        await fsUtils.ensureDir(destPath);
        await this.processDirectory(srcPath, destPath, variables);
      } else {
        await this.processFile(srcPath, destPath, variables);
      }
    }
  }

  private async processFile(
    src: string,
    dest: string,
    variables: Record<string, any>
  ): Promise<void> {
    const content = await fsUtils.readFile(src);
    
    // Process .hbs files with Handlebars
    if (src.endsWith('.hbs')) {
      const template = Handlebars.compile(content);
      const rendered = template(variables);
      const finalDest = dest.replace('.hbs', '');
      await fsUtils.writeFile(finalDest, rendered);
    } else {
      // Copy non-template files as-is
      await fsUtils.copy(src, dest);
    }
  }
}

export const templateEngine = new TemplateEngine();
