import { useAccount, useConnect, useDisconnect, useBalance, useWriteContract, useWaitForTransactionReceipt, usePublicClient } from 'wagmi'
import { injected } from 'wagmi/connectors'
import { useState, useEffect, useCallback, useRef } from 'react'
import { parseUnits, formatUnits, decodeEventLog } from 'viem'
import { sepolia } from 'wagmi/chains'
import { BRIDGE_ADDRESS, VERIFIER_ADDRESS, TOKENS, CHAINS, BRIDGE_ABI, ERC20_ABI } from './config'

// ─── Particles (v3: orange+red networked dots) ──────
function Particles() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = ref.current
    if (!c) return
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
        for (let j = i + 1; j < pts.length; j++)
          { const dx = pts[i].x - pts[j].x, dy = pts[i].y - pts[j].y, d = Math.sqrt(dx * dx + dy * dy); if (d < 100) { ctx.beginPath(); ctx.moveTo(pts[i].x, pts[i].y); ctx.lineTo(pts[j].x, pts[j].y); ctx.strokeStyle = `rgba(249,115,22,${0.03 * (1 - d / 100)})`; ctx.lineWidth = 0.4; ctx.stroke() } }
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

// ─── Token Select Modal ────────────────────────────
function TokenSelect({ open, onClose, selected, onSelect }: { open: boolean; onClose: () => void; selected: string; onSelect: (k: string) => void }) {
  if (!open) return null
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-hdr"><h3>Select Token</h3><button onClick={onClose} className="modal-close">✕</button></div>
        {Object.entries(TOKENS).map(([k, t]) => (
          <div key={k} className={`token-opt ${k === selected ? 'sel' : ''}`} onClick={() => { onSelect(k); onClose() }}>
            <div className="token-opt-icon">{t.symbol[0]}</div>
            <div className="token-opt-info"><div className="token-opt-sym">{t.symbol}</div><div className="token-opt-name">{t.name} · {t.address.slice(0, 6)}...{t.address.slice(-4)}</div></div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ─── Transaction History ──────────────────────────
interface TxRecord {
  hash: string; symbol: string; amount: string;
  sequence: number; status: 'pending' | 'done' | 'err';
  time: string; toChain: number
}
function TxHistory() {
  const [list, setList] = useState<TxRecord[]>([])
  const reload = () => {
    try { const s = localStorage.getItem('0xab_tx_history'); if (s) setList(JSON.parse(s)) } catch {}
  }
  useEffect(() => { reload(); window.addEventListener('storage', reload); return () => window.removeEventListener('storage', reload) }, [])
  if (!list.length) return <div className="tx-empty">Connect wallet to see your transfers</div>
  return (
    <div style={{ padding: '0 12px 12px' }}>
      {list.slice().reverse().slice(0, 20).map((tx, i) => (
        <div key={i} className="tx-item">
          <div style={{ flex: 1 }}>
            <div className="tx-amount">{tx.amount} {tx.symbol}</div>
            <div className="tx-desc">→ Chain {tx.toChain} · Seq #{tx.sequence}</div>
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

// ─── Chain Selector ────────────────────────────────
function ChainSelector({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  return (
    <select className="chain-sel" value={value} onChange={e => onChange(Number(e.target.value))}>
      {Object.entries(CHAINS).map(([k, c]) => <option key={k} value={c.chainId}>{c.name} (Chain {c.chainId})</option>)}
    </select>
  )
}

// ─── padding helpers ───────────────────────────────
function padToBytes32(addr: string): `0x${string}` {
  if (!addr.startsWith('0x')) addr = '0x' + addr
  return ('0x' + addr.slice(2).padStart(64, '0')) as `0x${string}`
}

// ─── Main App ──────────────────────────────────────
export default function BridgeApp() {
  const { address, isConnected } = useAccount()
  const { writeContractAsync, isPending: isWriting } = useWriteContract()
  const publicClient = usePublicClient()
  const [fromToken, setFromToken] = useState('TUSDT')
  const [amount, setAmount] = useState('')
  const [toChainId, setToChainId] = useState(CHAINS.OXACHAIN_L1.chainId)
  const [toAddress, setToAddress] = useState('')
  const [step, setStep] = useState(-1) // -1=idle, 0=Approve, 1=Lock, 3=Done
  const [tokenModal, setTokenModal] = useState(false)
  const [txResult, setTxResult] = useState<{ seq: number; hash: string } | null>(null)
  const [bridgePaused, setBridgePaused] = useState(false)
  const [verifier, setVerifier] = useState<string | null>(null)
  const [chainName, setChainName] = useState('')

  const token = TOKENS[fromToken as keyof typeof TOKENS]
  const { data: balance } = useBalance({ address, token: token?.address as `0x${string}`, query: { enabled: isConnected } })

  // Load chain info
  useEffect(() => {
    if (!publicClient) return
    Promise.all([
      publicClient.readContract({ address: BRIDGE_ADDRESS, abi: BRIDGE_ABI, functionName: 'bridgePaused' }),
      publicClient.readContract({ address: BRIDGE_ADDRESS, abi: BRIDGE_ABI, functionName: 'bridgeVerifier' }),
      publicClient.readContract({ address: BRIDGE_ADDRESS, abi: BRIDGE_ABI, functionName: 'bridgeChainId' }),
    ]).then(([paused, v, cid]) => {
      setBridgePaused(paused as boolean)
      setVerifier(v as string)
      setChainName(`Chain ${cid}`)
    }).catch(() => {})
  }, [publicClient])

  // Pre-fill toAddress with own address
  useEffect(() => {
    if (address && !toAddress) setToAddress(address)
  }, [address])

  // Listen for onchain events
  useEffect(() => {
    if (!publicClient || !address) return
    const unwatch = publicClient.watchContractEvent({
      address: BRIDGE_ADDRESS,
      abi: BRIDGE_ABI,
      eventName: 'LogTransfer',
      onLogs(logs) {
        for (const log of logs) {
          const seq = Number((log as any).args?.sequence ?? 0)
          if (!seq) continue
          try {
            const raw = localStorage.getItem('0xab_tx_history') || '[]'
            const list: TxRecord[] = JSON.parse(raw)
            const updated = list.map(tx => tx.sequence === seq ? { ...tx, status: 'done' as const } : tx)
            localStorage.setItem('0xab_tx_history', JSON.stringify(updated))
            window.dispatchEvent(new Event('storage'))
          } catch {}
        }
      },
      fromBlock: 0n,
    })
    return () => { unwatch() }
  }, [publicClient, address])

  // Save tx helper
  const saveTx = useCallback((tx: TxRecord) => {
    try {
      const raw = localStorage.getItem('0xab_tx_history') || '[]'
      const list: TxRecord[] = JSON.parse(raw)
      list.push(tx)
      localStorage.setItem('0xab_tx_history', JSON.stringify(list))
      window.dispatchEvent(new Event('storage'))
    } catch {}
  }, [])

  const handleBridge = async () => {
    if (!address || !amount) return
    const parsed = parseUnits(amount, token.decimals)
    setTxResult(null)

    try {
      // Step 0: Approve
      setStep(0)
      const allowance = await publicClient!.readContract({
        address: token.address, abi: ERC20_ABI, functionName: 'allowance', args: [address, BRIDGE_ADDRESS],
      })
      if ((allowance as bigint) < parsed) {
        await writeContractAsync({
          address: token.address, abi: ERC20_ABI, functionName: 'approve', args: [BRIDGE_ADDRESS, parsed],
          chainId: sepolia.id,
        })
      }

      // Step 1: Lock / transferTokens
      setStep(1)
      const recipient = padToBytes32(toAddress || address!)
      const hash = await writeContractAsync({
        address: BRIDGE_ADDRESS, abi: BRIDGE_ABI, functionName: 'transferTokens',
        args: [token.address, parsed, toChainId, recipient, 0],
        chainId: sepolia.id,
      })

      // Wait for receipt & parse LogTransfer
      const receipt = await publicClient!.waitForTransactionReceipt({ hash })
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
        sequence: seq, status: 'pending',
        time: new Date().toLocaleTimeString(),
        toChain: toChainId,
      })
    } catch (e: any) {
      console.error('Bridge failed:', e)
      setStep(-1)
      saveTx({
        hash: '', symbol: token.symbol, amount,
        sequence: 0, status: 'err',
        time: new Date().toLocaleTimeString(),
        toChain: toChainId,
      })
    }
  }

  const targetChain = Object.values(CHAINS).find(c => c.chainId === toChainId)?.name || 'Unknown'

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
            <span>{bridgePaused ? 'Sepolia ⚠ PAUSED' : 'Sepolia ✅'}</span>
          </div>
          <ConnectButton />
        </div>
      </nav>

      <div className="app-container">
        {/* Contract Panel */}
        <div className="contract-panel">
          <div className="contract-row"><span className="lbl">Bridge</span><span className="val"><a href={`https://sepolia.etherscan.io/address/${BRIDGE_ADDRESS}`} target="_blank">{BRIDGE_ADDRESS.slice(0,8)}...{BRIDGE_ADDRESS.slice(-6)}</a></span></div>
          <div className="contract-row"><span className="lbl">Verifier</span><span className="val"><a href={`https://sepolia.etherscan.io/address/${VERIFIER_ADDRESS}`} target="_blank">{VERIFIER_ADDRESS.slice(0,8)}...{VERIFIER_ADDRESS.slice(-6)}</a></span></div>
          <div className="contract-row"><span className="lbl">Relayer</span><span className="val">1-of-1 ECDSA</span></div>
          {verifier && <div className="contract-row"><span className="lbl">Chain</span><span className="val">{chainName}</span></div>}
        </div>

        {/* Bridge + TX Layout */}
        <div className="bridge-layout">

          {/* BRIDGE CARD */}
          <div className="bridge-card">
            <div className="bridge-card-header">
              <div className="bridge-card-title">Bridge Tokens</div>
              <div className="chain-tag">Sepolia Testnet</div>
            </div>

            {/* From Token */}
            <div className="token-group">
              <div className="token-group-header">
                <div className="token-group-label">You Send</div>
                <div className="token-group-label" style={{ color: 'var(--text-secondary)' }}>
                  Balance: {balance ? Number(balance.formatted).toFixed(4) : '--'} {token.symbol}
                </div>
              </div>
              <div className="token-group-body">
                <input
                  type="text" className="token-amount" placeholder="0.00"
                  value={amount} onChange={e => setAmount(e.target.value)}
                />
                <div className="token-selector" onClick={() => setTokenModal(true)} title="Click to change token">
                  <span>{token.symbol}</span>
                </div>
              </div>
            </div>

            {/* Arrow + To Chain selector */}
            <div style={{ textAlign: 'center', margin: '8px 0' }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--orange)" strokeWidth="2">
                <line x1="12" y1="5" x2="12" y2="19"/><polyline points="19,12 12,19 5,12"/>
              </svg>
            </div>

            <div className="token-group">
              <div className="token-group-header"><div className="token-group-label">To Network</div></div>
              <ChainSelector value={toChainId} onChange={setToChainId} />
            </div>

            <div className="token-group">
              <div className="token-group-header"><div className="token-group-label">Recipient Address</div></div>
              <div className="token-group-body">
                <input
                  type="text" className="token-amount" placeholder="0x..."
                  value={toAddress} onChange={e => setToAddress(e.target.value)}
                  style={{ fontSize: 13, fontFamily: 'monospace', fontWeight: 500 }}
                />
              </div>
            </div>

            {/* Bridge Button */}
            <button
              className={`btn-bridge ${txResult ? 'ok' : ''}`}
              onClick={handleBridge}
              disabled={!isConnected || !amount || isWriting}
            >
              {!isConnected ? 'Connect Wallet First' :
               isWriting ? (step === 0 ? 'Approving...' : 'Locking...') :
               txResult ? `✅ Done — Seq #${txResult.seq}` :
               `Bridge ${token.symbol}`}
            </button>

            {/* Progress */}
            <div className="progress-bar" id="progressBar">
              <div className={`progress-step ${step >= 0 ? 'on' : ''} ${step > 0 ? 'ok' : ''}`}><div className="progress-dot" />Approve</div>
              <div className="progress-line" />
              <div className={`progress-step ${step >= 1 ? 'on' : ''} ${step > 1 ? 'ok' : ''}`}><div className="progress-dot" />Lock</div>
              <div className="progress-line" />
              <div className={`progress-step ${step >= 1 ? (txResult ? 'on' : '') : ''} ${step >= 3 ? 'ok' : ''}`}><div className="progress-dot" />Relayer Sign</div>
              <div className="progress-line" />
              <div className={`progress-step ${step >= 3 ? 'ok' : ''}`}><div className="progress-dot" />Done</div>
            </div>

            {txResult && (
              <div style={{ marginTop: 12, padding: '10px 14px', borderRadius: 'var(--radius-sm)', background: 'var(--success-bg)', border: '1px solid var(--success)', fontSize: 13 }}>
                ✅ Submitted!{' '}
                <a href={`https://sepolia.etherscan.io/tx/${txResult.hash}`} target="_blank" style={{ color: 'var(--success)', fontWeight: 600 }}>View on Etherscan ↗</a>
              </div>
            )}
          </div>

          {/* TX HISTORY */}
          <div className="tx-panel">
            <div className="tx-panel-header">
              <div className="tx-panel-title">Transaction History</div>
            </div>
            <TxHistory />
          </div>
        </div>
      </div>

      <TokenSelect open={tokenModal} onClose={() => setTokenModal(false)} selected={fromToken} onSelect={setFromToken} />
    </>
  )
}
