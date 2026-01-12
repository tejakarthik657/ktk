import path from 'path';
import { KtkProject } from '../../types/ktk.types';
import { fsUtils } from '../../utils/fs';

export async function generateEvm(ctx: KtkProject): Promise<void> {
  const blockchainRoot = path.join(ctx.root, 'blockchain');

  // Generate Smart Contract
  await generateSmartContract(blockchainRoot);
  
  // Generate Deployment Scripts
  await generateDeploymentScripts(blockchainRoot, ctx);
  
  // Generate Services
  await generateServices(blockchainRoot);
  
  // Generate Hardhat Config
  await generateHardhatConfig(blockchainRoot, ctx);
  
  // Generate Package.json
  await generatePackageJson(blockchainRoot, ctx);
}

async function generateSmartContract(blockchainRoot: string): Promise<void> {
  const auditTrail = `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title AuditTrail
 * @dev Immutable audit log for AI interactions
 */
contract AuditTrail {
    struct Record {
        address user;
        bytes32 docHash;
        bytes32 promptHash;
        bytes32 responseHash;
        uint256 timestamp;
    }

    Record[] private records;

    event AuditLogged(
        uint256 indexed index,
        address indexed user,
        bytes32 docHash,
        bytes32 promptHash,
        bytes32 responseHash,
        uint256 timestamp
    );

    /**
     * @dev Log an AI interaction
     * @param docHash Hash of the document/context used
     * @param promptHash Hash of the user's prompt
     * @param responseHash Hash of the AI's response
     */
    function log(
        bytes32 docHash,
        bytes32 promptHash,
        bytes32 responseHash
    ) external {
        Record memory record = Record({
            user: msg.sender,
            docHash: docHash,
            promptHash: promptHash,
            responseHash: responseHash,
            timestamp: block.timestamp
        });

        records.push(record);

        emit AuditLogged(
            records.length - 1,
            msg.sender,
            docHash,
            promptHash,
            responseHash,
            block.timestamp
        );
    }

    /**
     * @dev Get total number of audit records
     */
    function count() external view returns (uint256) {
        return records.length;
    }

    /**
     * @dev Get a specific audit record
     * @param index Index of the record
     */
    function get(uint256 index)
        external
        view
        returns (
            address user,
            bytes32 docHash,
            bytes32 promptHash,
            bytes32 responseHash,
            uint256 timestamp
        )
    {
        require(index < records.length, "Record does not exist");
        Record storage r = records[index];
        return (r.user, r.docHash, r.promptHash, r.responseHash, r.timestamp);
    }

    /**
     * @dev Verify if a record matches given hashes
     * @param index Index of the record
     * @param docHash Expected document hash
     * @param promptHash Expected prompt hash
     * @param responseHash Expected response hash
     */
    function verify(
        uint256 index,
        bytes32 docHash,
        bytes32 promptHash,
        bytes32 responseHash
    ) external view returns (bool) {
        require(index < records.length, "Record does not exist");
        Record storage r = records[index];
        return (
            r.docHash == docHash &&
            r.promptHash == promptHash &&
            r.responseHash == responseHash
        );
    }
}
`;

  await fsUtils.writeFile(
    path.join(blockchainRoot, 'contracts/AuditTrail.sol'),
    auditTrail
  );
}

async function generateDeploymentScripts(blockchainRoot: string, ctx: KtkProject): Promise<void> {
  const deployScript = `import { ethers } from 'hardhat';
import fs from 'fs';
import path from 'path';

async function main() {
  console.log('Deploying AuditTrail contract...');

  const AuditTrail = await ethers.getContractFactory('AuditTrail');
  const audit = await AuditTrail.deploy();

  await audit.waitForDeployment();

  const address = await audit.getAddress();

  console.log('✅ AuditTrail deployed to:', address);

  // Save ABI
  const artifact = await hre.artifacts.readArtifact('AuditTrail');
  const abiPath = path.join(__dirname, '..', 'abi', 'AuditTrail.json');
  
  fs.mkdirSync(path.dirname(abiPath), { recursive: true });
  fs.writeFileSync(
    abiPath,
    JSON.stringify(artifact.abi, null, 2)
  );

  console.log('✅ ABI saved to:', abiPath);

  // Save deployment info
  const deploymentInfo = {
    address,
    network: hre.network.name,
    deployer: (await ethers.getSigners())[0].address,
    timestamp: new Date().toISOString()
  };

  const deploymentPath = path.join(__dirname, '..', 'deployments.json');
  fs.writeFileSync(
    deploymentPath,
    JSON.stringify(deploymentInfo, null, 2)
  );

  console.log('✅ Deployment info saved');
  console.log('\\nNext steps:');
  console.log('1. Update .env with AUDIT_CONTRACT=' + address);
  console.log('2. Verify contract on Etherscan (if on testnet/mainnet)');
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
`;

  await fsUtils.writeFile(
    path.join(blockchainRoot, 'scripts/deploy.ts'),
    deployScript
  );
}

