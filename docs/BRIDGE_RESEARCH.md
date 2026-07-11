# 跨链桥核心合约层研究 — Wormhole vs ChainBridge

> 目标：分析两个开源跨链桥的核心合约，提取可复用于自建桥的最小化改动方案。

---

## 一、Wormhole Token Bridge 合约结构

### 1.1 文件组成

| 文件 | 行数 | 职责 |
|------|------|------|
| `Bridge.sol` | 869 | **核心逻辑** — transfer/complete/parse/encode |
| `BridgeGovernance.sol` | 250 | 治理 — registerChain/upgrade/recoverChainId/pauser |
| `BridgeGetters.sol` | 90 | 只读 getter |
| `BridgeSetters.sol` | 83 | 内部写 setter |
| `BridgeState.sol` | 62 | 存储 layout 定义 |
| `BridgeStructs.sol` | 112 | 数据结构 (Transfer/AssetMeta/RegisterChain...) |
| `BridgeImplementation.sol` | 37 | 初始化和 upgrade proxy |
| `BridgeSetup.sol` | 44 | 部署初始化 |
| `BridgeShutdown.sol` | 36 | 紧急关闭（替换实现，禁用所有转账） |
| `TokenImplementation.sol` | 351 | 跨链 wrapped token (ERC20 + EIP712 + permit) |
| `Token.sol` / `TokenState.sol` | 74 | Beacon Proxy + Token 状态 |
| **合计（核心）** | **~1,500** | bridge 合约不含 token |

### 1.2 继承链与依赖

```
BridgeImplementation (37 loc)
  └─ Bridge (869 loc) ← ★ 核心
       ├─ BridgeGovernance (250 loc)
       │    └─ BridgeGetters (90 loc)
       │         └─ BridgeState (62 loc)
       ├─ BridgeSetters (83 loc)
       ├─ BridgeStructs (112 loc)
       └─ ReentrancyGuard (OZ)
```

**最硬的外部依赖**：`IWormhole` 接口 — 提供 `parseAndVerifyVM()` 进行 Guardian 签名验证。Bridge 合约通过此接口验证所有跨链消息的合法性。

### 1.3 核心函数签名与逻辑

#### 1.3.1 发送端（Lock/Burn 路径）

```solidity
// ★ 核心：ERC20 跨链转账
transferTokens(
    address token,      // 源链 token 地址
    uint256 amount,     // 转账金额
    uint16 recipientChain,  // 目标链 ID
    bytes32 recipient,  // 目标链接收者（bytes32，左零填充 EVM 地址）
    uint256 arbiterFee,  // relay 费用
    uint32 nonce         // 用户自定义 nonce
) → uint64 sequence     // Wormhole 消息序列号

// 内部实现 _transferTokens() 的逻辑：
// 1. 判断 token 是否 wrapped（若 wrapped → 读 chainId + nativeContract）
// 2. 查询 decimals → normalize amount
// 3. 源链原生 token: safeTransferFrom + bridgeOut (锁定)
//    跨链 wrapped token: safeTransferFrom + burn (销毁)
// 4. logTransfer() → wormhole.publishMessage() → 发出 VAA
```

#### 1.3.2 接收端（Unlock/Mint 路径）

```solidity
// ★ 核心：完成跨链转账
completeTransfer(bytes encodedVm)       // 任何人都可 relay，领取 fee
completeTransferWithPayload(bytes)      // 仅指定接收者可调

// 内部实现 _completeTransfer() 的逻辑：
// 1. wormhole.parseAndVerifyVM(encodedVm) → 验证 Guardian 签名
// 2. verifyBridgeVM(vm) → 验证 emitter 是已注册的 bridge contract
// 3. 防重放: isTransferCompleted(vm.hash) 检查
// 4. 判断 token 是否为本地原生:
//    - 源链 == 本链: safeTransfer (释放锁定的 token)
//    - 源链 != 本链: TokenImplementation.mint() (铸造 wrapped token)
// 5. 扣除 relay fee → 发送给 recipient
```

#### 1.3.3 资产注册

```solidity
attestToken(address token, uint32 nonce) → uint64 sequence
  // 发出 AssetMeta 消息 (payloadID=2)，包含 decimals/symbol/name

createWrapped(bytes encodedVm) → address token
  // 接收 attestation VAA → CREATE2 部署 BeaconProxy wrapped token

updateWrapped(bytes encodedVm) → address token
  // 更新 wrapped token 的 name/symbol
```

