// src/app/work-sessions/hooks/useUnfinishedReport.ts
// GET /work-sessions/admin/reports/unfinished — one page of partial / not done items.

import { useMemo } from "react"
import { workSessionService } from "../services/workSessionService"
import type { UnfinishedReportParams } from "../types"
import { useReportRequest } from "./useReportRequest"

export function useUnfinishedReport(params: UnfinishedReportParams) {
  const load = useMemo(
    () => (signal: AbortSignal) => workSessionService.unfinished(params, signal),
    [params]
  )
  const { data, ...rest } = useReportRequest(load)
  return { rows: data?.data ?? null, pagination: data?.pagination ?? null, ...rest }
}
