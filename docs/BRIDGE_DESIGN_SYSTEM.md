# 0xAINet Bridge — 设计系统 v1.0 (Binance 规范)

> 基于币安设计语言 · Light + Dark 双主题 · 4px 基数系统

---

## 一、设计语言概述

### 1.1 参考来源

| 参考 | 特点 |
|------|------|
| Binance Exchange | 暗黑底+黄色品牌色、强数据导向、紧凑布局 |
| Binance Web3 Wallet | 简洁 Dialog 风格、大圆角卡片、渐变质感 |
| Binance Swap | Token 选择器 Modal、滑点设置、Gas 估算 |

### 1.2 设计原则

| 原则 | 说明 |
|------|------|
| **清晰直接** | 减少认知负担，用户一眼看到关键信息 |
| **专业可信** | 暗色底+精确数字，交易终端级专业感 |
| **高效流畅** | 最小化操作步骤，进度实时反馈 |
| **安全感知** | 确认步骤清晰，状态颜色语义明确 |

---

## 二、色彩系统

### 2.1 Core Colors

```
Primitives (Tailwind OKLCH):
  brand-yellow:  oklch(0.85 0.18 95)   // #F0B90B
  brand-yellow-hover: oklch(0.88 0.18 95)
  brand-yellow-active: oklch(0.80 0.18 95)
  
  neutral-0:    #FFFFFF
  neutral-50:   #F5F5F5
  neutral-100:  #EAECEF
  neutral-200:  #D4D6D9
  neutral-300:  #B7BABF
  neutral-400:  #92969E
  neutral-500:  #70757E
  neutral-600:  #5B6069
  neutral-700:  #474D57
  neutral-800:  #2B3139
  neutral-850:  #1E2329
  neutral-900:  #181A20
  neutral-950:  #0B0E11
```

### 2.2 Semantic Colors

| Token | Light | Dark | 用途 |
|-------|-------|------|------|
| `--color-success` | `#03A66D` | `#0ECB81` | 成功/完成 |
| `--color-success-bg` | `#E6F7F1` | `#0C2E24` | 成功背景 |
| `--color-error` | `#CF304A` | `#F6465D` | 错误/失败 |
| `--color-error-bg` | `#FDE8EC` | `#35141D` | 错误背景 |
| `--color-warning` | `#F0B90B` | `#F0B90B` | 警告/待处理 |
| `--color-warning-bg` | `#FFF8E6` | `#332C0A` | 警告背景 |
| `--color-info` | `#3B82F6` | `#60A5FA` | 链接/信息 |

### 2.3 Component Tokens

| Token | Light | Dark | 用途 |
|-------|-------|------|------|
| `--bg-primary` | `#FFFFFF` | `#0B0E11` | 页面背景 |
| `--bg-secondary` | `#F5F5F5` | `#181A20` | 区域背景 |
| `--bg-card` | `#FFFFFF` | `#1E2329` | 卡片背景 |
| `--bg-input` | `#F5F5F5` | `#2B3139` | 输入框背景 |
| `--bg-hover` | `#EAECEF` | `#2B3139` | 悬停态 |
| `--bg-overlay` | `rgba(0,0,0,0.3)` | `rgba(0,0,0,0.6)` | 遮罩 |
| `--border-primary` | `#EAECEF` | `#2B3139` | 主边框 |
| `--border-input` | `#D4D6D9` | `#474D57` | 输入框边框 |
| `--border-focus` | `#F0B90B` | `#F0B90B` | 聚焦边框 |
| `--text-primary` | `#181A20` | `#EAECEF` | 主文字 |
| `--text-secondary` | `#70757E` | `#92969E` | 次文字 |
| `--text-tertiary` | `#92969E` | `#5B6069` | 辅助文字 |
| `--text-brand` | `#B8860B` | `#F0B90B` | 品牌色文字 |
| `--text-inverse` | `#FFFFFF` | `#0B0E11` | 反色文字 |

### 2.4 CSS Variables