#### 1.3.4 ETH 特殊路径

```solidity
wrapAndTransferETH(...)        // ETH → WETH → transferTokens 路径
wrapAndTransferETHWithPayload(...)  // 同上 + 自定义 payload
completeTransferAndUnwrapETH(...)   // 接收 → WETH.withdraw → 转 ETH
```

### 1.4 Guardian 签名验证机制

```
消息流程:
  用户 → transferTokens() 
       → wormhole.publishMessage(nonce, payload, finality) 
       → 链下 Guardian 网络监听 LogMessagePublished 事件
       → 19 个 Guardians 签名生成 VAA
       → Relayer 提交 VAA 到目标链

链上验证:
  completeTransfer(encodedVm)
    → wormhole.parseAndVerifyVM(encodedVm)
       → 内部: parseVM() + verifyVM()
         → 从 GuardianSet 读当前活跃 guardian 地址
         → verifySignatures(hash, signatures, guardianSet)
           → 遍历 signatures[] 检查 ≥ 2/3 阈值
           → 每个签名: ECDSA.recover(hash, v, r, s) ∈ guardianSet.keys
    → verifyBridgeVM(vm) 
       → vm.emitterAddress == bridgeContracts[vm.emitterChainId]
```

**关键点**：
- Guardians 的地址集合通过治理 VAA 更新（Gov Chain → `submitNewGuardianSet`）
- 签名阈值 = 2/3 的 GuardianSet 大小
- Bridge 合约不直接验证签名，全部委托给 `IWormhole` core 合约

### 1.5 状态机（消息序列化格式）

**3 种 Payload 类型**：

| PayloadID | 名称 | 用途 | 格式 |
|-----------|------|------|------|
| 1 | Transfer | 标准代币转账 | `[1B][32B amount][32B tokenAddr][2B tokenChain][32B to][2B toChain][32B fee]` = 133 bytes |
| 2 | AssetMeta | 资产元数据注册 | `[1B][32B tokenAddr][2B tokenChain][1B decimals][32B symbol][32B name]` = 100 bytes |
| 3 | TransferWithPayload | 合约控制转账 | 同 Transfer + `[32B fromAddress][变长 payload]` |

**VAA (Validator Action Approval) 结构**（来自 IWormhole.VM）:
```
version(1) | timestamp(4) | nonce(4) | emitterChainId(2) | 
emitterAddress(32) | sequence(8) | consistencyLevel(1) | 
payload(变长) | guardianSetIndex(4) | signatures[] | hash(32)
```

### 1.6 哪些可以删掉（自建桥不需要的部分）

| 模块 | 文件/行 | 删除原因 |
|------|---------|---------|
| **Governor/Governance** | `BridgeGovernance.sol` (250行) 全部 | 自建桥不需要通过 Wormhole Gov Chain 治理；用 ECDSA 多签或 owner 合约代替 |
| **Fee 系统** | `Bridge.sol` 中的 `arbiterFee`, `fee`, `relayer fee` 逻辑 (~100行) | 简化后 relay 由中继器脚本自行处理费用 |
| **WETH** | `wrapAndTransferETH`, `completeTransferAndUnwrapETH`, `_wrapAndTransferETH` (~80行) | 自建桥可先跳过 ETH 原生支持 |
| **Payload id 3 (TransferWithPayload)** | `transferTokensWithPayload`, `logTransferWithPayload`, `encodeTransferWithPayload`, `parseTransferWithPayload` (~60行) | xDapp 合约交互可后续扩展 |
| **Fork 恢复** | `isFork()`, `submitRecoverChainId`, `recoverChainId` (~30行) | 不需要 |
| **Pause** | `pause()`, `unpause()`, `_requireNotPaused()`, `BridgePauserStorage` (~40行) | 可简化为 owner-only emergency stop |
| **Upgrade 治理** | `upgrade()`, `upgradeImplementation()` (~30行) | 可简化为 UUPS 或 direct proxy |
| **BridgeShutdown** | `BridgeShutdown.sol` (36行) | 不需要 |
| **TokenImplementation** | 可换成 OpenZeppelin ERC20PresetMinterPauser | 去掉 EIP712/Permit/BeaconProxy 复杂依赖 |

---

## 二、ChainBridge 合约结构

### 2.1 文件组成

