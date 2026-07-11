import { useAccount, useConnect, useDisconnect, useBalance, useWriteContract, useWaitForTransactionReceipt, useReadContract } from 'wagmi'
import { injected } from 'wagmi/connectors'
import { useState, useEffect, useCallback } from 'react'
import { parseUnits, formatUnits, isHex, hexToBytes } from 'viem'

// viem-compatible zero-padding (avoids version-specific exports)
function padToBytes(value: string, size: number): `0x${string}` {
  const hex = value.startsWith('0x') ? value.slice(2) : value
  return ('0x' + hex.padStart(size * 2, '0')) as `0x${string}`
}
import { sepolia } from 'wagmi/chains'
import { BRIDGE_ADDRESS, TOKENS, CHAINS, BRIDGE_ABI, ERC20_ABI } from './config'

// Web3-aware components using wagmi hooks
export function ConnectButton() {
  const { address, isConnected } = useAccount()
  const { connect } = useConnect()
  const { disconnect } = useDisconnect()

  if (isConnected && address) {
    return (
      <button onClick={() => disconnect()} className="wallet-btn connected">
        <ConnectedDot />
        {address.slice(0, 6)}...{address.slice(-4)}
      </button>
    )
  }

  return (
    <button onClick={() => connect({ connector: injected() })} className="wallet-btn">
      <WalletIcon /> Connect Wallet
    </button>
  )
}

function ConnectedDot() {
  return <span style={{ color: 'var(--success)', marginRight: 6 }}>●</span>
}

function WalletIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ marginRight: 8 }}>
      <rect x="2" y="5" width="20" height="14" rx="2" />
      <line x1="16" y1="12" x2="20" y2="12" />
    </svg>
  )
}

// Token selector with wagmi balance
function TokenSelector({ tokenKey, onSelect, selected }: { tokenKey: string; onSelect: (k: string) => void; selected: string }) {
  const { address } = useAccount()
  const token = TOKENS[selected as keyof typeof TOKENS]
  const { data: balance } = useBalance({ address, token: token?.address as `0x${string}` })

  return (
    <div className="token-selector">
      <select value={selected} onChange={e => onSelect(e.target.value)}>
        {Object.entries(TOKENS).map(([key, t]) => (
          <option key={key} value={key}>{t.symbol}</option>
        ))}
      </select>
      {address && (
        <span className="balance">
          Balance: {balance ? Number(balance.formatted).toFixed(4) : '0'} {token?.symbol}
        </span>
      )}
    </div>
  )
}

// Chain selector
function ChainSelector({ value, onChange }: { value: number; onChange: (id: number) => void }) {
  return (
    <select className="chain-select" value={value} onChange={e => onChange(Number(e.target.value))}>
      {Object.entries(CHAINS).map(([key, c]) => (
        <option key={key} value={c.chainId}>{c.name} ({c.chainId})</option>
      ))}
    </select>
  )
}

