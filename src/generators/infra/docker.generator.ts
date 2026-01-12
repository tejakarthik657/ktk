import path from 'path';
import { KtkProject } from '../../types/ktk.types';
import { fsUtils } from '../../utils/fs';

export async function generateInfra(ctx: KtkProject): Promise<void> {
  const infraRoot = path.join(ctx.root, 'infra');

  // Generate Docker Compose
  await generateDockerCompose(ctx.root);
  
  // Generate Dockerfiles
  await generateDockerfiles(infraRoot);
}

async function generateDockerCompose(root: string): Promise<void> {
  const dockerCompose = `version: '3.8'

services:
  # Vector Database (Qdrant)
  qdrant:
    image: qdrant/qdrant:latest
    container_name: ktk-qdrant
    ports:
      - "6333:6333"
      - "6334:6334"
    volumes:
      - ./infra/qdrant/storage:/qdrant/storage
    environment:
      - QDRANT__SERVICE__GRPC_PORT=6334
    networks:
      - ktk-network

  # PostgreSQL Database
  postgres:
    image: postgres:15-alpine
    container_name: ktk-postgres
    ports:
      - "5432:5432"
    environment:
      POSTGRES_USER: ktk_admin
      POSTGRES_PASSWORD: password123
      POSTGRES_DB: ktk_db
    volumes:
      - ./infra/postgres/data:/var/lib/postgresql/data
    networks:
      - ktk-network

  # Local Ethereum Node (Hardhat)
  hardhat-node:
    image: node:18-alpine
    container_name: ktk-hardhat
    working_dir: /app
    command: sh -c "npm install -g hardhat && npx hardhat node"
    ports:
      - "8545:8545"
    volumes:
      - ./blockchain:/app
    networks:
      - ktk-network

  # Redis (for rate limiting - optional)
  redis:
    image: redis:7-alpine
    container_name: ktk-redis
    ports:
      - "6379:6379"
    networks:
      - ktk-network

networks:
  ktk-network:
    driver: bridge

volumes:
  qdrant-storage:
  postgres-data:
`;

  await fsUtils.writeFile(
    path.join(root, 'docker-compose.yml'),
    dockerCompose
  );
}

async function generateDockerfiles(infraRoot: string): Promise<void> {
  // Dockerfile for API
  const apiDockerfile = `FROM node:18-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM node:18-alpine

WORKDIR /app

COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY package*.json ./

EXPOSE 4000

CMD ["node", "dist/main"]
`;

  await fsUtils.writeFile(
    path.join(infraRoot, 'docker/Dockerfile.api'),
    apiDockerfile
  );

  // Dockerfile for Web
  const webDockerfile = `FROM node:18-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM node:18-alpine

WORKDIR /app

COPY --from=builder /app/.next ./.next
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/public ./public

EXPOSE 3000

CMD ["npm", "start"]
`;

  await fsUtils.writeFile(
    path.join(infraRoot, 'docker/Dockerfile.web'),
    webDockerfile
  );
}