| 文件 | 行数 | 职责 |
|------|------|------|
| `Bridge.sol` | 505 | **核心** — deposit/voteProposal/executeProposal/cancelProposal |
| `handlers/ERC20Handler.sol` | 103 | ERC20 资产管理 — lock/burn/mint/release |
| `handlers/HandlerHelpers.sol` | 80 | Handler 基类 — resourceID↔token 映射 + whitelist |
| `ERC20Safe.sol` | 106 | 安全的 lock/release/mint/burn 封装 |
| `utils/AccessControl.sol` | ~50 | 基于 OpenZeppelin AccessControl 的角色管理 |
| `interfaces/IDepositExecute.sol` | 20 | deposit() + executeProposal() 接口 |
| `interfaces/IERCHandler.sol` | 18 | setResource/setBurnable/withdraw 接口 |
| **合计（核心）** | **~880** | |

### 2.2 架构模型：中继器投票 + Handler 分离

```
Bridge (505 loc)
  ├─ AccessControl (RELAYER_ROLE, DEFAULT_ADMIN_ROLE)
  ├─ Pausable
  │
  └─ Handler 模式: 每种资产类型一个 handler
       ├─ ERC20Handler  ← _resourceIDToHandlerAddress[resourceID]
       ├─ ERC721Handler
       ├─ ERC1155Handler
       └─ GenericHandler
```

**核心思想**：跨链转账分两个阶段：
1. **源链 deposit**：用户调用 `Bridge.deposit()` → 锁定/销毁资产 → 发射 `Deposit` 事件
2. **目标链投票 + 执行**：中继器监听 Deposit 事件 → 提交 `voteProposal()` → 达到阈值 → `executeProposal()`

### 2.3 核心函数签名与逻辑

#### 2.3.1 发送端

```solidity
// ★ 核心入口
deposit(
    uint8 destinationDomainID,  // 目标链 ID
    bytes32 resourceID,         // 资产 resourceID (keccak(type+chain+address))
    bytes calldata data         // ABI 编码的参数（ERC20: amount）
) external payable
```

**deposit() 流程**：
1. `msg.value == _fee`（检查中继费）
2. 查 `_resourceIDToHandlerAddress[resourceID]` → handler
3. `depositNonce = ++_depositCounts[destinationDomainID]`（自增 nonce）
4. `handler.deposit(resourceID, sender, data)` 
5. 发射 `Deposit(destinationDomainID, resourceID, depositNonce, ...)`

#### 2.3.2 接收端（中继器投票 + 执行）

```solidity
// ★ 中继器投票
voteProposal(
    uint8 domainID,          // 源链 ID
    uint64 depositNonce,     // 源链 deposit nonce
    bytes32 resourceID,      // 资产 ID
    bytes calldata data      // deposit 原始 data
) external onlyRelayers whenNotPaused
```

**voteProposal() 流程**：
1. 计算 `dataHash = keccak256(handler || data)` + `nonceAndID = (nonce << 8) | domainID`
2. 读 Proposal → 若已是 Passed → 直接 execute
3. 若 Inactive → 创建 Active 提案
4. 检查过期（`block.number - proposedBlock > _expiry`）
5. 记录票数（bitmap `_yesVotes`，节省 gas）
6. 票数 ≥ `_relayerThreshold` → 标记 Passed → 执行

```solidity
// ★ 执行提案
executeProposal(
    uint8 domainID,
    uint64 depositNonce,
    bytes calldata data,
    bytes32 resourceID,
    bool revertOnFail     // 是否 revert
) public onlyRelayers whenNotPaused
  → handler.executeProposal(resourceID, data)
```

**proposal 过期/取消**：
```solidity
cancelProposal(domainID, depositNonce, dataHash)
  → 要求 block.number - proposedBlock > _expiry
```

### 2.4 ERC20 Handler 的双模式切换

```solidity
contract ERC20Handler is IDepositExecute, HandlerHelpers, ERC20Safe {

    // ★ deposit: Lock 或 Burn
    function deposit(bytes32 resourceID, address depositer, bytes calldata data)
        → if _burnList[token] → burnERC20(token, depositer, amount)
        → else                → lockERC20(token, depositer, this, amount)

    // ★ executeProposal: Mint 或 Release
    function executeProposal(bytes32 resourceID, bytes calldata data)
        → if _burnList[token] → mintERC20(token, recipient, amount)
        → else                → releaseERC20(token, recipient, amount)
}
```