// Main Bridge App
export default function BridgeApp() {
  const { address, isConnected } = useAccount()
  const { writeContract, data: hash, isPending: isWriting } = useWriteContract()
  const [fromToken, setFromToken] = useState('TUSDT')
  const [amount, setAmount] = useState('')
  const [toChainId, setToChainId] = useState(CHAINS.OXACHAIN_L1.chainId)
  const [toAddress, setToAddress] = useState('')
  const [step, setStep] = useState<'idle' | 'approving' | 'transferring' | 'done'>('idle')
  const [txHistory, setTxHistory] = useState<TxRecord[]>([])

  const token = TOKENS[fromToken as keyof typeof TOKENS]

  // Load history from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem('bridge_tx_history')
      if (saved) setTxHistory(JSON.parse(saved))
    } catch {}
  }, [])

  const saveTx = (tx: TxRecord) => {
    const updated = [tx, ...txHistory].slice(0, 20)
    setTxHistory(updated)
    localStorage.setItem('bridge_tx_history', JSON.stringify(updated))
  }

  const { isLoading: isWaiting, isSuccess: txConfirmed } = useWaitForTransactionReceipt({ hash })

  useEffect(() => {
    if (txConfirmed && step === 'transferring') {
      setStep('done')
      saveTx({ hash: hash!, token: token.symbol, amount, toChainId, timestamp: Date.now() })
    }
  }, [txConfirmed])

  const handleBridge = useCallback(async () => {
    if (!address || !amount) return
    const parsedAmount = parseUnits(amount, token.decimals)
    
    // Step 1: Approve
    setStep('approving')
    writeContract({
      address: token.address,
      abi: ERC20_ABI,
      functionName: 'approve',
      args: [BRIDGE_ADDRESS, parsedAmount],
      chainId: sepolia.id,
    })
    
    setTimeout(() => {
      setStep('transferring')
      writeContract({
        address: BRIDGE_ADDRESS,
        abi: BRIDGE_ABI,
        functionName: 'transferTokens',
        args: [
          token.address,
          parsedAmount,
          toChainId,
          padToBytes(toAddress as `0x${string}` || '0x0000000000000000000000000000000000000000', 32),
          0,
        ],
        chainId: sepolia.id,
      })
    }, 2000) // wait for approve tx
  }, [address, amount, token, toChainId, toAddress, writeContract])

  return (
    <div className="bridge-app">
      <header className="bridge-header">
        <div className="logo">
          <span className="logo-icon">🌉</span>
          <span className="logo-text">0xAInet Bridge</span>
          <span className="badge">Sepolia</span>
        </div>
        <ConnectButton />
      </header>

      <div className="bridge-card">
        <div className="card-header">
          <h2>Cross-Chain Transfer</h2>
          <p className="subtitle">Powered by wagmi + viem</p>
        </div>

        <div className="form-group">
          <label>From</label>
          <div className="input-row">
            <TokenSelector tokenKey="from" selected={fromToken} onSelect={setFromToken} />
            <input
              type="number"
              placeholder="0.0"
              value={amount}
              onChange={e => setAmount(e.target.value)}
              className="amount-input"
            />
          </div>
        </div>

        <div className="arrow">↓</div>

        <div className="form-group">
          <label>To Chain</label>
          <ChainSelector value={toChainId} onChange={setToChainId} />
        </div>

        <div className="form-group">
          <label>Recipient Address (0x...)</label>
          <input
            type="text"
            placeholder="0x..."
            value={toAddress}
            onChange={e => setToAddress(e.target.value)}
            className="address-input"
          />
        </div>

        <button
          onClick={handleBridge}
          disabled={!isConnected || !amount || !toAddress || isWriting || isWaiting}
          className="bridge-btn"
        >
          {isWriting ? 'Confirm in Wallet...' : isWaiting ? 'Waiting for Confirmation...' : step === 'done' ? '🔄 Bridge Again' : 'Bridge Tokens'}
        </button>

        {step === 'done' && hash && (
          <div className="success-box">
            ✅ Transfer complete! <a href={`https://sepolia.etherscan.io/tx/${hash}`} target="_blank">View on Etherscan ↗</a>
          </div>
        )}

        {/* Step indicator */}
        <div className="steps">
          <div className={`step ${step === 'idle' ? '' : 'active'}`}>Approve</div>
          <div className="step-divider" />
          <div className={`step ${step === 'transferring' || step === 'done' ? 'active' : ''}`}>Transfer</div>
          <div className="step-divider" />
          <div className={`step ${step === 'done' ? 'active' : ''}`}>Done</div>
        </div>
      </div>

      {/* Contract info */}
      <div className="info-section">
        <h3>Contract Addresses</h3>
        <div className="info-grid">
          <div className="info-item">
            <span className="label">Bridge</span>
            <a href={`https://sepolia.etherscan.io/address/${BRIDGE_ADDRESS}`} target="_blank" className="value">
              {BRIDGE_ADDRESS.slice(0, 8)}...{BRIDGE_ADDRESS.slice(-6)}
            </a>
          </div>
          <div className="info-item">
            <span className="label">Verifier</span>
            <a href={`https://sepolia.etherscan.io/address/${VERIFIER_ADDRESS}`} target="_blank" className="value">
              {VERIFIER_ADDRESS.slice(0, 8)}...{VERIFIER_ADDRESS.slice(-6)}
            </a>
          </div>
        </div>
      </div>

      {/* Transaction history */}
      {txHistory.length > 0 && (
        <div className="history-section">
          <h3>Recent Transfers</h3>
          <div className="history-list">
            {txHistory.slice(0, 5).map((tx, i) => (
              <div key={i} className="history-item">
                <span className="h-token">{tx.amount} {tx.token}</span>
                <span>→ chain {tx.toChainId}</span>
                <a href={`https://sepolia.etherscan.io/tx/${tx.hash}`} target="_blank" className="h-link">View</a>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

interface TxRecord {
  hash: string
  token: string
  amount: string
  toChainId: number
  timestamp: number
}

// Re-export for main
export { BRIDGE_ADDRESS, VERIFIER_ADDRESS }
