import path from 'path';
import { KtkProject } from '../../types/ktk.types';
import { fsUtils } from '../../utils/fs';

export async function generateBackend(ctx: KtkProject): Promise<void> {
  const apiRoot = path.join(ctx.root, 'apps/api');

  // Generate package.json
  await generatePackageJson(apiRoot, ctx);
  
  // Generate NestJS structure
  await generateNestStructure(apiRoot, ctx);
  
  // Generate modules
  await generateModules(apiRoot, ctx);
  
  // Generate main files
  await generateMainFiles(apiRoot);
}

async function generatePackageJson(apiRoot: string, ctx: KtkProject): Promise<void> {
  const packageJson = {
    name: `${ctx.name}-api`,
    version: '1.0.0',
    private: true,
    scripts: {
      build: 'nest build',
      format: 'prettier --write "src/**/*.ts"',
      start: 'nest start',
      'start:dev': 'nest start --watch',
      'start:debug': 'nest start --debug --watch',
      'start:prod': 'node dist/main',
      lint: 'eslint "{src,apps,libs,test}/**/*.ts" --fix',
      test: 'jest'
    },
    dependencies: {
      '@nestjs/common': '^10.3.0',
      '@nestjs/core': '^10.3.0',
      '@nestjs/platform-express': '^10.3.0',
      '@nestjs/config': '^3.1.1',
      '@nestjs/swagger': '^7.2.0',
      '@nestjs/throttler': '^5.1.1',
      'class-validator': '^0.14.1',
      'class-transformer': '^0.5.1',
      'ethers': '^6.10.0',
      'reflect-metadata': '^0.2.1',
      'rxjs': '^7.8.1'
    },
    devDependencies: {
      '@nestjs/cli': '^10.3.0',
      '@nestjs/schematics': '^10.1.0',
      '@nestjs/testing': '^10.3.0',
      '@types/express': '^4.17.21',
      '@types/jest': '^29.5.11',
      '@types/node': '^20.11.5',
      '@typescript-eslint/eslint-plugin': '^6.19.0',
      '@typescript-eslint/parser': '^6.19.0',
      'eslint': '^8.56.0',
      'jest': '^29.7.0',
      'prettier': '^3.2.4',
      'ts-jest': '^29.1.1',
      'ts-loader': '^9.5.1',
      'ts-node': '^10.9.2',
      'tsconfig-paths': '^4.2.0',
      'typescript': '^5.3.3'
    }
  };

  await fsUtils.writeJSON(path.join(apiRoot, 'package.json'), packageJson);
}

async function generateNestStructure(apiRoot: string, ctx: KtkProject): Promise<void> {
  const srcRoot = path.join(apiRoot, 'src');
  
  // Create directories
  const dirs = [
    'modules/auth',
    'modules/ai',
    'modules/ai/dto',
    'modules/blockchain',
    'modules/audit',
    'modules/rate-limit',
    'common/guards',
    'common/decorators',
    'common/filters'
  ];

  for (const dir of dirs) {
    await fsUtils.ensureDir(path.join(srcRoot, dir));
  }

  // Generate nest-cli.json
  const nestCli = {
    "$schema": "https://json.schemastore.org/nest-cli",
    "collection": "@nestjs/schematics",
    "sourceRoot": "src",
    "compilerOptions": {
      "deleteOutDir": true
    }
  };

  await fsUtils.writeJSON(path.join(apiRoot, 'nest-cli.json'), nestCli);

  // Generate tsconfig.json
  const tsConfig = {
    compilerOptions: {
      module: 'commonjs',
      declaration: true,
      removeComments: true,
      emitDecoratorMetadata: true,
      experimentalDecorators: true,
      allowSyntheticDefaultImports: true,
      target: 'ES2021',
      sourceMap: true,
      outDir: './dist',
      baseUrl: './',
      incremental: true,
      skipLibCheck: true,
      strictNullChecks: false,
      noImplicitAny: false,
      strictBindCallApply: false,
      forceConsistentCasingInFileNames: false,
      noFallthroughCasesInSwitch: false
    }
  };

  await fsUtils.writeJSON(path.join(apiRoot, 'tsconfig.json'), tsConfig);
}

async function generateModules(apiRoot: string, ctx: KtkProject): Promise<void> {
  const srcRoot = path.join(apiRoot, 'src');

  // Auth Module
  await generateAuthModule(srcRoot);
  
  // AI Module
  await generateAiModule(srcRoot, ctx);
  
  // Blockchain Module
  await generateBlockchainModule(srcRoot);
  
  // Rate Limit Module
  await generateRateLimitModule(srcRoot);
}

