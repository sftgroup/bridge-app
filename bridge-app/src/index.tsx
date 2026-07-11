import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './main'

// Global error catch
window.addEventListener('error', (e) => {
  document.getElementById('root')!.innerHTML = `<div style="color:red;padding:20px;font-family:monospace;"><h2>Error</h2><pre>${e.message}\n${e.filename}:${e.lineno}:${e.colno}</pre></div>`
})

class ErrorBoundary extends React.Component<{children: React.ReactNode}, {error: Error | null}> {
  constructor(props: any) {
    super(props)
    this.state = { error: null }
  }
  static getDerivedStateFromError(error: Error) {
    return { error }
  }
  render() {
    if (this.state.error) {
      return <div style={{color:'red',padding:20,fontFamily:'monospace'}}>
        <h2>React Error</h2>
        <pre>{this.state.error.message}</pre>
        <pre>{this.state.error.stack}</pre>
      </div>
    }
    return this.props.children
  }
}

try {
  ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
      <ErrorBoundary>
        <App />
      </ErrorBoundary>
    </React.StrictMode>,
  )
} catch(e: any) {
  document.getElementById('root')!.innerHTML = `<div style="color:red;padding:20px;"><h1>Fatal Error</h1><pre>${e.message}</pre></div>`
}
