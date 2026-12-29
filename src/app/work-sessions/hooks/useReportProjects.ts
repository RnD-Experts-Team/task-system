// src/app/work-sessions/hooks/useReportProjects.ts
// Projects for the report filter. The endpoint needs "view projects"; without
// it (or when it fails) `projects` is null and the filter is simply not shown.

import { useMemo } from "react"
import { usePermissions } from "@/hooks/usePermissions"
import { workSessionService } from "../services/workSessionService"
import { useReportRequest } from "./useReportRequest"

export function useReportProjects() {
  const { hasPermission } = usePermissions()
  const enabled = hasPermission("view projects")
  const load = useMemo(() => (enabled ? (signal: AbortSignal) => workSessionService.reportProjects(signal) : null), [enabled])
  const { data, loading } = useReportRequest(load)
  return { projects: data, loading }
}