**双模式判定**：
- `_burnList[token] = true`：Mint/Burn 模式（跨链 wrapped token）
- `_burnList[token] = false`：Lock/Release 模式（源链原生 token）

**Handler 白名单**：
- `_contractWhitelist[token]`：只允许已注册的 token
- `adminSetResource(handler, resourceID, token)` → 注册 token
- `adminSetBurnable(handler, token)` → 设为 burnable

### 2.5 中继器投票的链上验证

```
投票模型:
  1. 中继器监听源链 Deposit 事件
  2. 各中继器独立调用 voteProposal()
  3. 链上检查: onlyRelayers (AccessControl)
  4. 链上记录: bitmap _yesVotes (每个 relayer 一个 bit，最多 200 个)
  5. 阈值判定: _yesVotesTotal >= _relayerThreshold
  6. 过期判定: block.number - _proposedBlock > _expiry

安全特性:
  - 防重投: _hasVoted() bitmap 检查
  - 防重放: ProposalStatus 状态机 (Inactive→Active→Passed→Executed/Cancelled)
  - 防过期: _expiry 区块超时
```

---

## 三、两者对比

| 维度 | Wormhole Token Bridge | ChainBridge |
|------|----------------------|-------------|
| **许可** | Apache 2.0 | LGPL-3.0 |
| **核心合约规模** | ~1,500 loc (含 state/getters) | ~880 loc |
| **签名验证** | 外部 **Guardian 网络**（19 节点，2/3 阈值）— 桥合约不验证签名 | **链上投票**（中继器通过 AccessControl + bitmap 表决） |
| **消息格式** | 严格二进制序列化（固定 offset parsing） | ABI 编码（abi.encode/decode） |
| **中继模型** | **单 relayer 提交** VAA（信任 Guardian 签名已经完成共识） | **多 relayer 投票**（每个 relayer 需独立调用 voteProposal） |
| **资产模型** | 统一 Lock/Mint 逻辑（`_transferTokens` 内判断本地/跨链） | 显式 Handler 模式，双模式由 `_burnList` 独立控制 |
| **Wrapped Token** | 自有 `TokenImplementation`（BeaconProxy + CREATE2 + EIP712） | 外部 ERC20PresetMinterPauser（简单） |
| **Gas 成本（relay 端）** | **低**（一次 completeTransfer 约 80K gas） | **高**（N 个 relayer × voteProposal ≈ N × 50K） |
| **治理** | Gov Chain VAA（链上治理动作也需 Guardian 签名） | Admin 模式（AccessControl DEFAULT_ADMIN_ROLE） |
| **费用** | `arbiterFee`（relayer fee 在消息内协商）+ `wormhole message fee` | `_fee`（固定 deposit 费用） |
| **可扩展性** | Payload 3（合约控制转账）支持 xDapp | GenericHandler 支持任意合约调用 |
| **复杂度** | 高（Governance、Fork、Pause、Upgrade 全链路） | 中（核心简洁，但中继器协作复杂） |
| **维护状态** | 活跃维护 | **已归档**（archived） |
| **自建桥改动量** | Fork + 删减 ~500 行 + 替换验证 → **~300 行新写** | 需要大幅改造投票模型 → **几乎重写** |

---

## 四、推荐方案：Fork Wormhole Bridge

### 4.1 选择理由

| 因素 | 分析 |
|------|------|
| **许可** | Apache 2.0，商业友好，可闭源 |
| **Gas 最优** | 单 relayer 提交模式 — relay 端只需 1 笔交易 |
| **消息格式** | 固定二进制编码，跨链兼容性好（非 EVM 链也能解析） |
| **改动量** | 删除 ~500 行（Governance/Fee/WETH/Pause/Fork），替换 ~200 行（ECDSA 多签替代 Guardian），净增 ~100 行 |
| **成熟度** | 生产验证（$40B+ 跨链量），审计完备 |
| **ChainBridge 不推荐** | 已归档；链上投票模型 gas 高且不支持单 relay 确认；LGPL 许可限制 |

### 4.2 最小改动清单

#### Step 1: 保留的文件

```
Bridge.sol          ← 核心逻辑（保留 transfer/complete/parse/encode）
BridgeStructs.sol   ← 保留 Transfer, TransferResult, AssetMeta
BridgeState.sol     ← 保留存储 layout
BridgeGetters.sol   ← 保留（简化）
BridgeSetters.sol   ← 保留（简化）
ITokenBridge.sol    ← 保留接口定义
```

