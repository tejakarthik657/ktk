# KTK Quick Start - 5 Minutes to Your First AI + Blockchain App

## Prerequisites Check

```bash
node --version  # Should be >= 18.0.0
docker --version  # Should be installed
```

## Installation & Setup

### 1. Install KTK (30 seconds)

```bash
npm install -g ktk-cli
```

### 2. Create Project (1 minute)

```bash
ktk init my-ai-app
cd my-ai-app
```

### 3. Get API Keys (2 minutes)

**OpenAI API Key:**
1. Go to [platform.openai.com/api-keys](https://platform.openai.com/api-keys)
2. Create new key
3. Copy it

**Infura Key (for blockchain):**
1. Go to [infura.io](https://infura.io)
2. Create free account
3. Create new project
4. Copy Sepolia endpoint

### 4. Configure Environment (30 seconds)

```bash
cp .env.example .env
```

Edit `.env`:
```env
OPENAI_API_KEY=sk-proj-YOUR_KEY_HERE
RPC_URL=https://sepolia.infura.io/v3/YOUR_INFURA_KEY
PRIVATE_KEY=your_test_wallet_private_key
```

> **Note:** Use a TEST wallet for development! Get Sepolia ETH from [sepoliafaucet.com](https://sepoliafaucet.com)

### 5. Start Infrastructure (30 seconds)

```bash
docker-compose up -d
```

### 6. Install Dependencies (1 minute)

```bash
# Quick install script
cd ai && npm install && cd ..
cd blockchain && npm install && cd ..
cd apps/api && npm install && cd ../..
cd apps/web && npm install && cd ../..
```

### 7. Deploy Smart Contract (30 seconds)

```bash
cd blockchain
npm run deploy:sepolia
```

Copy the contract address and add to `.env`:
```env
AUDIT_CONTRACT=0xYOUR_CONTRACT_ADDRESS
```

### 8. Start Development (30 seconds)

**Terminal 1:**
```bash
cd apps/api
npm run start:dev
```

**Terminal 2:**
```bash
cd apps/web
npm run dev
```

### 9. Test It! (1 minute)

1. Open `http://localhost:3000`
2. Connect your MetaMask wallet (Sepolia network)
3. Ask a question: "What is KTK?"
4. See AI response + blockchain verification!

## 🎉 You're Done!

You now have:
- ✅ AI RAG system running
- ✅ Blockchain audit trail deployed
- ✅ Modern web interface
- ✅ Secure API backend

## Next Steps

### Add Your Own Data

```bash
cd ai
mkdir -p data
echo "Your knowledge base content here" > data/my-doc.txt

# Ingest it
node -e "
const { ingestDocument } = require('./ingestion/ingest');
const fs = require('fs');
const content = fs.readFileSync('./data/my-doc.txt', 'utf-8');
ingestDocument('my-doc', content).then(() => console.log('Done!'));
"
```

### Customize the UI

Edit `apps/web/src/app/page.tsx` to change the interface.

### Add More Features

Check [`SETUP_GUIDE.md`](SETUP_GUIDE.md) for advanced configuration.

## Troubleshooting

### "Cannot connect to Qdrant"
```bash
docker-compose restart qdrant
```

### "Insufficient funds" when deploying
Get free Sepolia ETH from [sepoliafaucet.com](https://sepoliafaucet.com)

### "Port already in use"
Change `PORT` in `.env` or kill the process using that port.

## Support

- **Full Guide:** [`SETUP_GUIDE.md`](SETUP_GUIDE.md)
- **Documentation:** [`README.md`](README.md)
- **Issues:** [GitHub Issues](https://github.com/your-org/ktk-cli/issues)

---

**Welcome to the future of AI + Blockchain development!** 🚀
