# 0xAINet Bridge — 部署文档 (DEPLOYMENT.md)

> 最后更新: 2026-07-11 19:09 CST

---

## 1. 概述

| 项目 | 值 |
|------|-----|
| 产品 | 0xAINet Bridge |
| 架构 | Fork Wormhole Token Bridge + ECDSA Relayer |
| 模式 | Mode 1: Attest+Mint Wrapped / Mode 2: Native Lock/Unlock |
| 状态 | Testnet v1 (双向跨链已工作) |
| GitHub | https://github.com/sftgroup/bridge-app |
| 代码仓库 (MCP) | `bridge-app` (commit `7772076`) |
| 合约仓库 | https://github.com/sftgroup/0xainet-bridge (private) |

---

## 2. 服务器

| 用途 | IP | SSH |
|------|-----|-----|
| 前端 + 后端 | 43.156.50.6 | `sshpass -p 'Asdf1234!' ssh ubuntu@43.156.50.6` |
| OxaChain L1 RPC | 43.156.99.215:18545 | Chain ID 19505 |
| Git MCP | 43.156.46.187:3082 | — |

---

## 3. 合约地址

### 3.1 Sepolia Testnet (Chain 11155111)

| 合约 | 地址 | 部署 TX | 备注 |
|------|------|---------|------|
| Bridge v2 | `0xc5Eb4513A1F8356dB41fD5124FC6297a753a7b20` | — | 已初始化 |
| MultisigVerifier | `0x5d7a742F8002C86e2bc934Fd98536AdB50b8b43E` | — | 1-of-1 ECDSA |
| Relayer | `0xA13FA97AfCbD4ccB30CfF81F1e59727d25c9c74d` | — | `evm_sendRaw` 更新于 17:31 |
| TUSDT (Native, 9d) | `0x87dec5277dA56Bc843C76A1fFc26Fe5964Bee9e4` | — | |
| TUSDC (Native, 8d) | `0x2ee732D4FF8f0DA0d5C82Ba0fFf674Df0e33b443` | — | |
| WTUSDT (Wrapped from L1) | `0xe86bF8e2402713c4cd3eBa36852DE0DFa172cB7` | — | attestToken seq 3 |

### 3.2 OxaChain L1 Mainnet (Chain 19505)

| 合约 | 地址 | 部署 TX | 备注 |
|------|------|---------|------|
| Bridge v2 | `0xd43EbaAfd6Abc0370d41AE40E2A4D32F0385013c` | `0xf85f...17ce` | initialize TX: `0x4932...8e8c` |
| MultisigVerifier | `0x8A6B4bB4474Feb9c6c7379b7e81c797e25F67b` | `0x2136...5434` | threshold=1 |
| Relayer | `0x90F8bf6A479f320ead074411a4B0e7944Ea8c9C1` | — | 1-of-1 ECDSA |
| TUSDT (Native, 9d) | `0xE2A72afd24725e9d1A20A3584Ad7aA92558040c8` | — | |
| TUSDC (Native, 8d) | `0xCc4E7e4418dd97eB1e675EdDcDaF3e03eF3d23` | — | |
| WTUSDT (Wrapped from Sepolia) | `0x54CBb843f1796DFBF45E0Cc6Cbc9343F29D687E` | — | |

### 3.3 Relayer 私钥

| 链 | Relayer 地址 | 私钥 |
|----|-------------|------|
| Sepolia | `0xA13FA97AfCbD4ccB30CfF81F1e59727d25c9c74d` | `0x05b2...27da` (同 deployer) |
| L1 | `0x90F8bf6A479f320ead074411a4B0e7944Ea8c9C1` | `0x4f3e...b23b1d` |

---

## 4. 前端部署

### 4.1 部署路径

| 页面 | 服务器路径 | URL |
|------|-----------|-----|
| Landing Page | `/var/www/bitbyte-v4/bridge-app/index.html` | http://43.156.50.6/bitbyte-v4/bridge-app/ |
| Bridge App (SPA) | `/var/www/bitbyte-v4/bridge-app/app/` | http://43.156.50.6/bitbyte-v4/bridge-app/app/ |

### 4.2 Nginx 配置

```
/etc/nginx/sites-available/bitbyte-v4
→ location /bitbyte-v4/ → alias /var/www/bitbyte-v4/
```

### 4.3 技术栈

| 层 | 技术 |
|----|------|
| 框架 | React 18.3.1 |
| Web3 | wagmi v2.19 + viem v2.55 |
| 构建 | Vite 5.4 |
| 包管理 | pnpm 10.33.4 |
| Node.js | v22.23.0 |
| 钱包 | injected (MetaMask) |

### 4.4 构建命令

```bash
cd /home/ubuntu/bitbyte-v4/bridge-app
rm -rf dist
pnpm exec vite build

# 部署
sshpass -p 'Asdf1234!' ssh ubuntu@43.156.50.6 'sudo rm -rf /var/www/bitbyte-v4/bridge-app && sudo mkdir -p /var/www/bitbyte-v4/bridge-app/app && sudo chown -R ubuntu:ubuntu /var/www/bitbyte-v4/bridge-app'
sshpass -p 'Asdf1234!' scp /home/ubuntu/bitbyte-v4/bridge-landing.html ubuntu@43.156.50.6:/var/www/bitbyte-v4/bridge-app/index.html
sshpass -p 'Asdf1234!' scp -r /home/ubuntu/bitbyte-v4/bridge-app/dist/* ubuntu@43.156.50.6:/var/www/bitbyte-v4/bridge-app/app/
sshpass -p 'Asdf1234!' ssh ubuntu@43.156.50.6 'sudo chown -R www-data:www-data /var/www/bitbyte-v4/bridge-app'
```

