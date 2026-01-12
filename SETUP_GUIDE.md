# KTK Setup Guide

Complete guide to setting up and running your KTK-generated project.

## Prerequisites

### Required
- **Node.js** >= 18.0.0
- **npm** or **yarn**
- **Docker** and **Docker Compose**
- **Git**

### API Keys Needed
- **OpenAI API Key** - Get from [platform.openai.com](https://platform.openai.com)
- **Infura/Alchemy Key** - Get from [infura.io](https://infura.io) or [alchemy.com](https://alchemy.com)
- **Wallet Private Key** - For contract deployment (use a test wallet!)

## Step-by-Step Setup

### 1. Install KTK CLI

```bash
npm install -g ktk-cli
```

Verify installation:
```bash
ktk --version
```

### 2. Generate Your Project

```bash
ktk init my-ai-startup
cd my-ai-startup
```

### 3. Configure Environment Variables

```bash
cp .env.example .env
```

Edit `.env`:

```env
# OpenAI Configuration
OPENAI_API_KEY=sk-proj-xxxxxxxxxxxxx

# Vector Database (Qdrant) - Leave as is for local development
QDRANT_URL=http://localhost:6333

# PostgreSQL Database - Leave as is for local development
DATABASE_URL=postgresql://ktk_admin:password123@localhost:5432/ktk_db

# Blockchain Configuration
# For Sepolia testnet:
RPC_URL=https://sepolia.infura.io/v3/YOUR_INFURA_PROJECT_ID
PRIVATE_KEY=your_test_wallet_private_key_here

# This will be filled after deploying the contract
AUDIT_CONTRACT=

# JWT Secret - Generate a random string
JWT_SECRET=your_super_secret_jwt_key_change_this

# Application
PORT=4000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

### 4. Start Infrastructure Services

```bash
docker-compose up -d
```

This starts:
- ✅ Qdrant (Vector Database) on `localhost:6333`
- ✅ PostgreSQL on `localhost:5432`
- ✅ Local Hardhat Node on `localhost:8545`
- ✅ Redis on `localhost:6379`

Verify services:
```bash
docker-compose ps
```

### 5. Install Dependencies

Install dependencies for each workspace:

```bash
# AI Module
cd ai
npm install
cd ..

# Blockchain Module
cd blockchain
npm install
cd ..

# API (Backend)
cd apps/api
npm install
cd ../..

# Web (Frontend)
cd apps/web
npm install
cd ../..
```

### 6. Deploy Smart Contracts

#### For Local Development (Hardhat Node)

```bash
cd blockchain
npm run deploy
```

#### For Sepolia Testnet

```bash
cd blockchain
npm run deploy:sepolia
```

After deployment, you'll see:
```
✅ AuditTrail deployed to: 0xABC123...
✅ ABI saved to: abi/AuditTrail.json
```

**Important**: Copy the contract address and update `.env`:
```env
AUDIT_CONTRACT=0xABC123...
```

### 7. Initialize Vector Database

```bash
cd ai
node -e "require('./retrieval/vector.store').initializeCollection()"
```

### 8. (Optional) Ingest Sample Documents

Create a sample document:

```bash
cd ai
mkdir -p data
echo "KTK is an AI + Blockchain development accelerator." > data/sample.txt
```

Ingest it:

```bash
node -e "
const { ingestDocument } = require('./ingestion/ingest');
const fs = require('fs');
const content = fs.readFileSync('./data/sample.txt', 'utf-8');
ingestDocument('sample-doc', content).then(() => console.log('Ingested!'));
"
```

### 9. Start Development Servers

#### Terminal 1: Start API

```bash
cd apps/api
npm run start:dev
```

You should see:
```
🚀 API running on http://localhost:4000
📚 Swagger docs at http://localhost:4000/api
```

#### Terminal 2: Start Web

```bash
cd apps/web
npm run dev
```

You should see:
```
▲ Next.js 14.x.x
- Local: http://localhost:3000
```

### 10. Test the Application

1. Open `http://localhost:3000` in your browser
2. Click "Connect Wallet" (use MetaMask with Sepolia testnet)
3. Ask a question in the interface
4. See the AI response with blockchain verification!

## Troubleshooting

### Docker Services Won't Start

```bash
# Stop all containers
docker-compose down

# Remove volumes
docker-compose down -v

# Restart
docker-compose up -d
```

### Qdrant Connection Error

Check if Qdrant is running:
```bash
curl http://localhost:6333/health
```

Should return: `{"status":"ok"}`

### Smart Contract Deployment Fails

**Issue**: "Insufficient funds"
- **Solution**: Add Sepolia ETH to your wallet from a faucet:
  - [sepoliafaucet.com](https://sepoliafaucet.com)
  - [faucet.quicknode.com](https://faucet.quicknode.com)

**Issue**: "Invalid API key"
- **Solution**: Check your `RPC_URL` in `.env`

### API Won't Start

**Issue**: "Cannot find module"
- **Solution**: 
```bash
cd apps/api
rm -rf node_modules package-lock.json
npm install
```

**Issue**: "Port 4000 already in use"
- **Solution**: Change `PORT` in `.env` or kill the process:
```bash
# On Windows
netstat -ano | findstr :4000
taskkill /PID <PID> /F

# On Mac/Linux
lsof -ti:4000 | xargs kill -9
```

### Frontend Build Errors

**Issue**: "Module not found: Can't resolve 'use'"
- **Solution**: Fix typo in `QueryInterface.tsx`:
```typescript
import { useState } from 'react'; // not 'use'
```

## Production Deployment

### Environment Setup

Create production `.env`:

```env
NODE_ENV=production
OPENAI_API_KEY=sk-...
RPC_URL=https://mainnet.infura.io/v3/...
AUDIT_CONTRACT=0x... # Mainnet contract
DATABASE_URL=postgresql://user:pass@prod-db:5432/db
QDRANT_URL=https://your-qdrant-cloud.com
JWT_SECRET=super_secure_production_secret
FRONTEND_URL=https://your-domain.com
```

### Deploy Smart Contracts to Mainnet

```bash
cd blockchain
npm run deploy -- --network mainnet
```

### Build for Production

```bash
# Build API
cd apps/api
npm run build

# Build Web
cd apps/web
npm run build
```

### Docker Production Deployment

```bash
# Build images
docker build -f infra/docker/Dockerfile.api -t my-kb-api:latest ./apps/api
docker build -f infra/docker/Dockerfile.web -t my-kb-web:latest ./apps/web

# Run with production compose
docker-compose -f docker-compose.prod.yml up -d
```

### Cloud Deployment Options

#### Vercel (Frontend)
```bash
cd apps/web
vercel --prod
```

#### Railway (Backend)
```bash
cd apps/api
railway up
```

#### AWS/GCP/Azure
Use the Docker images with your preferred container orchestration (ECS, Cloud Run, AKS).

## Monitoring

### Health Checks

- **API**: `http://localhost:4000/health`
- **Qdrant**: `http://localhost:6333/health`
- **PostgreSQL**: `psql -h localhost -U ktk_admin -d ktk_db`

### Logs

```bash
# API logs
cd apps/api
npm run start:dev # Watch mode shows logs

# Docker logs
docker-compose logs -f qdrant
docker-compose logs -f postgres
```

### Blockchain Verification

Check your contract on Etherscan:
- Sepolia: `https://sepolia.etherscan.io/address/YOUR_CONTRACT_ADDRESS`
- Mainnet: `https://etherscan.io/address/YOUR_CONTRACT_ADDRESS`

## Next Steps

1. **Customize the AI**:
   - Edit prompts in `ai/prompts/`
   - Adjust chunking in `ai/ingestion/chunker.ts`
   - Tune retrieval in `ai/retrieval/retriever.ts`

2. **Add Your Data**:
   - Place documents in `ai/data/`
   - Run ingestion scripts
   - Test queries

3. **Customize UI**:
   - Edit `apps/web/src/app/page.tsx`
   - Modify `apps/web/src/components/QueryInterface.tsx`
   - Update Tailwind theme

4. **Extend Smart Contracts**:
   - Add features to `blockchain/contracts/AuditTrail.sol`
   - Create new contracts
   - Deploy and integrate

5. **Add Authentication**:
   - Implement JWT in addition to wallet auth
   - Add role-based access control
   - Create user management

## Support

- **Documentation**: [docs.ktk.dev](https://docs.ktk.dev)
- **GitHub Issues**: [github.com/your-org/ktk-cli/issues](https://github.com/your-org/ktk-cli/issues)
- **Discord**: [discord.gg/ktk](https://discord.gg/ktk)

---

**You're all set! Start building the future of trustable AI.** 🚀
