// 0xAINet Bridge Contract Addresses — Sepolia Testnet
export const BRIDGE_ADDRESS = '0xc5Eb4513A1F8356dB41fD5124FC6297a753a7b20' as const
export const VERIFIER_ADDRESS = '0x5d7a742F8002C86e2bc934Fd98536AdB50b8b43E' as const

// Supported tokens
export const TOKENS = {
  TUSDT: {
    address: '0x87dec5277dA56Bc843C76A1fFc26Fe5964Bee9e4' as const,
    symbol: 'TUSDT',
    name: 'Test USDT',
    decimals: 9,
  },
  TUSDC: {
    address: '0x2ee732D4FF8f0DA0d5C82Ba0fFf674Df0e33b443' as const,
    symbol: 'TUSDC',
    name: 'USD Coin',
    decimals: 8,
  },
} as const

// Destination chains
export const CHAINS = {
  OXACHAIN_L1: {
    chainId: 19505,
    name: 'OxaChain L1',
  },
  BSC_TESTNET: {
    chainId: 97,
    name: 'BSC Testnet',
  },
} as const

import { parseAbi } from 'viem'

export const BRIDGE_ABI = parseAbi([
  'function attestToken(address tokenAddress) returns (uint64)',
  'function transferTokens(address token, uint256 amount, uint16 recipientChain, bytes32 recipient, uint32 nonce) returns (uint64)',
  'function completeTransfer((uint8 payloadID, uint256 amount, bytes32 tokenAddress, uint16 tokenChain, bytes32 to, uint16 toChain, uint256 fee, uint64 sequence) transfer, bytes[] signatures)',
  'function isTransferCompleted(uint64 sequence) view returns (bool)',
  'event LogTransfer(uint16 indexed tokenChain, bytes32 indexed tokenAddress, uint256 amount, uint16 recipientChain, bytes32 recipient, uint256 fee, uint64 sequence)',
])

export const ERC20_ABI = parseAbi([
  'function approve(address spender, uint256 amount) returns (bool)',
  'function decimals() view returns (uint8)',
  'function balanceOf(address account) view returns (uint256)',
  'function symbol() view returns (string)',
])
