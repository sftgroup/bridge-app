import { useAccount, useConnect, useDisconnect, useBalance, useWriteContract, usePublicClient, useSwitchChain } from 'wagmi'
import { injected } from 'wagmi/connectors'
import { useState, useEffect, useCallback, useRef } from 'react'
import { parseUnits, formatUnits, decodeEventLog } from 'viem'
import { sepolia, bscTestnet } from 'wagmi/chains'
import {
  CHAINS, SOURCE_CHAINS, getDestinationChains, getBridgeMode,
  BRIDGE_MODES, BRIDGE_ABI, ERC20_ABI, WRAPPED_TOKENS,
  type SourceChainKey, type ChainConfig,
} from './config'

// ─── Custom L1 Chain Config for wagmi ───────────────
const oxaChainL1 = {
  id: 19505,
  name: 'OxaChain L1',
  nativeCurrency: { name: 'OxaCoin', symbol: 'OXA', decimals: 18 },
  rpcUrls: { default: { http: [CHAINS.L1.rpcUrl] } },
} as const

// ─── Particles ──────────────────────────────────────
function Particles() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = ref.current; if (!c) return
    const ctx = c.getContext('2d')!
    let w = 0, h = 0, raf = 0
    const resize = () => { w = c.width = window.innerWidth; h = c.height = window.innerHeight }
    resize(); window.addEventListener('resize', resize)
    class P {
      x!: number; y!: number; s!: number; sp!: number; o!: number; hue!: string
      constructor() { this.reset(); this.y = Math.random() * h }
      reset() { this.x = Math.random() * w; this.y = -10; this.s = Math.random() * 2 + 0.5; this.sp = Math.random() * 0.5 + 0.15; this.o = Math.random() * 0.4 + 0.08; this.hue = Math.random() > 0.5 ? '249,115,22' : '239,68,68' }
      up() { this.y += this.sp; if (this.y > h + 10) { this.reset(); this.y = -10 } }
      draw() { ctx.beginPath(); ctx.arc(this.x, this.y, this.s, 0, Math.PI * 2); ctx.fillStyle = `rgba(${this.hue},${this.o})`; ctx.fill() }
    }
    const pts = Array.from({ length: 100 }, () => new P())
    const loop = () => {
      ctx.clearRect(0, 0, w, h)
      pts.forEach(p => { p.up(); p.draw() })
      for (let i = 0; i < pts.length; i++)
        for (let j = i + 1; j < pts.length; j++) {
          const dx = pts[i].x - pts[j].x, dy = pts[i].y - pts[j].y, d = Math.sqrt(dx * dx + dy * dy)
          if (d < 100) { ctx.beginPath(); ctx.moveTo(pts[i].x, pts[i].y); ctx.lineTo(pts[j].x, pts[j].y); ctx.strokeStyle = `rgba(249,115,22,${0.03 * (1 - d / 100)})`; ctx.lineWidth = 0.4; ctx.stroke() }
        }
      raf = requestAnimationFrame(loop)
    }
    loop()
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize) }
  }, [])
  return <canvas ref={ref} className="particles" />
}

// ─── Connect Button ──────────────────────────────
function ConnectButton() {
  const { address, isConnected } = useAccount()
  const { connect } = useConnect()
  const { disconnect } = useDisconnect()
  if (isConnected && address) {
    return (
      <button onClick={() => disconnect()} className="wallet-btn on">
        <span className="wallet-dot" />{address.slice(0, 6)}...{address.slice(-4)}
      </button>
    )
  }
  return (
    <button onClick={() => connect({ connector: injected() })} className="wallet-btn">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="16" y1="12" x2="20" y2="12"/></svg>
      Connect Wallet
    </button>
  )
}