#### Step 2: 删除的文件

```
BridgeGovernance.sol     ← 全部删除
BridgeImplementation.sol  ← 替换为简单的初始化
BridgeSetup.sol           ← 替换
BridgeShutdown.sol        ← 删除
BridgePauserStorage.sol   ← 删除
token/TokenImplementation.sol  ← 替换为 OZ ERC20PresetMinterPauser
token/Token.sol           ← 替换
token/TokenState.sol      ← 删除
IWETH.sol                 ← 删除
```

#### Step 3: Bridge.sol 需要修改的内容

**A. 删除的 import/inheritance 和入口函数：**

```diff
- import "./BridgeGovernance.sol";
- import "./token/Token.sol";
- import "./token/TokenImplementation.sol";
+ import "@openzeppelin/contracts/token/ERC20/presets/ERC20PresetMinterPauser.sol";
+ import "@openzeppelin/contracts/access/Ownable.sol";

- contract Bridge is BridgeGovernance, ReentrancyGuard {
+ contract Bridge is BridgeGetters, BridgeSetters, ReentrancyGuard, Ownable {

// 删除整块:
- wrapAndTransferETH / wrapAndTransferETHWithPayload / _wrapAndTransferETH        (~80行)
- completeTransferAndUnwrapETH / completeTransferAndUnwrapETHWithPayload          (~10行)
- transferTokensWithPayload / logTransferWithPayload / encodeTransferWithPayload  (~60行)
- _parseTransferCommon 中的 payloadID 3 分支                                      (~10行)
- pause / unpause / _requireNotPaused / notPaused modifier                        (~30行)
- bridgeOut / bridgedIn / outstandingBridged 的 uint64 cap 检查去掉               (~5行)
- registerChain / upgrade / submitRecoverChainId / submitSetPauserAddresses       (来自 BridgeGovernance)
```

**B. 替换 Guardian 签名验证为 ECDSA 多签：**

这是**最核心的改动**。当前 Wormhole 通过 `wormhole().parseAndVerifyVM(encodedVm)` 验证，我们需要替换为基于 ECDSA 的 M-of-N 多签验证。

当前验证流程：
```solidity
// Bridge.sol 中的 _completeTransfer()
(IWormhole.VM memory vm, bool valid, string memory reason) = wormhole().parseAndVerifyVM(encodedVm);
require(valid, reason);
if (!verifyBridgeVM(vm)) revert InvalidEmitter();
```

新增多签合约接口（约 80 行新写）：
```solidity
// 新增: contracts/MultisigVerifier.sol
contract MultisigVerifier {
    mapping(address => bool) public isSigner;
    address[] public signers;
    uint256 public threshold;  // M of N
    
    // EIP-191 签名验证
    function verifyMessage(
        bytes32 messageHash,
        bytes[] calldata signatures  // 每个签名: abi.encodePacked(r, s, v)
    ) external view returns (bool) {
        uint256 validCount;
        for (uint256 i = 0; i < signatures.length; i++) {
            bytes32 r; bytes32 s; uint8 v;
            assembly {
                r := calldataload(...)
                s := calldataload(...)
                v := byte(0, calldataload(...))
            }
            address recovered = ecrecover(messageHash, v, r, s);
            if (isSigner[recovered]) {
                validCount++;
                if (validCount >= threshold) return true;
            }
        }
        return false;
    }
}
```

**C. 替换消息格式（简化）：**

当前 Wormhole 消息被包装在 VAA（Guardian 签名）内部。去掉 IWormhole 依赖后，我们直接使用自定义消息格式：

```diff
// 现有 Wormhole VAA 解析:
- (IWormhole.VM memory vm, bool valid, string memory reason) = wormhole().parseAndVerifyVM(encodedVm);
- BridgeStructs.Transfer memory transfer = _parseTransferCommon(vm.payload);

// 新: 直接解析 Transfer + 验证多签
+ bytes32 messageHash = keccak256(encodedPayload);  // encodedPayload = Transfer bytes
+ require(multisigVerifier.verifyMessage(messageHash, signatures), "invalid signatures");
+ BridgeStructs.Transfer memory transfer = parseTransfer(encodedPayload);
```

**D. 简化 Token 铸造：**

