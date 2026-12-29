// src/app/work-sessions/hooks/useReportRequest.ts
// Shared loader for the admin report hooks. Runs `load` whenever it changes
// (memoize it with useCallback) and aborts the previous request, so a slow old
// response can never replace a newer one. Pass null to load nothing.

import { useCallback, useEffect, useMemo, useState } from "react"
import { isCancel } from "axios"
import { reportErrorMessage } from "../utils/format"

type Load<T> = (signal: AbortSignal) => Promise<T>

export function useReportRequest<T>(load: Load<T> | null, notFoundMessage?: string) {
  const [attempt, setAttempt] = useState(0)
  // A new object per load/retry; a result only counts for the request it belongs to
  const request = useMemo(() => (load ? { load, attempt } : null), [load, attempt])
  const [settled, setSettled] = useState<{ request: object; data: T | null; error: string | null } | null>(null)

  useEffect(() => {
    if (!request) return
    const controller = new AbortController()
    request
      .load(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setSettled({ request, data, error: null })
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted || isCancel(err)) return
        setSettled({ request, data: null, error: reportErrorMessage(err, notFoundMessage) })
      })
    return () => controller.abort()
  }, [request, notFoundMessage])

  const retry = useCallback(() => setAttempt((n) => n + 1), [])
  const current = request && settled?.request === request ? settled : null

  return {
    data: current?.data ?? null,
    error: current?.error ?? null,
    loading: request !== null && current === null,
    retry,
  }
}