```css
:root {
  /* === Light Theme (default) === */

  /* Semantic Colors */
  --color-success: #03A66D;
  --color-success-bg: #E6F7F1;
  --color-error: #CF304A;
  --color-error-bg: #FDE8EC;
  --color-warning: #F0B90B;
  --color-warning-bg: #FFF8E6;
  --color-info: #3B82F6;
  --color-info-bg: #EFF6FF;

  /* Brand */
  --color-brand: #F0B90B;
  --color-brand-hover: #F8D33A;
  --color-brand-active: #D4A30A;
  --color-brand-text: #B8860B;

  /* Surface */
  --bg-primary: #FFFFFF;
  --bg-secondary: #F5F5F5;
  --bg-card: #FFFFFF;
  --bg-input: #F5F5F5;
  --bg-hover: #EAECEF;
  --bg-overlay: rgba(0,0,0,0.3);

  /* Border */
  --border-primary: #EAECEF;
  --border-input: #D4D6D9;
  --border-focus: #F0B90B;

  /* Text */
  --text-primary: #181A20;
  --text-secondary: #70757E;
  --text-tertiary: #92969E;
  --text-brand: #B8860B;
  --text-inverse: #FFFFFF;

  /* Shadow */
  --shadow-card: 0 1px 3px rgba(0,0,0,0.08);
  --shadow-card-hover: 0 4px 12px rgba(0,0,0,0.12);
  --shadow-dropdown: 0 8px 24px rgba(0,0,0,0.12);
  --shadow-modal: 0 16px 48px rgba(0,0,0,0.20);
}

/* === Dark Theme === */
[data-theme="dark"] {
  --color-success: #0ECB81;
  --color-success-bg: #0C2E24;
  --color-error: #F6465D;
  --color-error-bg: #35141D;
  --color-warning: #F0B90B;
  --color-warning-bg: #332C0A;
  --color-info: #60A5FA;
  --color-info-bg: #13233F;

  --color-brand: #F0B90B;
  --color-brand-hover: #F8D33A;
  --color-brand-active: #D4A30A;
  --color-brand-text: #F0B90B;

  --bg-primary: #0B0E11;
  --bg-secondary: #181A20;
  --bg-card: #1E2329;
  --bg-input: #2B3139;
  --bg-hover: #2B3139;
  --bg-overlay: rgba(0,0,0,0.6);

  --border-primary: #2B3139;
  --border-input: #474D57;
  --border-focus: #F0B90B;

  --text-primary: #EAECEF;
  --text-secondary: #92969E;
  --text-tertiary: #5B6069;
  --text-brand: #F0B90B;
  --text-inverse: #0B0E11;

  --shadow-card: 0 1px 3px rgba(0,0,0,0.30);
  --shadow-card-hover: 0 4px 12px rgba(0,0,0,0.40);
  --shadow-dropdown: 0 8px 24px rgba(0,0,0,0.50);
  --shadow-modal: 0 16px 48px rgba(0,0,0,0.60);
}
```

---

## 三、字体系统

### 3.1 字体栈

```css
--font-sans: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI',
             Roboto, 'Helvetica Neue', Arial, sans-serif;
--font-mono: 'JetBrains Mono', 'Fira Code', 'SF Mono', 'Cascadia Code',
             Consolas, monospace;
```

### 3.2 字号阶梯 (Type Scale)

```css
/* 使用 Binance 的紧凑字号体系 */
--text-xs:    12px;  /* line-height: 16px — 标签、辅助文字 */
--text-sm:    13px;  /* line-height: 18px — 次要信息、Gas 费用 */
--text-base:  14px;  /* line-height: 20px — 正文（币安标准） */
--text-lg:    16px;  /* line-height: 24px — 子标题、输入框 */
--text-xl:    20px;  /* line-height: 28px — 金额显示 */
--text-2xl:   24px;  /* line-height: 32px — 页面标题 */
--text-3xl:   32px;  /* line-height: 40px — Hero 标题 */
```

### 3.3 字重

```css
--font-normal:  400;
--font-medium:  500;
--font-semibold: 600;
--font-bold:    700;
```

### 3.4 使用规范

| 场景 | 字号 | 字重 | 行高 |
|------|------|------|------|
| 页面标题 | `--text-2xl` (24px) | `--font-bold` | 32px |
| 区块标题 | `--text-xl` (20px) | `--font-semibold` | 28px |
| 金额（大数） | `--text-2xl` (24px) | `--font-semibold` | 32px |
| 输入框文字 | `--text-lg` (16px) | `--font-medium` | 24px |
| Token 名称 | `--text-base` (14px) | `--font-medium` | 20px |
| 链名称 | `--text-sm` (13px) | `--font-medium` | 18px |
| Gas 费用 | `--text-sm` (13px) | `--font-normal` | 18px |
| 标签/徽章 | `--text-xs` (12px) | `--font-medium` | 16px |

---

