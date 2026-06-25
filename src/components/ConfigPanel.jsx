import { useState } from 'react'

const COLUMNS = [
  'MARQUE', 'MODELE', 'S/N', 'PROCESSEUR', 'RAM',
  'TAILLE', 'Début garantie', 'STATUT', 'Disponibilité',
  'LOCALISATION', 'PÔLE', 'Attribution - Personne',
  'Attribution - Date', 'COMMENTAIRE',
]

export default function ConfigPanel({ config, onSave, onClose }) {
  const [gid, setGid] = useState(config.gid)
  const [targetColumn, setTargetColumn] = useState(config.targetColumn)

  function handleSubmit(e) {
    e.preventDefault()
    onSave({ gid: gid.trim(), targetColumn })
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-md p-6">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-5">
          Configuration
        </h2>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Sheet Tab GID
              <span className="ml-1 text-xs text-gray-400">(leave blank for first tab)</span>
            </label>
            <input
              type="text"
              value={gid}
              onChange={(e) => setGid(e.target.value)}
              placeholder="e.g. 1234567890"
              className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <p className="mt-1 text-xs text-gray-400">
              Found in the sheet URL after <code className="bg-gray-100 dark:bg-gray-800 px-1 rounded">#gid=</code>
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Target Column to Display
            </label>
            <select
              value={targetColumn}
              onChange={(e) => setTargetColumn(e.target.value)}
              className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {COLUMNS.map((col) => (
                <option key={col} value={col}>{col}</option>
              ))}
            </select>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-lg border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 py-2 text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-white py-2 text-sm font-semibold transition-colors"
            >
              Save & Reload
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
