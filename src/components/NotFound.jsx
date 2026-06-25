export default function NotFound({ serial }) {
  return (
    <div className="mt-8 rounded-2xl p-8 text-center bg-orange-50 dark:bg-orange-950 border-2 border-orange-400 dark:border-orange-600 transition-all duration-300">
      <p className="text-5xl font-black text-orange-600 dark:text-orange-400">
        NOT FOUND
      </p>
      <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">
        No record for S/N: <span className="font-mono font-semibold">{serial}</span>
      </p>
    </div>
  )
}