## 四、间距系统 (4px 基数)

```css
--space-0:    0px;
--space-1:    4px;
--space-2:    8px;
--space-3:    12px;
--space-4:    16px;
--space-5:    20px;
--space-6:    24px;
--space-8:    32px;
--space-10:   40px;
--space-12:   48px;
--space-16:   64px;
```

### 使用规范

| 场景 | 间距 | Token |
|------|------|-------|
| 图标与文字间距 | 8px | `--space-2` |
| 同类元素之间 | 12px | `--space-3` |
| 组件内 padding | 16px | `--space-4` |
| 卡片内边距 | 24px | `--space-6` |
| 区块间距 | 32px | `--space-8` |
| 页面边距 (mobile) | 16px | `--space-4` |
| 页面边距 (desktop) | 40px | `--space-10` |

---

## 五、圆角系统

```css
--radius-none:  0px;
--radius-sm:    4px;   /* 小按钮、徽章、标签 */
--radius-md:    8px;   /* 输入框、卡片、下拉菜单 */
--radius-lg:    12px;  /* Modal、大卡片 */
--radius-xl:    16px;  /* 主卡片 (Binance 风格) */
--radius-full:  9999px; /* 按钮、Pill */
```

---

## 六、组件规范

### 6.1 Token 选择器 (TokenSelector)

```
┌──────────────────────────────┐
│  [Token Icon] ETH  ▼         │  height: 48px
│                 0.00         │  radius: --radius-md (8px)
└──────────────────────────────┘  bg: --bg-input
                                  border: --border-input (hover → --border-focus)
```

**规格**:
- 高度: 48px
- 圆角: 8px
- 背景: `--bg-input`
- Border: 1px `--border-input`
- Hover: border → `--border-focus`
- Token 图标: 24×24px, 右边距 8px
- Token 名称: 14px Medium
- 余额显示: 12px, `--text-tertiary`, 右对齐
- 下拉箭头: 16px, `--text-secondary`

**下拉菜单 (TokenList Modal)**:
```
┌──────────────────────────┐
│  🔍 Search token...      │  input: 40px
│  ──────────────────────  │
│  [E] Ethereum  ETH      │  row: 48px
│  [B] BNB Chain BNB      │  icon: 32×32px
│  [P] Polygon   MATIC    │  gap: 12px
│  ...                     │
└──────────────────────────┘
```

### 6.2 链选择器 (ChainSelector)

```
┌────────────────────┐
│  From: Ethereum ▼  │  height: 44px
└────────────────────┘  radius: --radius-md
        ↕ Swap 按钮     padding: 0 16px
┌────────────────────┐
│  To: BNB Chain  ▼  │
└────────────────────┘
```

**规格**:
- 高度: 44px
- 圆角: 8px
- 背景: `--bg-input`
- 链图标: 20×20px
- 链名称: 13px Medium
- 前后箭头/交换按钮: 32×32px, 图标居中
- 下拉菜单：最大高度 280px, overflow-y: auto

### 6.3 金额输入 (AmountInput)

```
┌──────────────────────────────────────┐
│  You pay                             │
│  ┌──────────────────────────────┐    │
│  │  1.5                           │    │  amount: 24px Semibold
│  │           ≈ $2,745.20         │    │  fiat: 13px --text-secondary
│  └──────────────────────────────┘    │
│  Balance: 5.2 ETH                    │  balance: 12px, right
│  Network fee: ~$2.50                 │  fee: 13px, --text-secondary
└──────────────────────────────────────┘
```

**规格**:
- 金额字号: 24px Semibold
- 法币换算: 13px `--text-secondary`
- 余额行: 12px, 包含 "Max" 按钮（点击填入最大）
- 网络费: 13px，带 info icon

### 6.4 确认按钮 (PrimaryButton)

```css
/* 主按钮 */
.btn-primary {
  height: 48px;
  padding: 0 24px;
  font-size: 16px;
  font-weight: 600;
  border-radius: 8px;
  background: var(--color-brand);    /* #F0B90B */
  color: var(--text-inverse);        /* #0B0E11 dark mode */
  transition: all 0.15s ease;
  cursor: pointer;
}
.btn-primary:hover   { background: var(--color-brand-hover); }
.btn-primary:active  { background: var(--color-brand-active); }
.btn-primary:disabled { opacity: 0.35; cursor: not-allowed; }
```

