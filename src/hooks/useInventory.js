import { useState, useEffect, useCallback } from 'react'
import Papa from 'papaparse'

const SHEET_COLUMNS = [
  'MARQUE', 'MODELE', 'S/N', 'PROCESSEUR', 'RAM',
  'TAILLE', 'Début garantie', 'STATUT', 'Disponibilité',
  'LOCALISATION', 'PÔLE', 'Attribution - Personne',
  'Attribution - Date', 'COMMENTAIRE',
]

export function useInventory(gid) {
  const [rows, setRows] = useState([])
  const [status, setStatus] = useState('idle') // idle | loading | ready | error
  const [error, setError] = useState(null)

  const load = useCallback(() => {
    const base = import.meta.env.VITE_PUBLIC_SHEET_URL
    if (!base) {
      setStatus('error')
      setError('VITE_PUBLIC_SHEET_URL environment variable is not set.')
      return
    }

    const url = gid ? `${base}&gid=${gid}` : base

    setStatus('loading')
    setError(null)

    Papa.parse(url, {
      download: true,
      header: true,
      skipEmptyLines: true,
      transformHeader: (h) => h.trim(),
      beforeFirstChunk: (chunk) => {
        const lines = chunk.split('\n')
        const idx = lines.findIndex(l => l.includes('S/N'))
        return idx > 0 ? lines.slice(idx).join('\n') : chunk
      },
      complete: ({ data, errors }) => {
        if (errors.length) {
          setStatus('error')
          setError(`CSV parse error: ${errors[0].message}`)
          return
        }
        setRows(data)
        setStatus('ready')
      },
      error: (err) => {
        setStatus('error')
        setError(`Failed to fetch sheet: ${err.message}`)
      },
    })
  }, [gid])

  useEffect(() => { load() }, [load])

  const lookup = useCallback(
    (serial) => {
      const needle = serial.trim().toLowerCase()
      return rows.find((r) => {
        const sn = r['S/N']?.trim().replace(/^"+|"+$/g, '').trim().toLowerCase()
        return sn === needle
      }) ?? null
    },
    [rows]
  )

  return { rows, status, error, reload: load, lookup, columns: SHEET_COLUMNS }
}
