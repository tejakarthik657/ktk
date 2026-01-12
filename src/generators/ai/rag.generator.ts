import path from 'path';
import { KtkProject } from '../../types/ktk.types';
import { fsUtils } from '../../utils/fs';

export async function generateRag(ctx: KtkProject): Promise<void> {
  const aiRoot = path.join(ctx.root, 'ai');

  // Generate RAG Engine
  await generateRagEngine(aiRoot, ctx);
  
  // Generate Ingestion
  await generateIngestion(aiRoot);
  
  // Generate Embeddings
  await generateEmbeddings(aiRoot);
  
  // Generate Retrieval
  await generateRetrieval(aiRoot);
  
  // Generate Prompts
  await generatePrompts(aiRoot);
}

async function generateRagEngine(aiRoot: string, ctx: KtkProject): Promise<void> {
  const ragEngine = `import { QdrantClient } from '@qdrant/js-client-rest';
import OpenAI from 'openai';
import { createHash } from 'crypto';
import { embed } from '../embeddings/embedder';
import { retrieve } from '../retrieval/retriever';
import { buildContext } from './context.builder';
import { SYSTEM_PROMPT } from '../prompts/system.prompt';
import { buildPrompt } from '../prompts/qa.prompt';

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

export interface RagResult {
  answer: string;
  contextUsed: string[];
  auditHash: string;
}

export async function runRag(query: string, user: string): Promise<RagResult> {
  // 1. Retrieve relevant context
  const chunks = await retrieve(query, 5);
  const context = buildContext(chunks);

  // 2. Build prompt
  const prompt = buildPrompt(context, query);

  // 3. Get AI response
  const response = await client.chat.completions.create({
    model: 'gpt-4-turbo',
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: prompt }
    ],
    temperature: 0.7,
    max_tokens: 1000
  });

  const answer = response.choices[0].message.content || '';

  // 4. Create audit hash
  const auditHash = createHash('sha256')
    .update(query + answer + user)
    .digest('hex');

  return {
    answer,
    contextUsed: chunks,
    auditHash: \`0x\${auditHash}\`
  };
}
`;

  await fsUtils.writeFile(
    path.join(aiRoot, 'rag-engine/rag.pipeline.ts'),
    ragEngine
  );

  // Context Builder
  const contextBuilder = `export function buildContext(chunks: string[]): string {
  return chunks.join('\\n\\n---\\n\\n');
}
`;

  await fsUtils.writeFile(
    path.join(aiRoot, 'rag-engine/context.builder.ts'),
    contextBuilder
  );

  // Package.json for AI module
  const packageJson = {
    name: `${ctx.name}-ai`,
    version: '1.0.0',
    private: true,
    dependencies: {
      'openai': '^4.26.0',
      '@qdrant/js-client-rest': '^1.8.0',
      'pdf-parse': '^1.1.1',
      'marked': '^11.1.1'
    },
    devDependencies: {
      '@types/node': '^20.11.5',
      'typescript': '^5.3.3'
    }
  };

  await fsUtils.writeJSON(path.join(aiRoot, 'package.json'), packageJson);
}

async function generateIngestion(aiRoot: string): Promise<void> {
  // Ensure loaders directory exists
  await fsUtils.ensureDir(path.join(aiRoot, 'ingestion/loaders'));

  const chunker = `export interface ChunkOptions {
  size?: number;
  overlap?: number;
}

export function chunkText(
  text: string,
  options: ChunkOptions = {}
): string[] {
  const { size = 800, overlap = 100 } = options;
  const chunks: string[] = [];
  let i = 0;

  while (i < text.length) {
    chunks.push(text.slice(i, i + size));
    i += size - overlap;
  }

  return chunks;
}
`;

  await fsUtils.writeFile(
    path.join(aiRoot, 'ingestion/chunker.ts'),
    chunker
  );

  const ingest = `import { chunkText } from './chunker';
import { embedAndStore } from '../embeddings/embedding.service';

export async function ingestDocument(
  docId: string,
  content: string
): Promise<void> {
  const chunks = chunkText(content);

  for (let i = 0; i < chunks.length; i++) {
    await embedAndStore({
      docId,
      chunkIndex: i,
      content: chunks[i]
    });
  }
}
`;

  await fsUtils.writeFile(
    path.join(aiRoot, 'ingestion/ingest.ts'),
    ingest
  );

  // PDF Loader
  const pdfLoader = `import pdf from 'pdf-parse';
import fs from 'fs/promises';

export async function loadPdf(filePath: string): Promise<string> {
  const dataBuffer = await fs.readFile(filePath);
  const data = await pdf(dataBuffer);
  return data.text;
}
`;

  await fsUtils.writeFile(
    path.join(aiRoot, 'ingestion/loaders/pdf.loader.ts'),
    pdfLoader
  );

  // Markdown Loader
  const mdLoader = `import fs from 'fs/promises';
import { marked } from 'marked';

export async function loadMarkdown(filePath: string): Promise<string> {
  const content = await fs.readFile(filePath, 'utf-8');
  return marked(content);
}
`;

  await fsUtils.writeFile(
    path.join(aiRoot, 'ingestion/loaders/md.loader.ts'),
    mdLoader
  );
}

