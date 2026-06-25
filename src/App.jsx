import { useState, useRef, useEffect, useCallback } from 'react'
import { useInventory } from './hooks/useInventory'
import ConfigPanel from './components/ConfigPanel'
import ScanResult from './components/ScanResult'
import NotFound from './components/NotFound'

const STORAGE_KEY = 'it_stock_config'

const DEFAULT_CONFIG = {
  gid: '',
  targetColumn: 'PÔLE',
}

function loadConfig() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    return stored ? { ...DEFAULT_CONFIG, ...JSON.parse(stored) } : DEFAULT_CONFIG
  } catch {
    return DEFAULT_CONFIG
  }
}

function saveConfig(cfg) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg))
}

export default function App() {
  const [config, setConfig] = useState(loadConfig)
  const [showConfig, setShowConfig] = useState(false)
  const [inputValue, setInputValue] = useState('')
  const [lastSerial, setLastSerial] = useState(null)
  const [scanState, setScanState] = useState('idle') // idle | found | empty | notfound

  const inputRef = useRef(null)
  const { status, error, reload, lookup } = useInventory(config.gid)

  // Keep input focused so the scanner always types into it
  useEffect(() => {
    if (!showConfig) inputRef.current?.focus()
  }, [showConfig, status])

  const handleConfigSave = useCallback((newConfig) => {
    setConfig(newConfig)
    saveConfig(newConfig)
    setScanState('idle')
    setLastSerial(null)
    setInputValue('')
  }, [])

  const handleScan = useCallback(
    (e) => {
      e.preventDefault()
      const raw = inputValue.trim()
      if (!raw) return

      // QR format: serial,model,warranty — extract serial (before first comma)
      const serial = raw.split(',')[0].trim()
      setLastSerial(serial)
      setInputValue('')
      inputRef.current?.focus()

      if (status !== 'ready') return

      const row = lookup(serial)
      if (!row) {
        setScanState('notfound')
        return
      }

      const val = row[config.targetColumn]?.trim()
      setScanState(val ? 'found' : 'empty')
    },
    [inputValue, status, lookup, config.targetColumn]
  )

  const matchedRow =
    (scanState === 'found' || scanState === 'empty') && lastSerial
      ? lookup(lastSerial)
      : null

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-950 text-gray-900 dark:text-white">
      {showConfig && (
        <ConfigPanel
          config={config}
          onSave={handleConfigSave}
          onClose={() => setShowConfig(false)}
        />
      )}

      {/* Header */}
      <header className="bg-white dark:bg-gray-900 shadow-sm border-b border-gray-200 dark:border-gray-800">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7m0 10a2 2 0 002 2h2a2 2 0 002-2V7a2 2 0 00-2-2h-2a2 2 0 00-2 2" />
              </svg>
            </div>
            <div>
              <h1 className="text-base font-bold leading-tight">IT Stock Checker</h1>
              <p className="text-xs text-gray-400 leading-tight">Column: <span className="font-semibold text-blue-500">{config.targetColumn}</span></p>
            </div>
          </div>
          <button
            onClick={() => setShowConfig(true)}
            className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-900 dark:hover:text-white transition-colors px-3 py-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            Settings
          </button>
        </div>
      </header>

      {/* Main */}
      <main className="max-w-2xl mx-auto px-4 py-8">

        {/* Data status banner */}
        {status === 'loading' && (
          <div className="mb-6 flex items-center gap-2 text-sm text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-lg px-4 py-3">
            <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
            </svg>
            Loading inventory data…
          </div>
        )}

        {status === 'error' && (
          <div className="mb-6 bg-red-50 dark:bg-red-950 border border-red-300 dark:border-red-700 rounded-lg px-4 py-3">
            <p className="text-sm font-semibold text-red-700 dark:text-red-400">Failed to load inventory</p>
            <p className="text-xs text-red-600 dark:text-red-500 mt-1">{error}</p>
            <button onClick={reload} className="mt-2 text-xs font-semibold text-red-700 dark:text-red-400 underline hover:no-underline">
              Retry
            </button>
          </div>
        )}

        {status === 'ready' && (
          <div className="mb-6 flex items-center gap-2 text-sm text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800 rounded-lg px-4 py-3">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
            Inventory ready — scan a barcode to begin.
          </div>
        )}

        {/* Scanner input */}
        <form onSubmit={handleScan} className="relative">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <svg className="w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
            </svg>
          </div>
          <input
            ref={inputRef}
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onBlur={() => !showConfig && setTimeout(() => inputRef.current?.focus(), 100)}
            placeholder="Scan barcode here…"
            autoFocus
            autoComplete="off"
            className="w-full rounded-xl border-2 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 pl-12 pr-4 py-4 text-lg font-mono focus:outline-none focus:border-blue-500 dark:focus:border-blue-500 transition-colors placeholder-gray-300 dark:placeholder-gray-600"
          />
        </form>

        {/* Results */}
        {(scanState === 'found' || scanState === 'empty') && matchedRow && (
          <ScanResult result={matchedRow} targetColumn={config.targetColumn} serial={lastSerial} />
        )}
        {scanState === 'notfound' && lastSerial && (
          <NotFound serial={lastSerial} />
        )}

        {/* Usage hint */}
        {scanState === 'idle' && status === 'ready' && (
          <div className="mt-10 text-center text-gray-400 dark:text-gray-600 text-sm">
            <p>Point the scanner at a QR code.</p>
            <p className="mt-1">The field above captures input automatically.</p>
          </div>
        )}
      </main>

      <footer className="mt-auto text-center text-xs text-gray-300 dark:text-gray-700 py-4">
        IT Stock Checker — front-end only
      </footer>
    </div>
  )
}
