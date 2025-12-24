// Chain configurations for multi-chain support
export type ChainId = 'ethereum' | 'bsc' | 'solana';

export interface ChainConfig {
  id: ChainId;
  name: string;
  symbol: string;
  explorerUrl: string;
  explorerApiUrl: string;
  color: string;
  icon: string;
}

export const CHAINS: Record<ChainId, ChainConfig> = {
  ethereum: {
    id: 'ethereum',
    name: 'Ethereum',
    symbol: 'ETH',
    explorerUrl: 'https://etherscan.io',
    explorerApiUrl: 'https://api.etherscan.io/api',
    color: '#627EEA',
    icon: '⟠',
  },
  bsc: {
    id: 'bsc',
    name: 'BNB Chain',
    symbol: 'BNB',
    explorerUrl: 'https://bscscan.com',
    explorerApiUrl: 'https://api.bscscan.com/api',
    color: '#F3BA2F',
    icon: '⬡',
  },
  solana: {
    id: 'solana',
    name: 'Solana',
    symbol: 'SOL',
    explorerUrl: 'https://solscan.io',
    explorerApiUrl: 'https://public-api.solscan.io',
    color: '#9945FF',
    icon: '◎',
  },
};

export function detectChain(address: string): ChainId {
  // Solana addresses are base58 encoded, typically 32-44 chars
  if (/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(address)) {
    return 'solana';
  }
  // EVM addresses start with 0x and are 42 chars
  if (/^0x[a-fA-F0-9]{40}$/.test(address)) {
    // Default to ethereum, could be bsc too
    return 'ethereum';
  }
  return 'ethereum';
}

export function getExplorerLink(chain: ChainId, type: 'address' | 'tx' | 'token', value: string): string {
  const config = CHAINS[chain];
  const paths = {
    address: 'address',
    tx: 'tx',
    token: 'token',
  };
  return `${config.explorerUrl}/${paths[type]}/${value}`;
}