async function generateEmbeddings(aiRoot: string): Promise<void> {
  const embedder = `import OpenAI from 'openai';

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

export async function embed(text: string): Promise<number[]> {
  const response = await client.embeddings.create({
    model: 'text-embedding-3-large',
    input: text
  });

  return response.data[0].embedding;
}
`;

  await fsUtils.writeFile(
    path.join(aiRoot, 'embeddings/embedder.ts'),
    embedder
  );

  const embeddingService = `import { embed } from './embedder';
import { vectorStore } from '../retrieval/vector.store';
import crypto from 'crypto';

export interface EmbedOptions {
  docId: string;
  chunkIndex: number;
  content: string;
}

export async function embedAndStore(options: EmbedOptions): Promise<void> {
  const { docId, chunkIndex, content } = options;
  const vector = await embed(content);

  const id = crypto.randomUUID();

  await vectorStore.upsert('documents', {
    wait: true,
    points: [{
      id,
      vector,
      payload: {
        docId,
        chunkIndex,
        content
      }
    }]
  });
}
`;

  await fsUtils.writeFile(
    path.join(aiRoot, 'embeddings/embedding.service.ts'),
    embeddingService
  );
}

async function generateRetrieval(aiRoot: string): Promise<void> {
  const vectorStore = `import { QdrantClient } from '@qdrant/js-client-rest';

export const vectorStore = new QdrantClient({
  url: process.env.QDRANT_URL || 'http://localhost:6333'
});

// Initialize collection
export async function initializeCollection(): Promise<void> {
  try {
    await vectorStore.createCollection('documents', {
      vectors: {
        size: 3072, // text-embedding-3-large dimension
        distance: 'Cosine'
      }
    });
  } catch (error) {
    // Collection might already exist
    console.log('Collection already exists or error:', error);
  }
}
`;

  await fsUtils.writeFile(
    path.join(aiRoot, 'retrieval/vector.store.ts'),
    vectorStore
  );

  const retriever = `import { embed } from '../embeddings/embedder';
import { vectorStore } from './vector.store';

export async function retrieve(query: string, k: number = 5): Promise<string[]> {
  const vector = await embed(query);

  const results = await vectorStore.search('documents', {
    vector,
    limit: k,
    with_payload: true
  });

  return results.map(r => (r.payload as any).content);
}
`;

  await fsUtils.writeFile(
    path.join(aiRoot, 'retrieval/retriever.ts'),
    retriever
  );
}

async function generatePrompts(aiRoot: string): Promise<void> {
  const systemPrompt = `export const SYSTEM_PROMPT = \`You are a knowledge-base assistant. 
Answer ONLY from the provided context. 
If the context doesn't contain enough information to answer the question, say "I don't have enough information to answer that question."
Be concise and accurate.\`;
`;

  await fsUtils.writeFile(
    path.join(aiRoot, 'prompts/system.prompt.ts'),
    systemPrompt
  );

  const qaPrompt = `export function buildPrompt(context: string, question: string): string {
  return \`Context:
\${context}

Question:
\${question}

Answer clearly and concisely based on the context above:\`;
}
`;

  await fsUtils.writeFile(
    path.join(aiRoot, 'prompts/qa.prompt.ts'),
    qaPrompt
  );
}
