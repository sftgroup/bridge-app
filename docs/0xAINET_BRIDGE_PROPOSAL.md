# 0xAINet Bridge — 完整技术方案 v2.0

> 自建跨链桥协议 · Lock/Mint 原生桥 · 中心化中继器多签 · 0 费率生态资产

---

## 修订记录

| 版本 | 日期 | 修订内容 | 作者 |
|------|------|----------|------|
| v1.0 | 2026-06-26 | 初稿 | PM |
| v1.1 | 2026-07-02 | V1 裁剪：验证者网络→中继器多签 | 架构师(Team5) |
| **v2.0** | **2026-07-11** | **技术方案定稿：Fork Wormhole→ECDSA多签** | **架构师(Team3)** |

---

## 一、产品概述

### 1.1 为什么自建桥

当前 0xAINet 生态多条产品线都需要跨链能力，但全部依赖外部方案：

| 产品 | 跨链需求 | 现状 |
|------|----------|------|
| PocketX | 钱包内跨链 Swap | 依赖 OKX DEX 聚合 |
| Ceres Rewards | 空投跨链分发 | 无方案 |
| Expander | 多链电商结算 | 仅单链 |
| CWallet | 充提币跨链归集 | 无方案 |

**核心矛盾：生态有 8 条链在跑，资产移动全靠外部桥。**

### 1.2 为什么不用 LayerZero / Wormhole

| 维度 | 用第三方桥 | 自建桥 |
|------|-----------|--------|
| 费率 | 收桥接费 (~0.05%-0.1%) | **0 费率**（仅 Gas） |
| 控制权 | 依赖外部验证者 | **自己部署中继器** |
| 代币 | 用别人的 gas token | **生态代币**付 gas / 0 费率 |
| 资产发行 | 不支持自定义铸币参数 | **Lock ↔ Mint** 完全可控 |
| 营收 | 钱给别人 | 自己的桥，0 费率 |

---

## 二、技术方案总览

### 2.1 一句话总结

**Fork Wormhole Token Bridge（Apache 2.0），删除 Guardian 验证者网络，替换为 ECDSA 中心化中继器多签。**

### 2.2 为什么选 Wormhole

| 维度 | Wormhole Fork | ChainBridge Fork | 自研 |
|------|--------------|-----------------|------|
| **合约改动量** | 删 500 行 / 新增 280 行 | 几乎重写 | 全量新写 |
| **中继器 Gas** | 单笔 80K | N×50K（多中继投票） | 需设计 |
| **审计基础** | $40B+ 生产验证，多轮审计 | 已归档 | 零 |
| **许可证** | Apache 2.0 商用友好 | LGPL-3.0 Copyleft | — |
| **成熟度** | 7 条 EVM + Solana + Sui | 已停维护 | — |
| **最终规模** | ~1,280 行 | 需全量重写 | 1500+ 行 |

---

## 三、产品架构

### 3.1 系统全景

```
┌─────────────────────────────────────────────────────────┐
│                    0xAINet Bridge                       │
├─────────────────────────────────────────────────────────┤
│  ┌──────────────────────────────────────┐              │
│  │           Bridge SDK                │              │
│  │       @0xainet/bridge-sdk           │              │
│  │    C 端统一入口 · 自动路由          │              │
│  └──────────────────┬───────────────────┘              │
│                     │                                   │
│  ┌──────────────────┴───────────────────┐              │
│  │          Relayer Network              │              │
│  │  测试网 1 实例 · 生产 2-3 实例 ECDSA 多签  │              │
│  │  事件监听 → 签名 → Submit            │              │
│  └──────────────────┬────────────────────┘              │
│         │                                               │
│  ┌──────┴──────────────┬──────────────────────┐         │
│  │  Ethereum Bridge    │  BSC Bridge          │  ...    │
│  │  Lock/Mint/Unlock   │  Lock/Mint/Unlock    │         │
│  │  MultisigVerifier   │  MultisigVerifier    │         │
│  └─────────────────────┴──────────────────────┘         │
└─────────────────────────────────────────────────────────┘

    用户请求 → SDK 自动路由
    ├── 生态代币 / 大额(>$10k) / B端 → 自建桥（0 费率）
    └── C 端小额兑换 → OKX DEX 聚合（最优价格）
```

### 3.2 协议模型：Lock + Mint

```
源链                          目标链
─────                        ─────
用户锁定 USDT ──→ 🔒         中继器签名 ──→ 🪙 铸造 wUSDT
  ↓
资产留在桥上                  用户在目标链拿到包装资产

反向：
目标链                          源链
─────                          ─────
用户销毁 wUSDT ──→ 🔥         中继器签名 ──→ 🔓 释放原始 USDT
```

---

## 四、合约架构（Fork Wormhole）

### 4.1 核心改动：Guardian → ECDSA 多签