```diff
// 当前 use CREATE2 BeaconProxy:
- TokenImplementation(wrapped).mint(recipient, transferAmount);
+ ERC20PresetMinterPauser(wrapped).mint(recipient, transferAmount);

// createWrapped 简化:
- bytes memory bytecode = abi.encodePacked(type(BridgeToken).creationCode, ...);
+ ERC20PresetMinterPauser newToken = new ERC20PresetMinterPauser(name, symbol);
```

**E. 简化治理为 Ownable：**

```solidity
// 新增简单管理员函数
function setBridgeContract(uint16 chainId, bytes32 bridgeAddress) external onlyOwner { ... }
function setMultisigVerifier(address verifier) external onlyOwner { ... }
function emergencyStop() external onlyOwner { ... }
```

### 4.3 改动量汇总

| 类别 | 行数 | 说明 |
|------|------|------|
| **删除** | ~500 行 | Governance/Fee/WETH/Pause/Payload3/Fork/Shutdown |
| **新增** | ~280 行 | MultisigVerifier (80) + Simplified Token (50) + Owner 管理 (50) + 消息格式适配 (100) |
| **修改** | ~200 行 | Bridge.sol 中的 _completeTransfer/createWrapped/verify 路径 |
| **净结果** | ~1,280 行 | Fork 后核心合约总行数（不含测试） |

**最终文件清单**：
```
contracts/
  Bridge.sol               (~500 loc)  ← 修改后
  BridgeGetters.sol         (~50 loc)  ← 简化
  BridgeSetters.sol         (~50 loc)  ← 简化
  BridgeState.sol           (~40 loc)  ← 简化（去掉 fork/pauser 字段）
  BridgeStructs.sol         (~60 loc)  ← 去掉 RegisterChain/Upgrade/RecoverChainId
  MultisigVerifier.sol      (~80 loc)  ← 新增 ★
  WrappedToken.sol          (~30 loc)  ← 包装 OZ ERC20PresetMinterPauser
  ITokenBridge.sol          (~80 loc)  ← 保留
interfaces/
  IMultisigVerifier.sol     (~15 loc)  ← 新增
```

### 4.4 自建桥 vs Wormhole 关键差异

| 特性 | Wormhole | 自建 Fork |
|------|----------|----------|
| 签名验证 | 19 Guardian 网络（外部共识） | M-of-N ECDSA 多签（合约内验证） |
| 治理 | Gov Chain VAA | Owner/Ownable 简单管理 |
| 费用 | Wormhole message fee + arbiter fee | 无固定费用（中继器自主协商） |
| ETH 支持 | wrapAndTransferETH | 先省略，后续加 |
| Wrapped Token | BeaconProxy CREATE2 | 简单 ERC20PresetMinterPauser |
| 升级 | ERC1967 Proxy + Governance | 可选用 UUPS |
| 跨链兼容性 | 无影响（消息格式兼容） | 需要自己的中继器从 Sig[] 构建消息 |

### 4.5 实现路线建议

```
Phase 1 (M1) — 核心转账功能:
  □ Fork Bridge.sol，删除 Governance/Fee/WETH/Pause/Payload3
  □ 实现 MultisigVerifier.sol
  □ 修改 _completeTransfer 使用 MultisigVerifier
  □ 简化 Token 为 OZ ERC20PresetMinterPauser
  □ 写单元测试 (transfer + complete 基本路径)

Phase 2 (M2) — 中继器:
  □ Go/TS 中继器：监听源链 Transfer 事件 → 收集多签 → 提交到目标链
  □ 多签协调服务：签名聚合

Phase 3 (M3) — 生产加固:
  □ 费用模型
  □ 暂停/紧急停止
  □ 可升级代理
  □ 审计
```

---

## 五、为什么不用 ChainBridge

1. **已归档**：ChainSafe 已停止维护，有未修复的 bug
2. **多中继投票 gas 高**：每条 relay 需要 N 个中继器各发一笔交易；Wormhole fork 只需要 1 笔
3. **LGPL-3.0**：Copyleft 许可，商业使用受限
4. **需要大幅改造**：要去掉投票模型换成单 relayer 提交，相当于重写 Bridge.sol
5. **设计参考价值**：Handler 分离模式、Lock/Release vs Mint/Burn 显式切换值得借鉴，但不适合整体 fork

---

*文档生成时间: 2026-07-11 | 分析范围: Wormhole ethereum/contracts/bridge + ChainBridge contracts/*