// ─── Token Select ──────────────────────────────────
function TokenSelect({ open, onClose, tokens, selected, onSelect }: {
  open: boolean; onClose: () => void; tokens: Record<string, any>; selected: string; onSelect: (k: string) => void
}) {
  if (!open) return null
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-hdr"><h3>Select Token</h3><button onClick={onClose} className="modal-close">✕</button></div>
        {Object.entries(tokens).map(([k, t]) => (
          <div key={k} className={`token-opt ${k === selected ? 'sel' : ''}`} onClick={() => { onSelect(k); onClose() }}>
            <div className="token-opt-icon">{t.symbol[0]}</div>
            <div className="token-opt-info"><div className="token-opt-sym">{t.symbol}</div><div className="token-opt-name">{t.name} · {t.address.slice(0, 6)}...{t.address.slice(-4)}</div></div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ─── History ───────────────────────────────────────
interface TxRecord { hash: string; symbol: string; amount: string; fromChain: string; toChain: string; sequence: number; mode: string; status: 'pending' | 'done' | 'err'; time: string }
function TxHistory() {
  const [list, setList] = useState<TxRecord[]>([])
  const reload = () => { try { const s = localStorage.getItem('0xab_tx_history'); if (s) setList(JSON.parse(s)) } catch {} }
  useEffect(() => { reload(); window.addEventListener('storage', reload); return () => window.removeEventListener('storage', reload) }, [])
  if (!list.length) return <div className="tx-empty">Connect wallet to see your transfers</div>
  return (
    <div style={{ padding: '0 12px 12px' }}>
      {list.slice().reverse().slice(0, 20).map((tx, i) => (
        <div key={i} className="tx-item">
          <div style={{ flex: 1 }}>
            <div className="tx-amount">{tx.amount} {tx.symbol}</div>
            <div className="tx-desc">{tx.fromChain} → {tx.toChain} · {tx.mode} · Seq #{tx.sequence}</div>
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <div className="tx-time">{tx.time}</div>
            <span className={`tx-tag ${tx.status === 'done' ? 'ok' : tx.status === 'err' ? 'err' : 'wait'}`}>
              {tx.status === 'done' ? 'DONE' : tx.status === 'err' ? 'FAIL' : 'PENDING'}
            </span>
          </div>
        </div>
      ))}
    </div>
  )
}

// ─── MAP CHAIN ID → wagmi chain ────────────────────
const wagmiChainById: Record<number, any> = {
  11155111: sepolia,
  19505: oxaChainL1,
  97: bscTestnet,
}

function padToBytes32(addr: string): `0x${string}` {
  if (!addr.startsWith('0x')) addr = '0x' + addr
  return ('0x' + addr.slice(2).padStart(64, '0')) as `0x${string}`
}

// ─── Main App ──────────────────────────────────────
export default function BridgeApp() {
  const { address, isConnected, chainId: walletChain } = useAccount()
  const { writeContractAsync, isPending: isWriting } = useWriteContract()
  const { switchChain } = useSwitchChain()
  const publicClient = usePublicClient()

  // ── State ──
  const [sourceKey, setSourceKey] = useState<SourceChainKey>('SEPOLIA')
  const [destKey, setDestKey] = useState('L1')
  const [fromToken, setFromToken] = useState('TUSDT')
  const [amount, setAmount] = useState('')
  const [toAddress, setToAddress] = useState('')
  const [step, setStep] = useState(-1)
  const [tokenModal, setTokenModal] = useState(false)
  const [txResult, setTxResult] = useState<{ seq: number; hash: string } | null>(null)
  const [bridgePaused, setBridgePaused] = useState(false)

  const sourceChain = CHAINS[sourceKey]
  const destChain = CHAINS[destKey]
  const destOptions = getDestinationChains(sourceKey)
  const token = sourceChain.tokens[fromToken]
  const mode = getBridgeMode(fromToken, sourceKey, destKey)

  // read balance
  const { data: balance } = useBalance({
    address,
    token: token?.address as `0x${string}` | undefined,
    query: { enabled: isConnected && !!token },
    chainId: sourceChain.chainId,
  })

  // Sync wallet chain → source
  useEffect(() => {
    if (!walletChain) return
    for (const k of SOURCE_CHAINS) {
      if (CHAINS[k].chainId === walletChain) { setSourceKey(k as SourceChainKey); return }
    }
  }, [walletChain])

  // Update dest when source changes
  useEffect(() => {
    const opts = getDestinationChains(sourceKey)
    if (opts.length && !opts.find(o => o.key === destKey)) setDestKey(opts[0].key)
  }, [sourceKey])

  // Auto-switch wallet to source chain
  useEffect(() => {
    if (!isConnected || !walletChain) return
    if (walletChain !== sourceChain.chainId) {
      const target = wagmiChainById[sourceChain.chainId]
      if (target) switchChain({ chainId: target.id })
    }
  }, [sourceKey, isConnected])

  // Pre-fill toAddress
  useEffect(() => { if (address && !toAddress) setToAddress(address) }, [address])

  // Load bridge paused status from PUBLIC client
  useEffect(() => {
    const pc = publicClient
    if (!pc) return
    ;(async () => {
      try {
        // always read from the source chain's bridge
        const paused = await pc.readContract({
          address: sourceChain.bridgeAddress, abi: BRIDGE_ABI, functionName: 'bridgePaused', chainId: sourceChain.chainId,
        }) as boolean
        setBridgePaused(paused)
      } catch {}
    })()
  }, [publicClient, sourceKey])

  // Listen onchain events — watchContractEvent needs specific chain
  useEffect(() => {
    if (!publicClient || !address) return
    const pc = publicClient
    let unwatch: (() => void) | undefined
    const setup = async () => {
      unwatch = pc.watchContractEvent({
        address: sourceChain.bridgeAddress, abi: BRIDGE_ABI, eventName: 'LogTransfer',
        onLogs(logs) {
          for (const log of logs) {
            try {
              const seq = Number((log as any).args?.sequence ?? 0)
              if (!seq) continue
              const raw = localStorage.getItem('0xab_tx_history') || '[]'
              const list: TxRecord[] = JSON.parse(raw)
              const updated = list.map(tx => tx.sequence === seq && tx.fromChain === sourceChain.shortName ? { ...tx, status: 'done' as const } : tx)
              localStorage.setItem('0xab_tx_history', JSON.stringify(updated))
              window.dispatchEvent(new Event('storage'))
            } catch {}
          }
        },
      })
    }
    setup()
    return () => { if (unwatch) unwatch() }
  }, [publicClient, address, sourceKey])

  // Save tx
  const saveTx = useCallback((tx: TxRecord) => {
    try {
      const raw = localStorage.getItem('0xab_tx_history') || '[]'
      const list: TxRecord[] = JSON.parse(raw)
      list.push(tx)
      localStorage.setItem('0xab_tx_history', JSON.stringify(list))
      window.dispatchEvent(new Event('storage'))
    } catch {}
  }, [])

  // ── Bridge ──
  const handleBridge = async () => {
    if (!address || !amount || !token) return
    const parsed = parseUnits(amount, token.decimals)
    setTxResult(null)
    const pc = publicClient
    if (!pc) return

    try {
      // Step 0: Approve
      setStep(0)
      const allowance = await pc.readContract({
        address: token.address, abi: ERC20_ABI, functionName: 'allowance', args: [address, sourceChain.bridgeAddress],
        chainId: sourceChain.chainId,
      }) as bigint
      if (allowance < parsed) {
        await writeContractAsync({
          address: token.address, abi: ERC20_ABI, functionName: 'approve',
          args: [sourceChain.bridgeAddress, parsed], chainId: sourceChain.chainId,
        })
      }

      // Step 1: transferTokens (lock)
      setStep(1)
      const recipient = padToBytes32(toAddress || address!)
      const hash = await writeContractAsync({
        address: sourceChain.bridgeAddress, abi: BRIDGE_ABI, functionName: 'transferTokens',
        args: [token.address, parsed, destChain.chainId, recipient, 0],
        chainId: sourceChain.chainId,
      })

      // Wait receipt
      const receipt = await pc.waitForTransactionReceipt({ hash, chainId: sourceChain.chainId })
      let seq = 0
      for (const log of receipt.logs) {
        try {
          const decoded = decodeEventLog({ abi: BRIDGE_ABI, data: log.data, topics: log.topics })
          if (decoded.eventName === 'LogTransfer') { seq = Number((decoded.args as any).sequence); break }
        } catch {}
      }

      setStep(3)
      setTxResult({ seq, hash })

      saveTx({
        hash, symbol: token.symbol, amount,
        fromChain: sourceChain.shortName, toChain: destChain.shortName,
        sequence: seq, mode: mode.name, status: 'pending',
        time: new Date().toLocaleTimeString(),
      })
    } catch (e: any) {
      console.error('Bridge failed:', e)
      setStep(-1)
      saveTx({
        hash: '', symbol: token.symbol, amount,
        fromChain: sourceChain.shortName, toChain: destChain.shortName,
        sequence: 0, mode: mode.name, status: 'err',
        time: new Date().toLocaleTimeString(),
      })
    }
  }

  return (
    <>
      <Particles />
      {/* Nav */}
      <nav className="nav">
        <div className="nav-brand">
          <div className="nav-logo">🌉</div>
          <div className="nav-title">0xAINet <span>Bridge</span></div>
        </div>
        <div className="nav-right">
          <div className="nav-status">
            <span className={`nav-status-dot ${bridgePaused ? 'paused' : ''}`} />
            <span>{sourceChain.shortName}{bridgePaused ? ' ⚠ PAUSED' : ' ✅'}</span>
          </div>
          <ConnectButton />
        </div>
      </nav>

      <div className="app-container">
        {/* Contract Panel */}
        <div className="contract-panel">
          <div className="contract-row"><span className="lbl">Bridge</span><span className="val"><a href={`${sourceChain.explorerUrl || '#'}/address/${sourceChain.bridgeAddress}`} target="_blank">{sourceChain.bridgeAddress.slice(0, 8)}...{sourceChain.bridgeAddress.slice(-6)}</a></span></div>
          <div className="contract-row"><span className="lbl">Verifier</span><span className="val"><a href={`${sourceChain.explorerUrl || '#'}/address/${sourceChain.verifierAddress}`} target="_blank">{sourceChain.verifierAddress.slice(0, 8)}...{sourceChain.verifierAddress.slice(-6)}</a></span></div>
          <div className="contract-row"><span className="lbl">Relayer</span><span className="val">1-of-1 ECDSA</span></div>
          <div className="contract-row"><span className="lbl">Mode</span><span className="val" style={{ color: 'var(--orange-light)', fontWeight: 600 }}>{mode.name} — {mode.desc}</span></div>
        </div>

        <div className="bridge-layout">
          {/* Bridge Card */}
          <div className="bridge-card">
            <div className="bridge-card-header">
              <div className="bridge-card-title">Bridge Tokens</div>
              <div className="chain-tag">
                {sourceChain.shortName} → {destChain.shortName}
              </div>
            </div>

            {/* Source Chain */}
            <div className="chain-switch-row">
              <span className="token-group-label">From</span>
              <select className="chain-sel" value={sourceKey} onChange={e => setSourceKey(e.target.value as SourceChainKey)}>
                {SOURCE_CHAINS.map(k => <option key={k} value={k}>{CHAINS[k].name} (Chain {CHAINS[k].chainId})</option>)}
              </select>
            </div>

            {/* Token Input */}
            <div className="token-group">
              <div className="token-group-header">
                <div className="token-group-label">You Send</div>
                <div className="token-group-label" style={{ color: 'var(--text-secondary)' }}>
                  Balance: {balance ? Number(balance.formatted).toFixed(4) : '--'} {token?.symbol}
                </div>
              </div>
              <div className="token-group-body">
                <input type="text" className="token-amount" placeholder="0.00" value={amount} onChange={e => setAmount(e.target.value)} />
                <div className="token-selector" onClick={() => setTokenModal(true)} title="Click to change token">
                  <span>{token?.symbol ?? 'Select'}</span>
                </div>
              </div>
            </div>

            {/* Arrow */}
            <div style={{ textAlign: 'center', margin: '6px 0' }}>
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--orange)" strokeWidth="2">
                <line x1="12" y1="5" x2="12" y2="19"/><polyline points="19,12 12,19 5,12"/>
              </svg>
            </div>

            {/* Dest Chain */}
            <div className="chain-switch-row">
              <span className="token-group-label">To</span>
              <select className="chain-sel" value={destKey} onChange={e => setDestKey(e.target.value)}>
                {destOptions.map(o => <option key={o.key} value={o.key}>{o.chain.name} (Chain {o.chain.chainId})</option>)}
              </select>
            </div>

            {/* Recipient */}
            <div className="token-group">
              <div className="token-group-header"><div className="token-group-label">Recipient Address</div></div>
              <div className="token-group-body">
                <input type="text" className="token-amount" placeholder="0x..." value={toAddress} onChange={e => setToAddress(e.target.value)}
                  style={{ fontSize: 13, fontFamily: 'monospace', fontWeight: 500 }} />
              </div>
            </div>

            {/* Mode indicator */}
            <div style={{ marginBottom: 8, padding: '8px 12px', borderRadius: 'var(--radius-sm)', background: 'var(--orange-glow)', border: '1px solid rgba(249,115,22,0.15)', fontSize: 12, color: 'var(--orange-light)' }}>
              🔄 <strong>Mode:</strong> {mode.name} — {mode.desc}
            </div>

            {/* Bridge Button */}
            <button className={`btn-bridge ${txResult ? 'ok' : ''}`} onClick={handleBridge} disabled={!isConnected || !amount || isWriting}>
              {!isConnected ? 'Connect Wallet First' :
               isWriting ? (step === 0 ? 'Approving...' : 'Locking...') :
               txResult ? `✅ Done — Seq #${txResult.seq}` :
               `Bridge ${token?.symbol ?? 'Tokens'}`}
            </button>

            {/* Progress */}
            <div className="progress-bar">
              <div className={`progress-step ${step >= 0 ? 'on' : ''} ${step > 0 ? 'ok' : ''}`}><div className="progress-dot" />Approve</div>
              <div className="progress-line" />
              <div className={`progress-step ${step >= 1 ? 'on' : ''} ${step > 1 ? 'ok' : ''}`}><div className="progress-dot" />Lock</div>
              <div className="progress-line" />
              <div className={`progress-step ${step > 1 && !txResult ? 'on' : ''} ${step >= 3 ? 'ok' : ''}`}><div className="progress-dot" />Relayer</div>
              <div className="progress-line" />
              <div className={`progress-step ${step >= 3 ? 'ok' : ''}`}><div className="progress-dot" />Done</div>
            </div>

            {txResult && (
              <div style={{ marginTop: 12, padding: '10px 14px', borderRadius: 'var(--radius-sm)', background: 'var(--success-bg)', border: '1px solid var(--success)', fontSize: 13 }}>
                ✅ Submitted!{' '}
                {sourceChain.explorerUrl && (
                  <a href={`${sourceChain.explorerUrl}/tx/${txResult.hash}`} target="_blank" style={{ color: 'var(--success)', fontWeight: 600 }}>View on Explorer ↗</a>
                )}
              </div>
            )}
          </div>

          {/* TX History */}
          <div className="tx-panel">
            <div className="tx-panel-header"><div className="tx-panel-title">Transaction History</div></div>
            <TxHistory />
          </div>
        </div>
      </div>

      <TokenSelect open={tokenModal} onClose={() => setTokenModal(false)} tokens={sourceChain.tokens} selected={fromToken} onSelect={setFromToken} />
    </>
  )
}