### 4.5 环境变量

| 变量 | 用途 | 默认值 |
|------|------|--------|
| `VITE_SEPOLIA_RPC` | Sepolia RPC URL | `https://sepolia.drpc.org` |
| `VITE_L1_RPC` | L1 RPC URL | `http://43.156.99.215:18545` |
| `VITE_BSC_RPC` | BSC Testnet RPC | （待部署） |
| `VITE_BSC_BRIDGE_ADDRESS` | BSC Bridge 地址 | （待部署） |
| `VITE_BSC_VERIFIER_ADDRESS` | BSC Verifier 地址 | （待部署） |

---

## 5. 已验证的跨链交易

| 方向 | 金额 | Token | 模式 | completeTransfer TX | 状态 |
|------|------|-------|------|---------------------|------|
| Sepolia → L1 | 1000 TUSDT | WTUSDT | Mode 1 (Wrapped) | `0xa90d...5a57` | ✅ |
| L1 → Sepolia | 500 TUSDT | WTUSDT | Mode 1 (Wrapped) | `0x20fb...e7fd` | ✅ |
| L1 → L1 (同链) | 100 TUSDC | TUSDC | Mode 2 (Native Lock/Unlock) | `0x4a2e...2a19` | ✅ (验证 native unlock) |

---

## 6. 跨链验证流程

### 6.1 Mode 1: Attest + Mint Wrapped (L1 → Sepolia)

```bash
# 1. L1 部署 Bridge + Verifier
forge script Deploy --broadcast --rpc-url http://43.156.99.215:18545

# 2. L1 Bridge initialize(19505, verifier)
cast send BRIDGE "initialize(uint16,address)" 19505 VERIFIER --rpc-url ...

# 3. L1 上 attestToken (让 L1 注册原生代币)
cast send BRIDGE "attestToken(address)" 0xE2A72afd24725e9d1A20A3584Ad7aA92558040c8 --rpc-url ...

# 4. Sepolia 侧：Verifier 更新 relayer 为 0xA13F
#    (如果 verifier relayer 仍是旧地址)
cast send VERIFIER "updateRelayers(address[],uint256)" "[0xA13F...]" 1 --rpc-url ...

# 5. L1 用户调用 transferTokens → relayer 监听到 LogTransfer
# 6. Relayer 调用 completeTransfer — 在 Sepolia 上创建 WrappedToken + mint
```

### 6.2 Mode 2: Native Lock/Unlock

```bash
# 条件：两个链都有相同代币（如 TUSDC 在 Sepolia + L1 都有原生部署）
# 1. 用户调用 transferTokens 锁定代币
# 2. Relayer 监听到 LogTransfer
# 3. Relayer 调用 completeTransfer → 目标链 unlock 等量代币（不创建 wrapped）
```

### 6.3 ECDSA 签名

```javascript
// ⚠️ 使用原始 ecrecover — 不添加 eth_sign 前缀
const ethers = require('ethers');
const signingKey = new ethers.SigningKey(PRIVATE_KEY);
const digest = ethers.keccak256(abi.encode(...)); // 从合约获取的 digest
const sig = signingKey.sign(digest);
// sig.r, sig.s, sig.v
```

---

## 7. 中继器配置

### 7.1 配置

| 参数 | Sepolia | L1 |
|------|---------|-----|
| Bridge | `0xc5Eb...7b20` | `0xd43E...013c` |
| RPC | `https://sepolia.drpc.org` | `http://43.156.99.215:18545` |
| Relayer Key | `0x05b2...27da` | `0x4f3e...b23b1d` |
| Start Block | 部署后区块 | 部署后区块 |

### 7.2 中继器启动

```bash
cd /tmp/0xainet-bridge-relayer
node src/index.js
```

⚠️ 当前状态：中继器未作为 systemd 服务运行（手动签名）。

---

## 8. 已知问题

| 问题 | 状态 |
|------|------|
| Relayer 不是持久服务（需手动签名） | 待做：cron/systemd 自动化 |
| BSC Testnet 合约未部署 | 待做 |
| 2-of-3 Multisig 未升级 | 待做（当前 1-of-1） |
| 前端 L1 链不支持 wagmi publicClient（非标准链） | 需加 custom chain config |
| build MCP 需 GitHub 仓库存在才能调用 | 已创建 bridge-app，可用于 build_npm |
| 服务器 2GB RAM — npm 会 OOM | 必须用 pnpm |

---

## 9. 下一步

1. ~~双向跨链 UI~~ ✅ (2026-07-11)
2. ~~Landing Page~~ ✅ (2026-07-11)
3. Relayer 自动化 (systemd service)
4. BSC Testnet 第三链部署
5. 2-of-3 ECDSA Multisig 升级
6. Build MCP 集成
7. 生产环境审计

---

## 变更记录

| 日期 | 变更 |
|------|------|
| 2026-07-11 16:11 | L1 合约部署 |
| 2026-07-11 16:36 | L1 Bridge initialized (chainId=19505) |
| 2026-07-11 17:xx | Sepolia↔L1 双向 Mode 1 验证通过 |
| 2026-07-11 17:xx | Mode 2 native lock/unlock 同链验证通过 |
| 2026-07-11 17:xx | Sepolia Verifier relayer 更新为 0xA13F |
| 2026-07-11 17:42 | wagmi 前端首次部署 |
| 2026-07-11 17:55 | VERIFIER_ADDRESS import 修复 |
| 2026-07-11 18:01 | v3 原型 UI 对齐 |
| 2026-07-11 19:08 | 双向切换 + 双模式 + Landing Page |