这是最关键的改动。Wormhole 用 19 个 Guardian 外部签名，我们用 2-3 个中心化中继器 ECDSA 多签替代。

```
Wormhole 原版:
  transferTokens → wormhole.publishMessage → 19 Guardians 签名 → VAA
  completeTransfer(encodedVm) → wormhole.parseAndVerifyVM → 验证 Guardian 签名

0xAINet Fork:
  transferTokens → emit LogTransfer → Relayer 监听
  completeTransfer(payload, signatures[]) → MultisigVerifier.verifyMessage → 铸造
```

### 4.2 合约清单

| 文件 | 行数 | 说明 |
|------|------|------|
| `Bridge.sol` | ~500 | Fork + 删改：transferTokens / completeTransfer |
| `BridgeGetters.sol` | ~50 | 简化只读查询 |
| `BridgeSetters.sol` | ~50 | 简化写入 |
| `BridgeState.sol` | ~40 | 存储 layout（去 fork/pauser 字段） |
| `BridgeStructs.sol` | ~60 | Transfer 数据结构 |
| **`MultisigVerifier.sol`** | **~80** | **★ 新增：ECDSA M-of-N 多签验证** |
| `WrappedToken.sol` | ~30 | 简化 ERC20PresetMinterPauser |
| `ITokenBridge.sol` | ~80 | 接口定义 |
| **合计** | **~890** | |

### 4.3 删除的内容

| 模块 | 删除原因 |
|------|---------|
| `BridgeGovernance.sol` (250行) | 不需要 Wormhole Gov Chain |
| 所有 WETH 逻辑 (~80行) | V1 先做 ERC20 |
| Payload3 TransferWithPayload (~60行) | V2 扩展 |
| `BridgeShutdown.sol` / `BridgeSetup.sol` / `BridgePauserStorage.sol` | 简化 |
| `TokenImplementation.sol` (351行) | 代替为 OZ ERC20PresetMinterPauser |
| Pause / Fork / Upgrade 治理 | 简化为 Ownable |

### 4.4 核心接口

```solidity
// === 发送端 ===
function transferTokens(
    address token,           // 源链 token 地址
    uint256 amount,          // 金额
    uint16 recipientChain,   // 目标链 ID
    bytes32 recipient,       // 目标链地址（bytes32 格式）
    uint32 nonce             // 防重放 nonce
) external returns (uint64 sequence);

// === 接收端（中继器调用）===
function completeTransfer(
    bytes calldata encodedPayload,   // ABI 编码的 Transfer 结构
    bytes[] calldata signatures      // M-of-N 多签
) external;

// === 资产管理 ===
function attestToken(address token) external returns (uint64);
function createWrapped(bytes32 attestHash, bytes[] calldata sigs) external returns (address);
```

### 4.5 MultisigVerifier 设计

```solidity
contract MultisigVerifier is Ownable {
    address[] public signers;
    uint256 public threshold;  // M of N
    
    // 验证 M-of-N 签名
    function verifyMessage(bytes32 hash, bytes[] calldata sigs) 
        external view returns (bool);
    
    // 管理员操作
    function setSigners(address[] calldata newSigners, uint256 newThreshold) 
        external onlyOwner;
}
```

**安全模型**：测试网 1 台中继器单签即刻放行（快速迭代）。生产环境 3 台中继器，≥2 台签名放行。单台中继器被攻破无法作恶。

---

## 五、中继器设计

### 5.1 架构

```
┌──────────────────────────────────────┐
│      Relayer (Node.js · 测试网单签)    │
│                                      │
│  ┌────────┐  ┌────────┐  ┌────────┐ │
│  │Listener│  │Signer  │  │Submitter│ │
│  │监听源链│  │本地签名│  │提交目标│ │
│  │事件    │  │+ 收集  │  │链交易  │ │
│  └───┬────┘  └───┬────┘  └───┬────┘ │
│      │           │            │      │
│      └───────────┴────────────┘      │
│                  │                   │
│           ┌──────┴──────┐            │
│           │  SQLite DB  │            │
│           │  跨链状态   │            │
│           └─────────────┘            │
└──────────────────────────────────────┘
```

### 5.2 流程

```
1. Listener 监听所有链的 Bridge.LogTransfer 事件
2. 写入 SQLite: {sequence, payload, chainId, status: 'pending'}
3. Signer 从 DB 取 pending 事件 → 本地签名 → 存入 sigs 表
4. 其他 Relayer 实例也各自签名
5. 签名聚合：任何实例检测到 ≥threshold 签名 → 状态变 'ready'
6. Submitter 取 ready 事件 → 调 completeTransfer(payload, sigs)
7. 确认 → 状态变 'completed'
```

### 5.3 SigHash 协议

