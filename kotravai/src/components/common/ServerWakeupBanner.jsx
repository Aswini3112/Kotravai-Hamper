import { useState, useEffect } from 'react'
import { getServerStatus, onServerStatusChange } from '../../services/api'

/**
 * Shows a subtle banner at the top of the page when Render is waking up.
 * Disappears automatically once the server responds.
 */
export default function ServerWakeupBanner() {
  const [status, setStatus] = useState(getServerStatus())

  useEffect(() => {
    const unsub = onServerStatusChange(setStatus)
    return unsub
  }, [])

  if (status !== 'waking') return null

  return (
    <div className="fixed top-0 left-0 right-0 z-[9999] bg-amber-500 text-white text-center text-xs py-2 px-4 flex items-center justify-center gap-2 shadow-md">
      <span className="inline-block w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin shrink-0" />
      Server is starting up — this takes up to 30 seconds on first visit. Please wait…
    </div>
  )
}