async function generateAuthModule(srcRoot: string): Promise<void> {
  // Wallet Strategy
  const walletStrategy = `import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ethers } from 'ethers';

@Injectable()
export class WalletStrategy {
  verify(address: string, message: string, signature: string) {
    try {
      const recovered = ethers.verifyMessage(message, signature);
      
      if (recovered.toLowerCase() !== address.toLowerCase()) {
        throw new UnauthorizedException('Invalid signature');
      }

      return { wallet: address };
    } catch (error) {
      throw new UnauthorizedException('Signature verification failed');
    }
  }
}
`;

  await fsUtils.writeFile(
    path.join(srcRoot, 'modules/auth/wallet.strategy.ts'),
    walletStrategy
  );

  // Auth Guard
  const authGuard = `import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { WalletStrategy } from './wallet.strategy';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private walletStrategy: WalletStrategy) {}

  canActivate(ctx: ExecutionContext): boolean {
    const request = ctx.switchToHttp().getRequest();
    const { address, message, signature } = request.headers;

    if (!address || !message || !signature) {
      throw new UnauthorizedException('Missing authentication headers');
    }

    try {
      request.user = this.walletStrategy.verify(
        address as string,
        message as string,
        signature as string
      );
      return true;
    } catch (error) {
      throw new UnauthorizedException('Authentication failed');
    }
  }
}
`;

  await fsUtils.writeFile(
    path.join(srcRoot, 'modules/auth/auth.guard.ts'),
    authGuard
  );

  // Auth Module
  const authModule = `import { Module } from '@nestjs/common';
import { WalletStrategy } from './wallet.strategy';
import { AuthGuard } from './auth.guard';

@Module({
  providers: [WalletStrategy, AuthGuard],
  exports: [WalletStrategy, AuthGuard]
})
export class AuthModule {}
`;

  await fsUtils.writeFile(
    path.join(srcRoot, 'modules/auth/auth.module.ts'),
    authModule
  );
}

async function generateAiModule(srcRoot: string, ctx: KtkProject): Promise<void> {
  // AI Controller
  const aiController = `import { Controller, Post, Body, UseGuards, Req } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { AuthGuard } from '../auth/auth.guard';
import { RateLimitGuard } from '../rate-limit/rate-limit.guard';
import { AiService } from './ai.service';
import { QueryDto } from './dto/query.dto';

@ApiTags('ai')
@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('query')
  @UseGuards(AuthGuard, RateLimitGuard)
  @ApiOperation({ summary: 'Query the AI knowledge base' })
  @ApiResponse({ status: 200, description: 'AI response with audit trail' })
  async query(@Body() queryDto: QueryDto, @Req() req: any) {
    return this.aiService.query(queryDto.question, req.user.wallet);
  }
}
`;

  await fsUtils.writeFile(
    path.join(srcRoot, 'modules/ai/ai.controller.ts'),
    aiController
  );

  // AI Service
  const aiService = `import { Injectable, Logger } from '@nestjs/common';
import { runRag } from '../../../../ai/rag-engine/rag.pipeline';
import { BlockchainService } from '../blockchain/blockchain.service';
import { createHash } from 'crypto';

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);

  constructor(private readonly blockchainService: BlockchainService) {}

  async query(question: string, walletAddress: string) {
    this.logger.log(\`Processing query from \${walletAddress}\`);

    try {
      // Run RAG pipeline
      const result = await runRag(question, walletAddress);

      // Log to blockchain
      const docHash = createHash('sha256').update(result.contextUsed.join('')).digest('hex');
      const promptHash = createHash('sha256').update(question).digest('hex');
      const responseHash = createHash('sha256').update(result.answer).digest('hex');

      const tx = await this.blockchainService.logAudit(
        \`0x\${docHash}\`,
        \`0x\${promptHash}\`,
        \`0x\${responseHash}\`
      );

      return {
        answer: result.answer,
        auditHash: result.auditHash,
        onChainProof: tx.hash,
        status: 'VERIFIED_ON_CHAIN'
      };
    } catch (error) {
      this.logger.error('Query processing failed', error);
      throw error;
    }
  }
}
`;

  await fsUtils.writeFile(
    path.join(srcRoot, 'modules/ai/ai.service.ts'),
    aiService
  );

  // Query DTO
  const queryDto = `import { IsString, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class QueryDto {
  @ApiProperty({ description: 'The question to ask the AI' })
  @IsString()
  @IsNotEmpty()
  question: string;
}
`;

  await fsUtils.writeFile(
    path.join(srcRoot, 'modules/ai/dto/query.dto.ts'),
    queryDto
  );

  // AI Module
  const aiModule = `import { Module } from '@nestjs/common';
import { AiController } from './ai.controller';
import { AiService } from './ai.service';
import { AuthModule } from '../auth/auth.module';
import { BlockchainModule } from '../blockchain/blockchain.module';

@Module({
  imports: [AuthModule, BlockchainModule],
  controllers: [AiController],
  providers: [AiService]
})
export class AiModule {}
`;

  await fsUtils.writeFile(
    path.join(srcRoot, 'modules/ai/ai.module.ts'),
    aiModule
  );
}

