// src/app/work-sessions/hooks/useOverviewReport.ts
// GET /work-sessions/admin/reports/overview — feeds both the people table and
// the "Needs attention" section. Pass null while the filters are invalid.

import { useMemo } from "react"
import { workSessionService } from "../services/workSessionService"
import type { ReportParams } from "../types"
import { useReportRequest } from "./useReportRequest"

export function useOverviewReport(params: ReportParams | null) {
  const load = useMemo(
    () => (params ? (signal: AbortSignal) => workSessionService.overview(params, signal) : null),
    [params]
  )
  return useReportRequest(load)
}