**规格**:
- 高度: 48px
- 圆角: 8px
- 背景: `--color-brand` (#F0B90B)
- 文字: 16px Bold, 反色
- Hover: 亮度 +5%
- Disabled: `opacity: 0.35`, cursor: not-allowed
- Min-width: 160px (桌面端)、100% (移动端)

### 6.5 交易进度 (StepIndicator)

```
  Lock tokens            Relayers sign         Receive tokens
  on Ethereum            the transfer          on BNB Chain

     ● ────────── ● ────────── ○
  [active]     [active]     [pending]

  Step 1/3 · Locking tokens on Ethereum...
  Transaction hash: 0xabcd...1234
```

**规格**:
- 步骤指示器: 圆点 12px + 连接线 2px
- Active: `--color-brand`
- Completed: `--color-success`
- Pending: `--border-primary`
- 状态文字: 14px, `--text-secondary`
- Tx Hash: 12px mono, 可点击链接

### 6.6 状态反馈 (StatusAlert)

```
┌──────────────────────────────────────────┐
│  ✅   Transaction submitted              │
│      Your tokens will arrive in ~3 min  │
│      View on explorer →                 │
└──────────────────────────────────────────┘

┌──────────────────────────────────────────┐
│  ⚠️   Network congested                  │
│      Estimated delay: 5-10 minutes      │
│      [Close]                             │
└──────────────────────────────────────────┘

┌──────────────────────────────────────────┐
│  ❌   Transaction failed                 │
│      Insufficient gas on BNB Chain      │
│      [Try again]                         │
└──────────────────────────────────────────┘
```

---

## 七、响应式断点

```css
/* 移动优先 */
/* 默认: < 640px (单栏, 全宽) */
/* sm */  @media (min-width: 640px)  { ... }
/* md */  @media (min-width: 768px)  { ... }
/* lg */  @media (min-width: 1024px) { ... }
/* xl */  @media (min-width: 1280px) { ... }
```

**布局策略**:
| 断点 | 布局 | 卡片宽度 |
|------|------|----------|
| < 640px | 单栏，全宽 | 100% - 32px |
| 640-1024px | 单栏，居中 | 480px |
| > 1024px | 居中单卡片 | 480px |

> 跨链桥是单一任务流，不需要多栏布局。始终居中单卡片。

---

## 八、动画与过渡

```css
--transition-fast:   150ms ease;
--transition-normal: 250ms ease;
--transition-slow:   350ms ease;

/* 常用 */
transition: background var(--transition-fast),
            border var(--transition-fast),
            opacity var(--transition-fast);
```

**规范**:
- 按钮颜色变化: 150ms
- Card hover 阴影: 250ms
- Modal 弹出: 250ms + `scale(0.95 → 1)` + `opacity(0 → 1)`
- Dropdown: 150ms + `translateY(-4px → 0) + opacity(0 → 1)`

---

## 九、页面布局模板

```
┌─────────────────────────────────────────────────┐
│                   Header Bar                    │  56px
│  [Logo] 0xAINet Bridge    [Connect Wallet]      │
├─────────────────────────────────────────────────┤
│                                                 │
│            ┌─────────────────────┐              │
│            │                     │              │
│            │   Bridge Card       │              │
│            │   ┌───────────────┐ │              │  min-h:
│            │   │ From: ETH  ▼  │ │              │   auto
│            │   └───────────────┘ │              │
│            │        ↕ Swap       │              │
│            │   ┌───────────────┐ │              │
│            │   │ To:   BSC  ▼  │ │              │
│            │   └───────────────┘ │              │
│            │                     │              │
│            │   Amount: 0.00     │              │
│            │   Network fee: $2  │              │
│            │                     │              │
│            │   [  Transfer  ]   │              │
│            │                     │              │
│            └─────────────────────┘              │
│                                                 │
│            Recent Transactions                  │
│            ┌─────────────────────┐              │
│            │ ETH→BSC 1.5 ETH ✓  │              │
│            └─────────────────────┘              │
│                                                 │
└─────────────────────────────────────────────────┘
```

**规格**:
- Header: 56px 高度, `--bg-card` 背景, 底部 1px `--border-primary`
- Bridge Card: max-width 480px, 居中, padding 24px, `--radius-xl` (16px)
- 卡片间距: `--space-8` (32px)
- 响应式: 移动端全宽-16px margin

---

*文档版本 v1.0 · 2026-07-11 · 架构师(Team3)*
*参考: Binance Exchange · Binance Web3 Wallet · Binance Swap*
