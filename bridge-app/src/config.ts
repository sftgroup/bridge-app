// 0xAINet Bridge — Chain Configurations
// ==============================================

export interface ChainConfig {
  chainId: number
  name: string
  shortName: string
  rpcUrl: string
  bridgeAddress: `0x${string}`
  verifierAddress: `0x${string}`
  explorerUrl?: string
  tokens: Record<string, TokenConfig>
}

export interface TokenConfig {
  address: `0x${string}`
  symbol: string
  name: string
  decimals: number
  /** Mode 2 原生代币（两个链都有, lock/unlock） */
  isNative?: boolean
}

export interface BridgeMode {
  id: 1 | 2
  name: string
  desc: string
}

// ─── Bridge Modes ──────────────────────────────────
export const BRIDGE_MODES: Record<string, BridgeMode> = {
  WRAPPED: {
    id: 1,
    name: 'Mint Wrapped',
    desc: 'Attest token → Relayer creates wrapped token on destination chain → Mint',
  },
  NATIVE_LOCK: {
    id: 2,
    name: 'Native Lock/Unlock',
    desc: 'Lock native token on source chain → Relayer unlocks same token on destination',
  },
}

// ─── Sepolia ───────────────────────────────────────
const SEPOLIA_TOKENS: Record<string, TokenConfig> = {
  TUSDT: {
    address: '0x87dec5277dA56Bc843C76A1fFc26Fe5964Bee9e4',
    symbol: 'TUSDT',
    name: 'Test USDT',
    decimals: 9,
  },
  TUSDC: {
    address: '0x2ee732D4FF8f0DA0d5C82Ba0fFf674Df0e33b443',
    symbol: 'TUSDC',
    name: 'USD Coin',
    decimals: 8,
  },
}

// ─── OxaChain L1 ───────────────────────────────────
const L1_TOKENS: Record<string, TokenConfig> = {
  TUSDT: {
    address: '0xE2A72afd24725e9d1A20A3584Ad7aA92558040c8',
    symbol: 'TUSDT',
    name: 'Test USDT',
    decimals: 9,
  },
  TUSDC: {
    address: '0xCc4E7e4418dd97eB1e675EdDcDaF3e03eF3d23',
    symbol: 'TUSDC',
    name: 'USD Coin',
    decimals: 8,
  },
}

// ─── Chain Definitions ─────────────────────────────
export const CHAINS: Record<string, ChainConfig> = {
  SEPOLIA: {
    chainId: 11155111,
    name: 'Sepolia Testnet',
    shortName: 'Sepolia',
    rpcUrl: import.meta.env.VITE_SEPOLIA_RPC || 'https://sepolia.drpc.org',
    bridgeAddress: '0xc5Eb4513A1F8356dB41fD5124FC6297a753a7b20',
    verifierAddress: '0x5d7a742F8002C86e2bc934Fd98536AdB50b8b43E',
    explorerUrl: 'https://sepolia.etherscan.io',
    tokens: SEPOLIA_TOKENS,
  },
  L1: {
    chainId: 19505,
    name: 'OxaChain L1',
    shortName: 'L1',
    rpcUrl: import.meta.env.VITE_L1_RPC || 'http://43.156.99.215:18545',
    bridgeAddress: '0xd43EbaAfd6Abc0370d41AE40E2A4D32F0385013c',
    verifierAddress: '0x8A6B4bB4474Feb9c6c7379b7e81c797e25F67b',
    explorerUrl: undefined,
    tokens: L1_TOKENS,
  },
  BSC_TESTNET: {
    chainId: 97,
    name: 'BSC Testnet',
    shortName: 'BSC',
    rpcUrl: import.meta.env.VITE_BSC_RPC || 'https://data-seed-prebsc-1-s1.binance.org:8545',
    bridgeAddress: import.meta.env.VITE_BSC_BRIDGE_ADDRESS as `0x${string}` || '0x0000000000000000000000000000000000000000',
    verifierAddress: import.meta.env.VITE_BSC_VERIFIER_ADDRESS as `0x${string}` || '0x0000000000000000000000000000000000000000',
    explorerUrl: 'https://testnet.bscscan.com',
    tokens: {}, // 待部署
  },
}

// Source chains (where user can send FROM)
export const SOURCE_CHAINS = ['SEPOLIA', 'L1'] as const
export type SourceChainKey = typeof SOURCE_CHAINS[number]

// Destination chains filtered by source
export function getDestinationChains(sourceKey: SourceChainKey): Array<{ key: string; chain: ChainConfig }> {
  return Object.entries(CHAINS)
    .filter(([k]) => k !== sourceKey)
    .map(([k, c]) => ({ key: k, chain: c }))
}

// Get token mode based on whether both chains have the same token
export function getBridgeMode(tokenKey: string, sourceKey: string, destKey: string): BridgeMode {
  const srcToken = CHAINS[sourceKey]?.tokens[tokenKey]
  const destToken = CHAINS[destKey]?.tokens[tokenKey]
  if (srcToken && destToken) return BRIDGE_MODES.NATIVE_LOCK
  return BRIDGE_MODES.WRAPPED
}

// ─── ABI ────────────────────────────────────────────
import { parseAbi } from 'viem'

export const BRIDGE_ABI = parseAbi([
  'function attestToken(address tokenAddress) returns (uint64)',
  'function createWrapped(address tokenAddress, uint16 tokenChain) returns (address)',
  'function transferTokens(address token, uint256 amount, uint16 recipientChain, bytes32 recipient, uint32 nonce) returns (uint64)',
  'function completeTransfer((uint8 payloadID, uint256 amount, bytes32 tokenAddress, uint16 tokenChain, bytes32 to, uint16 toChain, uint256 fee, uint64 sequence) transfer, bytes[] signatures)',
  'function isTransferCompleted(uint64 sequence) view returns (bool)',
  'function bridgeChainId() view returns (uint16)',
  'function bridgeVerifier() view returns (address)',
  'function bridgePaused() view returns (bool)',
  'function isWrappedAsset(address) view returns (bool)',
  'event LogTransfer(uint16 indexed tokenChain, bytes32 indexed tokenAddress, uint256 amount, uint16 recipientChain, bytes32 recipient, uint256 fee, uint64 sequence)',
  'event TransferRedeemed(uint16 emitterChainId, bytes32 emitterAddress, uint64 sequence)',
])

export const ERC20_ABI = parseAbi([
  'function approve(address spender, uint256 amount) returns (bool)',
  'function allowance(address owner, address spender) view returns (uint256)',
  'function balanceOf(address account) view returns (uint256)',
  'function decimals() view returns (uint8)',
  'function symbol() view returns (string)',
  'function name() view returns (string)',
])

// ─── Wrapped Tokens (Mode 1) ────────────────────────
// Deployed wrapped tokens from attestToken
export const WRAPPED_TOKENS: Record<string, Record<string, { address: `0x${string}`; symbol: string; originalChain: string }>> = {
  // Sepolia-wrapped versions of L1 tokens
  SEPOLIA: {
    WTUSDT: {
      address: '0xe86bF8e2402713c4cd3eBa36852DE0DFa172cB7',
      symbol: 'WTUSDT',
      originalChain: 'L1', // Wrapped from L1
    },
  },
  // L1-wrapped versions of Sepolia tokens
  L1: {
    WTUSDT: {
      address: '0x54CBb843f1796DFBF45E0Cc6Cbc9343F29D687E',
      symbol: 'WTUSDT',
      originalChain: 'Sepolia', // Wrapped from Sepolia
    },
  },
}
