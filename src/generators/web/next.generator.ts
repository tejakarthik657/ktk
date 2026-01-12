import path from 'path';
import { KtkProject } from '../../types/ktk.types';
import { fsUtils } from '../../utils/fs';

export async function generateWeb(ctx: KtkProject): Promise<void> {
  const webRoot = path.join(ctx.root, 'apps/web');

  // Generate package.json
  const packageJson = {
    name: `${ctx.name}-web`,
    version: '0.1.0',
    private: true,
    scripts: {
      dev: 'next dev',
      build: 'next build',
      start: 'next start',
      lint: 'next lint'
    },
    dependencies: {
      'next': '^14.1.0',
      'react': '^18.2.0',
      'react-dom': '^18.2.0',
      '@rainbow-me/rainbowkit': '^2.0.0',
      'wagmi': '^2.5.0',
      'viem': '^2.7.0',
      '@tanstack/react-query': '^5.17.0',
      'axios': '^1.6.5'
    },
    devDependencies: {
      'typescript': '^5.3.3',
      '@types/node': '^20.11.5',
      '@types/react': '^18.2.48',
      '@types/react-dom': '^18.2.18',
      'autoprefixer': '^10.4.17',
      'postcss': '^8.4.33',
      'tailwindcss': '^3.4.1',
      'eslint': '^8.56.0',
      'eslint-config-next': '^14.1.0'
    }
  };

  await fsUtils.writeJSON(path.join(webRoot, 'package.json'), packageJson);

  // Generate tsconfig.json
  const tsConfig = {
    compilerOptions: {
      target: 'ES2020',
      lib: ['dom', 'dom.iterable', 'esnext'],
      allowJs: true,
      skipLibCheck: true,
      strict: true,
      noEmit: true,
      esModuleInterop: true,
      module: 'esnext',
      moduleResolution: 'bundler',
      resolveJsonModule: true,
      isolatedModules: true,
      jsx: 'preserve',
      incremental: true,
      plugins: [{ name: 'next' }],
      paths: {
        '@/*': ['./src/*']
      }
    },
    include: ['next-env.d.ts', '**/*.ts', '**/*.tsx', '.next/types/**/*.ts'],
    exclude: ['node_modules']
  };

  await fsUtils.writeJSON(path.join(webRoot, 'tsconfig.json'), tsConfig);

  // Generate Next.js config
  const nextConfig = `/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  webpack: (config) => {
    config.resolve.fallback = { fs: false, net: false, tls: false };
    return config;
  },
};

export default nextConfig;
`;

  await fsUtils.writeFile(path.join(webRoot, 'next.config.js'), nextConfig);

  // Generate Tailwind config
  const tailwindConfig = `/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}
`;

  await fsUtils.writeFile(path.join(webRoot, 'tailwind.config.js'), tailwindConfig);

  // Generate app structure
  await generateAppStructure(webRoot, ctx);
}