async function generateServices(blockchainRoot: string): Promise<void> {
  const auditService = `import { ethers } from 'ethers';
import AuditTrailABI from '../abi/AuditTrail.json';

export class BlockchainAuditService {
  private contract: ethers.Contract;
  private provider: ethers.Provider;
  private wallet: ethers.Wallet;

  constructor() {
    this.provider = new ethers.JsonRpcProvider(process.env.RPC_URL);
    this.wallet = new ethers.Wallet(process.env.PRIVATE_KEY!, this.provider);
    
    this.contract = new ethers.Contract(
      process.env.AUDIT_CONTRACT!,
      AuditTrailABI,
      this.wallet
    );
  }

  async log(
    docHash: string,
    promptHash: string,
    responseHash: string
  ): Promise<ethers.ContractTransactionResponse> {
    const tx = await this.contract.log(docHash, promptHash, responseHash);
    await tx.wait();
    return tx;
  }

  async getRecord(index: number): Promise<{
    user: string;
    docHash: string;
    promptHash: string;
    responseHash: string;
    timestamp: bigint;
  }> {
    const record = await this.contract.get(index);
    return {
      user: record[0],
      docHash: record[1],
      promptHash: record[2],
      responseHash: record[3],
      timestamp: record[4]
    };
  }

  async getCount(): Promise<number> {
    const count = await this.contract.count();
    return Number(count);
  }

  async verify(
    index: number,
    docHash: string,
    promptHash: string,
    responseHash: string
  ): Promise<boolean> {
    return await this.contract.verify(index, docHash, promptHash, responseHash);
  }
}
`;

  await fsUtils.writeFile(
    path.join(blockchainRoot, 'services/audit.service.ts'),
    auditService
  );
}

async function generateHardhatConfig(blockchainRoot: string, ctx: KtkProject): Promise<void> {
  const hardhatConfig = `import { HardhatUserConfig } from 'hardhat/config';
import '@nomicfoundation/hardhat-toolbox';
import 'dotenv/config';

const config: HardhatUserConfig = {
  solidity: {
    version: '0.8.20',
    settings: {
      optimizer: {
        enabled: true,
        runs: 200
      }
    }
  },
  networks: {
    localhost: {
      url: 'http://127.0.0.1:8545'
    },
    sepolia: {
      url: process.env.RPC_URL || '',
      accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : []
    }
  },
  paths: {
    sources: './contracts',
    tests: './test',
    cache: './cache',
    artifacts: './artifacts'
  }
};

export default config;
`;

  await fsUtils.writeFile(
    path.join(blockchainRoot, 'hardhat.config.ts'),
    hardhatConfig
  );
}

async function generatePackageJson(blockchainRoot: string, ctx: KtkProject): Promise<void> {
  const packageJson = {
    name: `${ctx.name}-blockchain`,
    version: '1.0.0',
    private: true,
    scripts: {
      compile: 'hardhat compile',
      deploy: 'hardhat run scripts/deploy.ts',
      'deploy:sepolia': 'hardhat run scripts/deploy.ts --network sepolia',
      test: 'hardhat test',
      node: 'hardhat node'
    },
    dependencies: {
      'ethers': '^6.10.0',
      'dotenv': '^16.4.1'
    },
    devDependencies: {
      '@nomicfoundation/hardhat-toolbox': '^4.0.0',
      '@types/node': '^20.11.5',
      'hardhat': '^2.19.5',
      'typescript': '^5.3.3'
    }
  };

  await fsUtils.writeJSON(
    path.join(blockchainRoot, 'package.json'),
    packageJson
  );

  // Generate tsconfig
  const tsConfig = {
    compilerOptions: {
      target: 'ES2020',
      module: 'commonjs',
      lib: ['ES2020'],
      outDir: './dist',
      rootDir: './',
      strict: true,
      esModuleInterop: true,
      skipLibCheck: true,
      forceConsistentCasingInFileNames: true,
      resolveJsonModule: true
    },
    include: ['./scripts', './test', './services'],
    exclude: ['node_modules']
  };

  await fsUtils.writeJSON(
    path.join(blockchainRoot, 'tsconfig.json'),
    tsConfig
  );
}
