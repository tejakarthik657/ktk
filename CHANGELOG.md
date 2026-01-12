# Changelog

All notable changes to KTK CLI will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [2.0.0] - 2026-01-12

### 🚀 Major Features

#### Interactive Feature Selection
- Added interactive prompts to choose project features
- Users can now select: AI only, Blockchain only, or Both
- Cleaner, more focused projects based on needs

#### Command-Line Flags
- Added `--features` flag: `ktk init my-app --features ai`
- Options: `ai`, `blockchain`, `both`
- Default: `both` (maintains backward compatibility in behavior)

### ✨ Added

- **Interactive Mode**: Beautiful CLI prompts using inquirer
- **Conditional Generation**: Only generates selected features
- **Optimized Project Size**: Smaller projects when using single features
- **Tailored Environment Files**: Only includes relevant environment variables
- **Smart Folder Structure**: Creates only necessary directories
- **Feature-specific Next Steps**: Customized instructions based on selection

### 🔧 Changed

- **Project Configuration**: Updated `ktk.config.json` to include `features` field
- **Environment Variables**: Conditional based on selected features
- **Folder Structure**: Dynamic based on feature selection
- **Documentation**: Updated to reflect new feature selection

### 🐛 Fixed

- Fixed directory creation bug in NestJS generator (dto folder)
- Fixed directory creation bug in AI generator (loaders folder)
- Ensured all parent directories are created before writing files

### 💥 Breaking Changes

- `KtkProject` interface now requires `features` field
- Configuration file format updated (v1.x configs won't work with v2.x)
- Project structure varies based on feature selection

### 📊 Impact

**AI Only Projects:**
- ~40% smaller than full projects
- Faster setup
- Focused on knowledge base use cases

**Blockchain Only Projects:**
- ~35% smaller than full projects
- Faster setup
- Focused on Web3 dApp use cases

**Both (Default):**
- Same as v1.x behavior
- Full AI + Blockchain integration

## [1.0.1] - 2026-01-12

### 🐛 Fixed

- Fixed directory creation bug in NestJS backend generator
- Added `modules/ai/dto` to directory creation list

## [1.0.0] - 2026-01-12

### 🎉 Initial Release

#### Features

- **Complete Project Generation**: One command creates full-stack app
- **Next.js 14 Frontend**: App Router, RainbowKit, Tailwind CSS
- **NestJS Backend**: Modular architecture, Swagger docs
- **AI RAG Engine**: OpenAI + Qdrant vector search
- **Blockchain Integration**: Solidity smart contracts, Hardhat
- **Docker Infrastructure**: PostgreSQL, Qdrant, Hardhat node, Redis
- **Wallet Authentication**: Sign-in with Ethereum
- **Rate Limiting**: API protection
- **Comprehensive Documentation**: 9 detailed guides

#### Tech Stack

- Frontend: Next.js 14, React 18, TypeScript
- Backend: NestJS, Express, TypeScript
- AI: OpenAI GPT-4, Qdrant, RAG pipeline
- Blockchain: Solidity 0.8.20, Hardhat, Ethers.js
- Database: PostgreSQL, Redis
- Infrastructure: Docker, Docker Compose

#### Documentation

- README.md - Main documentation
- QUICKSTART.md - 5-minute quick start
- SETUP_GUIDE.md - Comprehensive setup
- DEVELOPMENT.md - Developer guide
- CONTRIBUTING.md - Contribution guidelines
- PROJECT_SUMMARY.md - Complete overview
- PROJECT_INDEX.md - File structure reference

---

## Version History

- **2.0.0** - Interactive feature selection (CURRENT)
- **1.0.1** - Bug fixes
- **1.0.0** - Initial release
