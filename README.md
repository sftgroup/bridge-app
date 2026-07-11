# 0xAINet Bridge

Cross-chain token bridge — Fork Wormhole Token Bridge + ECDSA multisig relayer.

## Deployments
| Chain | Chain ID | Bridge | Verifier |
|-------|----------|--------|----------|
| Sepolia | 11155111 | `0xc5Eb...7b20` | `0x5d7a...b43E` |
| OxaChain L1 | 19505 | `0xd43E...013c` | `0x8A6B...F67b` |

## URLs
- **Landing Page**: http://43.156.50.6/bitbyte-v4/bridge-app/
- **Bridge App**: http://43.156.50.6/bitbyte-v4/bridge-app/app/

## Two Bridge Modes
| Mode | Name | When | Flow |
|------|------|------|------|
| 1 | Attest + Mint Wrapped | Dest chain has no token | attestToken → createWrapped → mint |
| 2 | Native Lock/Unlock | Both chains have same token | lock on source → unlock on dest |

## Tokens
| Symbol | Sepolia | L1 (19505) |
|--------|---------|------------|
| TUSDT (9d) | `0x87de...e9E4` | `0xE2A7...40c8` |
| TUSDC (8d) | `0x2ee7...b443` | `0xCc4E...3d23` |

## Dev
```bash
pnpm install
pnpm dev       # http://localhost:5173
pnpm build     # → dist/
```

## Stack
- React 18 + wagmi v2 + viem v2 + Vite 5
- Injected wallet (MetaMask)
- wagmi watchContractEvent for live chain monitoring

## Docs
- `docs/0xAINET_BRIDGE_PROPOSAL.md` — Complete project proposal
- `docs/BRIDGE_RESEARCH.md` — Competitor analysis (4 bridges)
- `docs/BRIDGE_UX_RESEARCH.md` — 29/37 UX strategies adopted
- `docs/BRIDGE_DESIGN_SYSTEM.md` — Interstellar Orange design system