async function generateAppStructure(webRoot: string, ctx: KtkProject): Promise<void> {
  const srcRoot = path.join(webRoot, 'src');
  
  // Create directories
  await fsUtils.ensureDir(path.join(srcRoot, 'app'));
  await fsUtils.ensureDir(path.join(srcRoot, 'components'));
  await fsUtils.ensureDir(path.join(srcRoot, 'lib'));
  await fsUtils.ensureDir(path.join(srcRoot, 'hooks'));

  // Generate app/layout.tsx
  const layout = `import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Providers } from './providers';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: '${ctx.name} - AI Knowledge Base',
  description: 'Blockchain-verified AI Knowledge Base',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
`;

  await fsUtils.writeFile(path.join(srcRoot, 'app/layout.tsx'), layout);

  // Generate app/page.tsx
  const page = `'use client';

import { useState } from 'react';
import { useAccount } from 'wagmi';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { QueryInterface } from '@/components/QueryInterface';

export default function Home() {
  const { isConnected } = useAccount();

  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 text-white">
      <div className="container mx-auto px-4 py-8">
        <header className="flex justify-between items-center mb-12">
          <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-600">
            ${ctx.name}
          </h1>
          <ConnectButton />
        </header>

        {isConnected ? (
          <QueryInterface />
        ) : (
          <div className="text-center py-20">
            <h2 className="text-2xl mb-4">Connect your wallet to access the AI Knowledge Base</h2>
            <p className="text-gray-400">All interactions are verified on-chain</p>
          </div>
        )}
      </div>
    </main>
  );
}
`;

  await fsUtils.writeFile(path.join(srcRoot, 'app/page.tsx'), page);

  // Generate providers
  const providers = `'use client';

import '@rainbow-me/rainbowkit/styles.css';
import { getDefaultConfig, RainbowKitProvider } from '@rainbow-me/rainbowkit';
import { WagmiProvider } from 'wagmi';
import { sepolia } from 'wagmi/chains';
import { QueryClientProvider, QueryClient } from '@tanstack/react-query';

const config = getDefaultConfig({
  appName: '${ctx.name}',
  projectId: 'YOUR_PROJECT_ID',
  chains: [sepolia],
  ssr: true,
});

const queryClient = new QueryClient();

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <RainbowKitProvider>
          {children}
        </RainbowKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  );
}
`;

  await fsUtils.writeFile(path.join(srcRoot, 'app/providers.tsx'), providers);

  // Generate QueryInterface component
  const queryInterface = `'use client';

import { useState } from 'use';
import { useAccount } from 'wagmi';
import axios from 'axios';

export function QueryInterface() {
  const [query, setQuery] = useState('');
  const [response, setResponse] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const { address } = useAccount();

  const handleQuery = async () => {
    if (!query.trim()) return;

    setLoading(true);
    try {
      const result = await axios.post('http://localhost:4000/ai/query', {
        question: query,
      }, {
        headers: {
          'x-wallet-address': address,
        },
      });

      setResponse(result.data);
    } catch (error) {
      console.error('Query failed:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-gray-800 rounded-lg p-6 shadow-xl">
        <h2 className="text-2xl font-bold mb-4">Ask a Question</h2>
        
        <div className="mb-4">
          <textarea
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Enter your question..."
            className="w-full p-4 bg-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            rows={4}
          />
        </div>

        <button
          onClick={handleQuery}
          disabled={loading}
          className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 text-white font-bold py-3 px-6 rounded-lg transition-colors"
        >
          {loading ? 'Processing...' : 'Submit Query'}
        </button>

        {response && (
          <div className="mt-6 p-4 bg-gray-700 rounded-lg">
            <h3 className="font-bold mb-2">Response:</h3>
            <p className="mb-4">{response.answer}</p>
            
            {response.auditHash && (
              <div className="text-sm text-gray-400">
                <p>Audit Hash: <code className="bg-gray-800 px-2 py-1 rounded">{response.auditHash}</code></p>
                {response.onChainProof && (
                  <p className="mt-2">
                    Verified on-chain: 
                    <a 
                      href={\`https://sepolia.etherscan.io/tx/\${response.onChainProof}\`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-400 hover:underline ml-2"
                    >
                      View Transaction
                    </a>
                  </p>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
`;

  await fsUtils.writeFile(path.join(srcRoot, 'components/QueryInterface.tsx'), queryInterface);

  // Generate globals.css
  const globalsCss = `@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  --foreground-rgb: 255, 255, 255;
  --background-start-rgb: 17, 24, 39;
  --background-end-rgb: 31, 41, 55;
}

body {
  color: rgb(var(--foreground-rgb));
  background: linear-gradient(
      to bottom,
      transparent,
      rgb(var(--background-end-rgb))
    )
    rgb(var(--background-start-rgb));
}
`;

  await fsUtils.writeFile(path.join(srcRoot, 'app/globals.css'), globalsCss);

  // Generate .gitignore
  const gitignore = `# dependencies
/node_modules
/.pnp
.pnp.js

# testing
/coverage

# next.js
/.next/
/out/

# production
/build

# misc
.DS_Store
*.pem

# debug
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# local env files
.env*.local
.env

# vercel
.vercel

# typescript
*.tsbuildinfo
next-env.d.ts
`;

  await fsUtils.writeFile(path.join(webRoot, '.gitignore'), gitignore);
}