async function generateBlockchainModule(srcRoot: string): Promise<void> {
  // Blockchain Service
  const blockchainService = `import { Injectable, Logger } from '@nestjs/common';
import { BlockchainAuditService } from '../../../../blockchain/services/audit.service';

@Injectable()
export class BlockchainService {
  private readonly logger = new Logger(BlockchainService.name);
  private auditService: BlockchainAuditService;

  constructor() {
    this.auditService = new BlockchainAuditService();
  }

  async logAudit(docHash: string, promptHash: string, responseHash: string) {
    this.logger.log('Logging audit to blockchain...');
    return await this.auditService.log(docHash, promptHash, responseHash);
  }

  async getAuditRecord(index: number) {
    return await this.auditService.getRecord(index);
  }

  async getAuditCount() {
    return await this.auditService.getCount();
  }
}
`;

  await fsUtils.writeFile(
    path.join(srcRoot, 'modules/blockchain/blockchain.service.ts'),
    blockchainService
  );

  // Blockchain Module
  const blockchainModule = `import { Module } from '@nestjs/common';
import { BlockchainService } from './blockchain.service';

@Module({
  providers: [BlockchainService],
  exports: [BlockchainService]
})
export class BlockchainModule {}
`;

  await fsUtils.writeFile(
    path.join(srcRoot, 'modules/blockchain/blockchain.module.ts'),
    blockchainModule
  );
}

async function generateRateLimitModule(srcRoot: string): Promise<void> {
  // Rate Limit Guard
  const rateLimitGuard = `import { CanActivate, ExecutionContext, Injectable, HttpException, HttpStatus } from '@nestjs/common';

const store = new Map<string, { count: number; resetTime: number }>();

@Injectable()
export class RateLimitGuard implements CanActivate {
  private readonly limit = 20; // requests per minute
  private readonly window = 60000; // 1 minute in ms

  canActivate(ctx: ExecutionContext): boolean {
    const request = ctx.switchToHttp().getRequest();
    const key = request.user?.wallet || request.ip;
    const now = Date.now();

    let record = store.get(key);

    if (!record || now > record.resetTime) {
      record = { count: 0, resetTime: now + this.window };
      store.set(key, record);
    }

    record.count++;

    if (record.count > this.limit) {
      throw new HttpException('Rate limit exceeded', HttpStatus.TOO_MANY_REQUESTS);
    }

    return true;
  }
}
`;

  await fsUtils.writeFile(
    path.join(srcRoot, 'modules/rate-limit/rate-limit.guard.ts'),
    rateLimitGuard
  );

  // Rate Limit Module
  const rateLimitModule = `import { Module } from '@nestjs/common';
import { RateLimitGuard } from './rate-limit.guard';

@Module({
  providers: [RateLimitGuard],
  exports: [RateLimitGuard]
})
export class RateLimitModule {}
`;

  await fsUtils.writeFile(
    path.join(srcRoot, 'modules/rate-limit/rate-limit.module.ts'),
    rateLimitModule
  );
}

async function generateMainFiles(apiRoot: string): Promise<void> {
  const srcRoot = path.join(apiRoot, 'src');

  // App Module
  const appModule = `import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AiModule } from './modules/ai/ai.module';
import { AuthModule } from './modules/auth/auth.module';
import { BlockchainModule } from './modules/blockchain/blockchain.module';
import { RateLimitModule } from './modules/rate-limit/rate-limit.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '../../.env'
    }),
    AiModule,
    AuthModule,
    BlockchainModule,
    RateLimitModule
  ]
})
export class AppModule {}
`;

  await fsUtils.writeFile(
    path.join(srcRoot, 'app.module.ts'),
    appModule
  );

  // Main.ts
  const mainTs = `import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Enable CORS
  app.enableCors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true
  });

  // Global validation pipe
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    transform: true
  }));

  // Swagger documentation
  const config = new DocumentBuilder()
    .setTitle('KTK API')
    .setDescription('AI RAG + Blockchain API')
    .setVersion('1.0')
    .addTag('ai')
    .build();
  
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);

  const port = process.env.PORT || 4000;
  await app.listen(port);

  console.log(\`🚀 API running on http://localhost:\${port}\`);
  console.log(\`📚 Swagger docs at http://localhost:\${port}/api\`);
}

bootstrap();
`;

  await fsUtils.writeFile(
    path.join(srcRoot, 'main.ts'),
    mainTs
  );
}
