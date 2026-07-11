import App from './BridgeApp'
import { Web3Provider } from './web3'
import './index.css'

export default function Root() {
  return (
    <Web3Provider>
      <App />
    </Web3Provider>
  )
}
