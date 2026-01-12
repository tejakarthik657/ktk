import fs from 'fs-extra';
import path from 'path';

export const fsUtils = {
  ensureDir: async (dirPath: string) => {
    await fs.ensureDir(dirPath);
  },
  
  copy: async (src: string, dest: string) => {
    await fs.copy(src, dest);
  },
  
  writeFile: async (filePath: string, content: string) => {
    await fs.writeFile(filePath, content, 'utf-8');
  },
  
  readFile: async (filePath: string): Promise<string> => {
    return await fs.readFile(filePath, 'utf-8');
  },
  
  exists: async (filePath: string): Promise<boolean> => {
    return await fs.pathExists(filePath);
  },
  
  writeJSON: async (filePath: string, data: any) => {
    await fs.writeJSON(filePath, data, { spaces: 2 });
  },
  
  readJSON: async (filePath: string): Promise<any> => {
    return await fs.readJSON(filePath);
  }
};
