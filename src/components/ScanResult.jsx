export default function ScanResult({ result, targetColumn, serial }) {
  if (!result) return null

  const value = result[targetColumn]?.trim()
  const found = value !== undefined && value !== ''

  return (
    <div
      className={`mt-8 rounded-2xl p-8 text-center transition-all duration-300 ${
        found
          ? 'bg-green-50 dark:bg-green-950 border-2 border-green-400 dark:border-green-600'
          : 'bg-red-50 dark:bg-red-950 border-2 border-red-400 dark:border-red-600'
      }`}
    >
      {found ? (
        <>
          <p className="text-sm font-medium text-green-600 dark:text-green-400 uppercase tracking-widest mb-3">
            {targetColumn}
          </p>
          <p className="text-6xl font-black text-green-700 dark:text-green-300 leading-none break-words">
            {value}
          </p>
          <p className="mt-4 text-sm text-gray-500 dark:text-gray-400">
            S/N: <span className="font-mono">{serial}</span>
          </p>
        </>
      ) : (
        <>
          <p className="text-5xl font-black text-red-600 dark:text-red-400">
            Value Empty
          </p>
          <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">
            Record found but <strong>{targetColumn}</strong> has no value.
            <br />S/N: <span className="font-mono">{serial}</span>
          </p>
        </>
      )}
    </div>
  )
}
