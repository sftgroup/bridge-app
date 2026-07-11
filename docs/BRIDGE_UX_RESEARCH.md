# 跨链桥前端 UI/UX 竞品调研报告

> 调研日期: 2026-07-11 | 为 0xAINet Bridge 产品设计提供参考

---

## 目录

1. [调研范围与方法](#1-调研范围与方法)
2. [各产品逐一分析](#2-各产品逐一分析)
3. [横向对比表](#3-横向对比表)
4. [最佳实践总结](#4-最佳实践总结)
5. [0xAINet Bridge 设计方向建议](#5-0xainet-bridge-推荐设计方向)

---

## 1. 调研范围与方法

### 调研产品

| # | 产品 | URL | 定位 | 特点 |
|---|------|-----|------|------|
| 1 | **Across Protocol** | https://across.to | 跨链桥 + Swap | 公认设计最好的桥，Intent-based |
| 2 | **Jumper Exchange** | https://jumper.exchange | 桥聚合器 | LI.FI 出品，63+ 链，31 桥 |
| 3 | **Stargate** | https://stargate.finance | 原生跨链协议 | LayerZero 旗下，OFT 标准 |
| 4 | **Orbiter Finance** | https://www.orbiter.finance | 跨链桥 | 中国团队，简洁实用 |
| 5 | **Binance Bridge/Web3 Wallet** | 参考分析 | CEX 内置桥 | 币安设计体系代表 |

### 分析方法

通过浏览器直接访问各产品首页，进行结构化的 UI 快照分析（layout/inputs/colors/typography/interactions/responsive）。Binance Bridge 由于需要登录无法直接访问，基于币安公开设计规范和社区截图进行分析。

---

## 2. 各产品逐一分析

### 2.1 Across Protocol ⭐ 设计标杆

**URL**: https://across.to
**分析日期**: 2026-07-11

#### 布局结构

- **导航栏**: 顶部固定，包含余额速览（`USDC Base 0 | USDC Arbitrum 0`）、TRANSFER/HISTORY/BLOG/DOCS 标签、CONNECT 按钮
- **主区域**: 居中单栏卡片式桥接表单，上下布局
  - 顶部: 标题 "Bridge & swap across chains" + 副标题 "Fast. Cheap. Secure."
  - From 区: 金额输入框 + 法币等价显示 + Token/Chain 选择器
  - 中间: 方向交换按钮 (↕)
  - To 区: 预估到账金额 + Set Recipient 按钮 + Token/Chain 选择器
  - 底部: 协议版本选择 (Across V4) + CONNECT WALLET CTA
- **下方**: 营销内容（数据亮点、合作伙伴、Why Across 卡片、博客、支持的链）

#### 输入区设计

- **链/Token 选择器**: 合并在一个按钮中，显示 "USDC Base" 形式，点击弹出选择器
- **金额输入**: 大字号输入框，右侧显示法币估值（$0.00）
- **交换方向**: 居中圆形箭头按钮
- **高级选项**: Set Recipient（可设置不同收款地址）
- **协议版本**: Across V4 下拉选择

#### 颜色方案

- **主色**: 深色主题（Dark mode）
- **背景**: 深灰黑底色 (#0a0a0a 系）
- **卡片**: 半透明深色卡片，带微弱边框
- **CTA 按钮**: 亮色/白色填充按钮（CONNECT WALLET）
- **强调色**: 品牌紫/蓝渐变（标题、链接）
- **数据区**: 使用绿色（速度 1.2S）、金色数字突出展示

#### 字体与间距

- **标题**: "Bridge & swap across chains" — 大标题（~48px），粗体
- **副标题**: "Fast. Cheap. Secure." — 小号灰字
- **输入框文字**: 金额输入 ~24px+ 大字号，"0.00" placeholder
- **正文**: 标准阅读字号，功能区块标题全部大写
- **间距**: 各区域呼吸感强，信息密度适中

#### 交互细节

- **悬停态**: 按钮、链接有微妙的 hover 效果
- **加载态**: 交易执行时显示进度动画
- **交易历史**: 独立的 HISTORY 标签页
- **帮助**: 右下角悬浮 "Need any help?" 支持聊天入口
- **SCROLL TO LEARN MORE**: 引导向下滚动查看更多内容
- **即时报价**: 输入金额后自动显示 To 链预估到账金额

#### 移动端适配

- 导航栏响应式收缩（Toggle menu 按钮）
- 卡片式表单自适应宽度
- 链选择器在移动端可能是底部弹出 Sheet

---

### 2.2 Jumper Exchange

**URL**: https://jumper.exchange
**分析日期**: 2026-07-11

#### 布局结构

- **导航栏**: 顶部固定，品牌 Logo + Trade/Earn/Portfolio/Missions 标签 + Connect 按钮 + 汉堡菜单
- **主区域**: 居中卡片式表单
  - 标题: "Find the best route"
  - 信任标记: "4x audited"
  - 元信息: "multi-chain liquidity aggregator" + 实时数据（66 Chains / 31 Bridges / 0 DEXs）
  - 欢迎引导入口: "Open welcome screen" 按钮
  - Tab: "Swap & Bridge"（合二为一）
  - Settings 齿轮
  - From/To 选择器（并排）
  - 金额输入 + 法币等价
  - "Send to a different wallet" 选项
  - CTA: "Connect wallet"

#### 输入区设计

- **交换类型**: Swap & Bridge 合并，无需切换模式
- **From/To 选择器**: 上下排列（From Select... / To Select...），含链和 Token 选择
- **Label 提示**: "Send" 标签明确输入/输出区域含义
- **高级选项**: Settings 齿轮 + "Send to a different wallet"

#### 颜色方案

- **背景**: 深色暗色主题（#0d1117 系）
- **卡片**: 深色卡片 + 微弱边框/阴影
- **CTA 按钮**: 亮色/品牌色
- **数据高亮**: 使用品牌渐变色数字
- **整体风格**: 现代 Dark Mode，类似 DeFi 聚合器风格

#### 字体与间距

- **标题**: "Find the best route" — 中等标题
- **副标题**: 小号灰字描述
- **Tab**: "Swap & Bridge" 清晰标注功能
- **输入框**: 金额使用大字号
- **整体**: 信息密度适中，留白充分

#### 交互细节

- **Welcome Screen**: 新手引导弹窗
- **Settings**: 可配置滑点/Gas/首选桥
- **路线聚合**: 自动寻找最优跨链路径（多桥聚合核心功能）
- **实时数据**: Chains/Bridges/DEXs 数量动态更新
- **多钱包支持**: 支持发送到不同钱包

#### 移动端适配

- 响应式单栏布局
- 汉堡菜单适配移动导航

---

### 2.3 Stargate

**URL**: https://stargate.finance
**分析日期**: 2026-07-11

#### 布局结构

- **导航栏**: 顶部，Logo + Stake/Overview/Resources + Connect Wallet
- **主区域**: 居中卡片式表单
  - 顶部控制栏: Advanced Settings 按钮 + Transfer/Swap Tab 切换
  - From 区: 链选择按钮 + 金额输入 + Max 按钮 + 预估 USD
  - 方向交换按钮
  - Custom Address Switch + 自定义地址输入框
  - To 区: 链选择 + 预估到账金额
  - 底部信息: Route / Total Fee / Time 三栏
  - Advanced Mode 按钮
  - "Powered by" 品牌

#### 输入区设计

- **Transfer/Swap Tab**: 顶部切换（默认 Transfer）
- **链选择器**: 独立按钮 + Max 快捷按钮
- **金额输入**: 带 placeholder "From amount" 和 "To amount"
- **自定义地址**: Switch 开关 + 输入框（Paste here placeholder）
- **交易摘要**: Route、Total Fee、Time 预显

#### 颜色方案

- **背景**: 深色暗主题
- **卡片**: 深色渐变卡片
- **按钮**: 彩色/品牌色（Connect Wallet）
- **输入框**: 深色背景，浅色文字
- **整体**: 暗色调 DeFi 风格，偏商务

#### 字体与间距

- **区域标题**: 简洁标签（From/To）
- **输入框**: 清晰标签 "From amount"/"To amount"
- **底部信息**: 小号灰字，三栏布局
- **间距**: 紧凑但不过密

#### 交互细节

- **Advanced Settings**: 齿轮按钮，展开高级配置
- **Transfer/Swap 切换**: Tab 式切换
- **Custom Address**: 开关方式切换
- **Route 展示**: 实时显示路由路径
- **费用预估**: 交易前展示 Total Fee + 预估时间
- **Advanced Mode**: 更多高级选项入口

#### 移动端适配

- 标准响应式，表单自适应

---

### 2.4 Orbiter Finance

**URL**: https://www.orbiter.finance
**分析日期**: 2026-07-11

#### 布局结构

- **导航栏**: 顶部，Orbiter Finance Logo + Trade/Market/Quests/More 标签 + Connect Wallet
- **主区域**: 居中卡片式表单
  - 顶部: 特色链推荐区（Hyperliquid 横幅）
  - 标题 "Trade" + Settings 齿轮
  - **Sell 区**: 金额输入 (0) + 链图标 (Arbitrum) + Token 标签 + 法币估值 "$0" + 余额 "--"
  - 方向箭头 (↓)
  - **Buy 区**: 预估到账 (0) + Token 标签 + 目标链 "Not Selected" + 法币估值 "$0"
  - CTA: "Connect Wallet"

#### 输入区设计

- **Sell/Buy 标签**: 自然语言 "Sell" / "Buy" 而非 "From" / "To"
- **链显示**: 链 ID 图标 + 名称（如 "42161" + "Arbitrum"）
- **Token 标签**: 简洁的 "Token" 标识
- **法币估值**: 两栏都显示 Est. Value $
- **余额**: 显示 "--" 占位

#### 颜色方案

- **背景**: 深色主题
- **卡片**: 深色卡片 + 微边框
- **品牌色**: 橙色/亮色调
- **按钮**: 品牌色 CTA
- **整体**: 简洁现代，偏务实风格

#### 字体与间距

- **Trade 标题**: 简洁
- **Sell/Buy 标签**: 清晰自然
- **法币估值**: 小字灰色，不干扰主要内容
- **间距**: 各区域层次分明

#### 交互细节

- **特色链推荐**: 页面顶部横幅推荐热门链（如 Hyperliquid）
- **Settings**: 齿轮图标快捷配置
- **Sell/Buy 语义**: 比 From/To 更直观，降低用户认知负担
- **链选择器**: 图标 + 链 ID + 名称，信息完整

#### 移动端适配

- 支持移动端，布局自适应

---

### 2.5 Binance Bridge / Web3 Wallet Bridge

**URL**: https://www.binance.com/en/bridge（需登录）
**分析**: 基于币安公开设计规范和社区资料

#### 布局结构（推测，基于币安设计系统）

- **导航栏**: 币安统一导航（Buy Crypto / Markets / Trade / Futures / Earn / Square）
- **桥接区域**: 居中单栏表单
  - From Chain/Token 选择器
  - 金额输入
  - 方向交换
  - To Chain 选择器
  - 预估到账
  - 费用明细
  - CTA 按钮

#### 设计特征（币安设计系统）

- **颜色**: 币安标志性黄黑配色 (#FCD535 黄 / #1E2329 深色)
- **字体**: 币安定制字体（Binance Pro / Inter）
- **卡片**: 深色卡片，圆角较小（4-8px）
- **按钮**: 黄色主按钮，灰色次级按钮
- **整体**: 专业、商务、可信赖的 CEX 风格
- **输入区**: 清晰的信息层级，金额突出显示
- **安全性**: 强调安全提示和风险披露

---

## 3. 横向对比表

### 3.1 全局对比

| 维度 | Across | Jumper | Stargate | Orbiter | Binance Bridge |
|------|--------|--------|----------|---------|----------------|
| **定位** | 跨链桥+Swap | 桥聚合器 | 原生跨链协议 | 跨链桥 | CEX 内置桥 |
| **主题** | Dark | Dark | Dark | Dark | Dark (黄黑) |
| **布局** | 单栏卡片 + 营销 | 单栏卡片 | 单栏卡片 | 单栏卡片 | 单栏卡片 |
| **表单结构** | From→Swap→To | From→To→Send | Transfer/Swap→From→To | Sell→Buy | From→To→Confirm |
| **复杂度** | 低 | 中 | 中 | 低 | 低 |
| **新手友好** | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ |
| **专业功能** | 中继器协议版 | 多桥聚合路由 | OFT 标准 | 简洁快速 | CEX 生态整合 |

### 3.2 输入区设计对比

| 维度 | Across | Jumper | Stargate | Orbiter | Binance Bridge |
|------|--------|--------|----------|---------|----------------|
| **链选择方式** | Token+链合并按钮 | 独立 From/To 选择器 | 独立按钮+Max | 图标+ID+名称 | 下拉/搜索 |
| **金额输入** | 大字号+USD等价 | 输入+法币等价 | 输入+Max按钮 | 输入+法币+余额 | 输入+法币+余额 |
| **发送标签** | From/To | Send | From/To | Sell/Buy | From/To |
| **高级选项** | Set Recipient | Settings+多钱包 | CustomAddr+AdvancedMode | Settings | 标准 |
| **预估信息** | To 框实时显示 | 路由推荐 | Route/Fee/Time | 双向法币估值 | Fee/Amount |

### 3.3 视觉风格对比

| 维度 | Across | Jumper | Stargate | Orbiter | Binance Bridge |
|------|--------|--------|----------|---------|----------------|
| **主背景色** | 深黑 #0a0a0a | 深灰 #0d1117 | 深色渐变 | 深色 | #1E2329 |
| **卡片风格** | 半透明+微边框 | 深色+边框 | 深色渐变 | 深色+微边框 | 深色扁平 |
| **主按钮色** | 白/亮色填充 | 品牌色 | 彩色 | 品牌橙 | #FCD535 黄 |
| **圆角风格** | 大圆角(12-16px) | 中圆角(8-12px) | 中圆角 | 中圆角 | 小圆角(4-8px) |
| **字体风格** | Modern Sans | DeFi Sans | 标准 Sans | Modern Sans | Binance Pro |
| **动效程度** | 中等 | 中等 | 低 | 低 | 低 |
| **整体印象** | 优雅现代 | 专业聚合 | 技术感 | 简洁务实 | 商务信赖 |

### 3.4 交互模式对比

| 维度 | Across | Jumper | Stargate | Orbiter | Binance Bridge |
|------|--------|--------|----------|---------|----------------|
| **即时报报价** | ✅ | ✅ | ✅ | ✅ | ✅ |
| **交易进度** | 动画+状态 | 路由展示 | 状态提示 | 简洁 | 标准 |
| **历史记录** | 独立页 | Portfolio | — | — | CEX 统一 |
| **新手引导** | 滚动引导 | Welcome Screen | 无 | 特色推荐 | CEX 流程 |
| **帮助入口** | 右下聊天 | 文档 | Docs | 客服图 | CEX 客服 |
| **余额显示** | 导航栏 | — | — | 输入区 | CEX 统一 |
| **链数量** | 26+ | 66+ | 中等 | 中等 | 按币安支持 |

### 3.5 移动端适配对比

| 维度 | Across | Jumper | Stargate | Orbiter | Binance Bridge |
|------|--------|--------|----------|---------|----------------|
| **响应式** | ✅ 优秀 | ✅ 优秀 | ✅ 良好 | ✅ 良好 | ✅ 优秀 |
| **移动优化** | 汉堡+底部Sheet | 汉堡菜单 | 标准 | 标准 | 原生App |
| **触摸友好** | ✅ 大按钮 | ✅ | ✅ | ✅ | ✅ (App) |
| **表单尺寸** | 自适应 | 自适应 | 自适应 | 自适应 | 自适应 |

---

## 4. 最佳实践总结

### 4.1 布局：单栏卡片式是行业标准

> **5/5 产品全部采用居中单栏卡片式布局**

- ✅ 表单居中，宽度约 400-480px（桌面端）
- ✅ 背景简洁（深色），不干扰主要操作
- ✅ 表单上方放简洁标题+描述，下方展示营销/信任信息
- ✅ 导航栏固定顶部，包含核心功能入口

### 4.2 输入流程：From → To → Confirm

> **标准三步流（所有产品通用）**

```
用户操作流程:
1. 选择来源链 + Token + 输入金额 → 即时显示 USD 估价
2. 选择目标链 + Token → 即时显示预估到账（扣除费用）
3. 确认交易 → 钱包签名 → 等待完成
```

关键设计要点：
- **即时报报价**：输入金额后立即计算 To 链到账金额（Across 做得最好）
- **费用透明**：Stargate 展示 Route + Total Fee + Time 三栏
- **余额提示**：Orbiter 在输入区直接显示余额

### 4.3 Token/Chain 选择器设计

**最佳实践**（从好到坏）：

1. **Across 模式**: Token + Chain 合并为一个按钮，"USDC Base" → 点开弹出选择器（最简洁）
2. **Jumper 模式**: 独立 From Select 和 To Select，含搜索（最灵活）
3. **Orbiter 模式**: 链 ID + 图标 + 名称，信息完整但视觉略重
4. **Stargate 模式**: 独立按钮 + Max 快捷按钮

**推荐**: 采用 Across 的合并选择器 + Jumper 的搜索能力

### 4.4 深色主题是行业共识

> **5/5 全部采用 Dark Mode**

- 主背景色范围：#0a0a0a ~ #1E2329
- 卡片比背景略亮一层，形成层次
- 高亮数据使用品牌色/白色/金色
- CTA 按钮使用白色/品牌色突出

### 4.5 信任建立

每个产品都在首页建立了信任感：

| 产品 | 信任手段 |
|------|----------|
| Across | "$36B+ Volume" + "Never hacked" + "5M Users" + "1.2S Avg Speed" |
| Jumper | "4x audited" + 66 Chains / 31 Bridges 数据展示 |
| Stargate | "Powered by LayerZero" + 知名品牌背书 |
| Orbiter | 中国团队/社区口碑 |
| Binance | CEX 品牌信任 + 合规 |

**对 0xAINet Bridge 的启示**: 必须在首屏展示审计报告链接、交易量、安全机制说明。

### 4.6 命名语义学

**From/To vs Sell/Buy 对比**:

- **From/To** (Across/Jumper/Stargate/Binance): 标准术语，所有用户理解
- **Sell/Buy** (Orbiter): 更自然的交易语言，降低认知负担

**推荐**: 主界面用 From/To（行业标准），但可考虑在 Marketing 页用 Sell/Buy 降低门槛。对于 C 端 SDK 嵌入场景，建议使用 From/To。

### 4.7 高级功能与简化

> **关键设计原则：默认简单，高级可展开**

- Across: 默认极简（3 个核心元素），Set Recipient 作为可选项
- Jumper: 默认简单，Settings 齿轮展开高级配置
- Stargate: Advanced Mode 按钮独立展示，Custom Address 用 Switch
- Orbiter: 最简设计，Settings 齿轮

**推荐**: 默认隐藏所有高级选项，通过 "Advanced" / Settings 齿轮展开。

---

## 5. 0xAINet Bridge 推荐设计方向

### 5.1 设计定位

```
0xAINet Bridge = 币安专业风 × Across 简洁交互 × Orbiter 自然语义
```

**核心设计原则**:
1. **专业可信赖**: 延续币安设计系统的商务/专业感
2. **极简交互**: 借鉴 Across 的 3 元素主界面（链+金额+CTA）
3. **0 费率突出**: 这是最大差异化优势，必须在 UI 上醒目展示
4. **SDK 优先**: 同时考虑独立页面和嵌入场景的设计

### 5.2 推荐配色方案

```
主背景色:  #0D1117  (深色背景，比纯黑柔和)
卡片背景:  #161B22  (比背景亮一层)
卡片边框:  #30363D  (微弱边框)
主文字色:  #E6EDF3  (柔和白)
副文字色:  #8B949E  (灰色)

品牌色/CTA: #F0B90B  (币安黄) — 主要按钮
品牌色深:   #C99A08  (深黄 hover)
链接色:     #58A6FF  (蓝色)

成功状态:   #3FB950  (绿色，用于 0 Fee 标签)
警告/费用:  #F0B90B  (黄色)
错误:       #F85149  (红色)

输入框背景: #0D1117  (与背景同色，凹陷感)
输入框边框: #30363D  (聚焦时 #F0B90B)
```

### 5.3 推荐布局结构

```
┌─────────────────────────────────────────────┐
│  [0xAINet Bridge]  Transfer  History  Docs  [Connect]│  导航栏
├─────────────────────────────────────────────┤
│                                             │
│         Bridge Assets Across Chains         │  标题 H1
│      Fast. Free for Ecosystem Tokens.       │  副标题 P
│                                             │
│  ┌───────────────────────────────────────┐  │
│  │                                       │  │
│  │  From                    Balance: 1K  │  │
│  │  ┌─────────────────────┐  ┌────────┐ │  │
│  │  │  0.00               │  │$0.00   │ │  │  From 区域
│  │  └─────────────────────┘  └────────┘ │  │
│  │  [🔗 Ethereum]       [🪙 USDT    ▾] │  │  链 + Token 选择器
│  │                                       │  │
│  │              ↕                        │  │  方向交换
│  │                                       │  │
│  │  To (estimated)                       │  │
│  │  ┌─────────────────────────────────┐  │  │
│  │  │  0.00                           │  │  │  To 区域
│  │  └─────────────────────────────────┘  │  │
│  │  [🔗 BSC]           [🪙 USDT    ▾] │  │  链 + Token 选择器
│  │                                       │  │
│  │  ┌─────────────────────────────────┐  │  │
│  │  │ Fee: 0.00  │  Time: ~30s       │  │  │  费用/预估时间
│  │  └─────────────────────────────────┘  │  │
│  │  🎉 0xAINet ecosystem tokens: 0 FEE  │  │  0 费率标签（核心差异化）
│  │                                       │  │
│  │  [       CONNECT WALLET       ]       │  │  CTA
│  │                                       │  │
│  │  ⚙ Advanced: Set Recipient ▸         │  │  高级选项（默认折叠）
│  └───────────────────────────────────────┘  │
│                                             │
│         Trust Indicators Section            │  信任度指标
│   $XXM Bridged | XXK Users | 0 Exploits   │
│                                             │
│         Supported Networks                  │  支持的网络
│   [Eth][BSC][Arb][OP][Base][Polygon]...    │
│                                             │
└─────────────────────────────────────────────┘
```

### 5.4 组件设计建议

#### 5.4.1 Chain/Token 选择器

```
推荐: Across 风格的合并选择器

┌──────────────────────────┐
│  🔗 Ethereum  🪙 USDT ▾  │  ← 点击弹出 Modal/Sheet
└──────────────────────────┘

弹出后:
┌──────────────────────────┐
│  🔍 Search chains...     │  搜索栏
├──────────────────────────┤
│  Chains        Tokens    │  Tab 切换
├──────────────────────────┤
│  🔗 Ethereum      (✓)   │  已选标记
│  🔗 BSC                 │
│  🔗 Arbitrum            │
│  🔗 Optimism            │
│  🔗 Base                │
│  ...                    │
└──────────────────────────┘
```

#### 5.4.2 交易进度

```
推荐: 步骤式进度条

发起交易:
┌─────────────────────────────────────────┐
│  ● Confirm in Wallet                    │
│    ○ Locking assets on Ethereum         │
│    ○ Relayers signing                   │
│    ○ Minting on BSC                     │
│                                         │
│  ⏳ Waiting for confirmation...         │
└─────────────────────────────────────────┘

完成:
┌─────────────────────────────────────────┐
│  ● Confirmed ✅                         │
│  ● Locking assets on Ethereum    ✅     │
│  ● Relayers signing              ✅     │
│  ● Minting on BSC                ✅     │
│                                         │
│  🎉 Transfer Complete!                  │
│  [View on Explorer]  [Make Another]     │
└─────────────────────────────────────────┘
```

#### 5.4.3 0 费率标签

```
核心差异化展示方式:

┌──────────────────────────────────────────┐
│  🎉 0xAINet Ecosystem Tokens: 0% Fee!   │  绿色渐变背景
│     AI / CWT / CRS / EXP —              │  生态代币列表
│     Bridge for free, only pay gas.      │
└──────────────────────────────────────────┘

如果选择的是生态代币:
  Fee: ~~$2.50~~ → $0.00 (Free!)   绿色+删除线
```

### 5.5 移动端适配要点

```
移动端布局:
┌───────────────┐
│ [☰] Bridge    │  缩小的导航
│               │
│ Bridge Assets │
│ Across Chains │  标题
│               │
│ Fast. Free.   │  副标题
│               │
│ ┌───────────┐│
│ │ From      ││
│ │ [0.00]    ││  输入卡片（全宽）
│ │ [Eth][USDT]││
│ │    ↕      ││
│ │ To        ││
│ │ [0.00]    ││
│ │ [BSC][USDT]││
│ │           ││
│ │ 🎉 0 Fee  ││
│ │           ││
│ │ [CONNECT] ││
│ └───────────┘│
└───────────────┘

关键:
- 表单卡片全宽（padding: 16px）
- 按钮最小高度 48px（触摸友好）
- 链选择器使用底部 Sheet（而非 Dropdown）
- 金额输入取消右侧法币列（堆叠显示）
```

### 5.6 SDK 嵌入场景设计

由于 0xAINet Bridge 需要嵌入 PocketX 和其他产品，组件设计需要考虑嵌入场景：

```
嵌入模式 (Widget Mode):
┌─────────────────┐
│ Bridge  ┌──────┐│  缩小版 Header
│ From    │ ?  ││  帮助图标
│ [0.00]  └──────┘│
│ [ETH] [USDT ▾] │
│        ↕        │
│ [0.00]         │
│ [BSC] [USDT ▾] │
│                 │
│ Fee: 0.0 | ~30s│
│                 │
│ [  BRIDGE  ]    │
└─────────────────┘

特点:
- 无外边框（融入宿主页面）
- 压缩的 Header
- 继承宿主页面字体
- 可配置主题色（light/dark/auto）
```

### 5.7 交互流程细节

```
完整交易流程:

1. 首次进入 → 引导卡片（可选）
2. 连接钱包 → 自动填充 From 链
3. 选择 Token → 自动筛选支持的目标链
4. 输入金额 → 实时显示费用和预估到账
5. 选择目标链 → 最终确认金额
6. 点击 Bridge → 钱包签名
7. 进度展示 → 4 步进度条
8. 完成 → 成功提示 + Explorer 链接 + 历史记录

异常处理:
- 余额不足: From 区红色高亮 + 提示
- 低于最低金额: 显示最低金额要求
- 网络切换: 自动提示切换或自动切换
- 交易失败: 明确错误原因 + 重试按钮
```

### 5.8 推荐的视觉优先级

```
首屏视觉层次（从上到下）:

1. 标题 (H1, 32px, Bold)     ← 最高优先级
2. 主表单卡片                ← 核心交互区
   - From 区 (金额输入最大)
   - To 区 (预估到账)
   - 0 Fee 标签 (醒目)
   - CTA 按钮
3. 费用/时间摘要             ← 次要信息
4. 信任指标                  ← 增强信心
5. 支持的链                  ← 底部信息
```

---

## 6. 总结

### 0xAINet Bridge 应该这样做：

| 优先级 | 决策 | 理由 |
|--------|------|------|
| **P0** | 居中单栏卡片式布局 | 5/5 行业标准，用户最熟悉 |
| **P0** | 深色主题 | 行业共识，降低视觉疲劳 |
| **P0** | From → To 两步输入 | 简化认知，减少出错 |
| **P0** | 即时报报价 | 所有竞品标配，不实现就掉队 |
| **P0** | 0 Fee 突出展示 | 核心差异化优势，必须醒目 |
| **P1** | 币安黄 + 深色配色 | 结合币安品牌 + Web3 审美 |
| **P1** | 步骤式交易进度 | Across 风格，用户掌控感强 |
| **P1** | 合并链+Token选择器 | Across 模式，最简洁 |
| **P1** | 信任指标首屏展示 | 新桥必须建立信任 |
| **P2** | SDK 嵌入模式 | 产品需要，多产品集成 |
| **P2** | 高级选项折叠 | 默认极简，需要时展开 |
| **P2** | 新手引导弹窗 | Jumper 模式，降低门槛 |

---

> **报告完成 | 设计灵感顾问 (Design Advisor)**  
> 基于 5 个主流跨链桥产品的前端 UI 调研  
> 为 0xAINet Bridge 产品设计团队提供参考