```
messageHash = keccak256(
    abi.encodePacked(
        sourceChainId,     // uint16
        sequence,          // uint64
        encodedPayload     // bytes (Transfer ABI 编码)
    )
)
```

---

## 六、SDK 设计

### 6.1 定位

**给第三方应用用的 SDK** — 项目方 `npm install @0xainet/bridge-sdk` 就能快速集成跨链桥能力，一行代码接入，SDK 自动处理路由、签名、Gas。

### 6.2 接入方式

```typescript
// 任何第三方应用，一行接入
import { BridgeSDK } from '@0xainet/bridge-sdk';

const bridge = new BridgeSDK({ signer: walletClient });

// 用户触发跨链
const tx = await bridge.transfer({
  fromChain: 'Ethereum',
  toChain: 'BSC',
  token: 'USDT',
  amount: '1000',
  recipient: '0xRecipientOnBSC',
});

tx.on('progress', (step) => {
  // { stage: 'locking', txHash: '0x...' }
  // { stage: 'minting', txHash: '0x...' }
  // { stage: 'completed' }
});
```

### 6.3 集成场景

| 应用 | 集成方式 | 场景 |
|------|---------|------|
| PocketX 钱包 | SDK → `BridgeSDK` | 钱包内一键跨链 |
| Ceres Rewards | SDK → `BridgeSDK` | 空投跨链分发 |
| Expander | SDK → `BridgeSDK` | 多链电商结算 |
| CWallet | SDK → `BridgeSDK` | 充提币跨链归集 |
| **任意第三方** | `npm install @0xainet/bridge-sdk` | 快速集成跨链 |

### 6.4 路由逻辑

SDK 内部自动决策，第三方无需关心：

| 场景 | 路由 | 费率 |
|------|------|------|
| 0x 生态代币 | → 自建桥 | 0% |
| 大额 (≥ ,000) | → 自建桥 | 0% |
| C 端小额兑换 | → OKX DEX 比价 | 聚合最优 |

---

## 七、安全设计

| 层面 | 措施 |
|------|------|
| **中继器** | 测试网 1 台单签 · 生产 2-3 台 ECDSA 多签 · 私钥存 .env |
| **合约** | M-of-N 多签验证、防重放（sequence 递增）、Owner 多签钱包 |
| **资产** | 白名单注册制、新代币管理员审核 |
| **运维** | 每条链桥合约余额自动对账、异常告警 |
| **紧急** | `emergencyStop()` 全局暂停转账 |

---

## 九、开发路线图

| 阶段 | 内容 | 工期 | 产出 |
|------|------|------|------|
| **M1** | Fork Wormhole → 删减 → ECDSA 多签合约 | 2 周 | 合约仓库 + 单元测试 |
| **M2** | 中继器开发 + 3 链部署 | 3 周 | Relayer + 合约部署 |
| **M3** | SDK + OKX 路由融合 | 2 周 | SDK |
| **M4** | 安全审计 + 测试网集成 | 2 周 | 审计报告 |

**总工期：9 周**

---

## 十、技术对比速查

| | Wormhole 原版 | 0xAINet Fork |
|---|---|---|
| 签名验证 | 19 Guardian 外部共识 | 2-3 ECDSA 多签 |
| 治理 | Gov Chain VAA | Owner (可升级多签) |
| Wrapped Token | BeaconProxy CREATE2 | OZ ERC20PresetMinterPauser |
| 费用 | Message fee + arbiter | 0 费率（仅 Gas） |
| ETH 支持 | ✅ wrapAndTransferETH | ❌ V2 加 |
| 合约规模 | ~1,500 行 | ~890 行 |
| Relayer Gas | ~80K | ~80K |
| 许可 | Apache 2.0 | Apache 2.0 |

---

## 十一、需要决策的问题

| # | 问题 | 选项 | 建议 |
|---|------|------|------|
| 1 | 中继器数量 | 测试网 1 台 / 生产 2-3 台 | **测试网 1 台单签（已定）· 生产 3 台 2/3** |
| 2 | 目标用户 | C 端 / B 端 | **C 端（已定）**，不做 B 端多租户 |
| 3 | 中继器语言 | Node.js / Go / Rust | **Node.js**（复用生态 TS 代码） |
| 4 | 首批链 | ETH/BSC/Polygon | **Sepolia + BSC Testnet** 起步 |
| 5 | V1 是否支持 ETH | 支持 / 跳过 | **跳过**，V1 只做 ERC20 |
| 6 | 中继器部署 | 复用现有 / 独立 VPS | **复用 bitbyte-v4 服务器** |
| 7 | 合约仓库 | 独立仓库 / monorepo | **独立仓库 `0xainet-bridge`** |

---

*方案定稿：2026-07-11 | 架构师(Team3) | 基于 Wormhole Token Bridge (Apache 2.0)*
*技术调研参考：`docs/BRIDGE_RESEARCH.md`*
