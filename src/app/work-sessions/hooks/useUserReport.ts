// src/app/work-sessions/hooks/useUserReport.ts
// GET /work-sessions/admin/reports/users/{id} — one person's report. Pass a
// null id (pop-up closed) to skip the request or abort the one in flight.

import { useMemo } from "react"
import { workSessionService } from "../services/workSessionService"
import type { ReportParams } from "../types"
import { useReportRequest } from "./useReportRequest"

export function useUserReport(userId: number | null, params: ReportParams | null) {
  const load = useMemo(() => {
    if (userId === null || !params) return null
    // This endpoint does not take user_ids
    const { start_date, end_date, include_open } = params
    return (signal: AbortSignal) =>
      workSessionService.userReport(userId, { start_date, end_date, include_open }, signal)
  }, [userId, params])
  return useReportRequest(load, "Employee not found")
}
