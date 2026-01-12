export type ProjectFeatures = 'ai' | 'blockchain' | 'both';

export interface KtkProject {
  name: string;
  root: string;
  features: ProjectFeatures;
  stack: 'next-nest';
  ai?: 'rag';
  chain?: 'evm';
  db: 'postgres';
  vector?: 'qdrant';
  network?: 'sepolia' | 'mainnet' | 'localhost';
}

export interface GeneratorOptions {
  from: string;
  to: string;
  variables?: Record<string, any>;
}

export interface CommandOptions {
  features?: ProjectFeatures;
  stack?: string;
  chain?: string;
  ai?: string;
  vector?: string;
  db?: string;
  network?: string;
  interactive?: boolean;
}
