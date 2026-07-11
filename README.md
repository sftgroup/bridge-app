# 0xAINet Bridge App

Cross-chain token bridge frontend — React 18 + wagmi v2 + viem v2 + Vite 5.

## Deployments
| Chain | Bridge | Verifier |
|-------|--------|----------|
| Sepolia | `0xc5Eb4513A1F8356dB41fD5124FC6297a753a7b20` | `0x5d7a742F8002C86e2bc934Fd98536AdB50b8b43E` |
| OxaChain L1 (19505) | `0xd43EbaAfd6Abc0370d41AE40E2A4D32F0385013c` | `0x8A6B4bB4474Feb9c6c7379b7e81c797e25F67b` |

## Tokens
| Token | Sepolia | OxaChain L1 |
|-------|---------|-------------|
| TUSDT | `0x87de450b5e725e76369f19791902BdAFcB3Ee9E4` | `0xE2A72afd24725e9d1A20A3584Ad7aA92558040c8` |
| TUSDC | `0x2ee794b36E8ED29D3D3c0dA67B7D783F17CDb443` | `0xCc4E7e4418dd97eB1e675EdDcDaF3e03eF3d23` |

## Dev
```bash
pnpm install
pnpm dev       # http://localhost:5173
pnpm build     # → dist/
```

## Frontend
- URL: http://43.156.50.6/bitbyte-v4/bridge-app/
- Stack: React 18 + wagmi v2 + viem v2 + Vite 5
- Features: Connect (injected), Approve, TransferTokens, Live chain events, TX history

## Docs
- `docs/0xAINET_BRIDGE_PROPOSAL.md` — Complete bridge project proposal
- `docs/BRIDGE_RESEARCH.md` — Competitor analysis
- `docs/BRIDGE_UX_RESEARCH.md` — UX research & strategies
- `docs/BRIDGE_DESIGN_SYSTEM.md` — Design system
