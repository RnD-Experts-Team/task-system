// src/app/work-sessions/components/unfinished-report-section.tsx
// "Unfinished work" tab: table and pagination. Render it with a
// key per filter set so a filter change starts again on page 1.

import { useMemo, useState } from "react"
import { Pagination } from "@/components/pagination"
import { PaginationInfo } from "@/components/pagination-info"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { useUnfinishedReport } from "../hooks/useUnfinishedReport"
import type { ReportParams, UnfinishedFilterValues, UnfinishedReportParams } from "../types"
import { ReportError } from "./report-error"
import { UnfinishedReportTable } from "./unfinished-report-table"

const PER_PAGE = 50

type UnfinishedReportSectionProps = {
  params: ReportParams
  filters: UnfinishedFilterValues
  onSelectUser: (userId: number) => void
}

export function UnfinishedReportSection({
  params,
  filters,
  onSelectUser,
}: UnfinishedReportSectionProps) {
  const [page, setPage] = useState(1)
  const request = useMemo<UnfinishedReportParams>(
    () => ({ ...params, ...filters, page, per_page: PER_PAGE }),
    [params, filters, page]
  )
  const { rows, pagination, loading, error, retry } = useUnfinishedReport(request)

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base">Partial and not done items</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 pt-0">
        {loading && (
          <div aria-busy="true" aria-label="Loading unfinished work" className="space-y-2">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        )}
        {error && <ReportError message={error} onRetry={retry} />}
        {rows && <UnfinishedReportTable rows={rows} onSelectUser={onSelectUser} />}
        {pagination && pagination.total > 0 && (
          <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
            <PaginationInfo
              startItem={pagination.from ?? 0}
              endItem={pagination.to ?? 0}
              totalItems={pagination.total}
              label="items"
            />
            {pagination.last_page > 1 && (
              <Pagination currentPage={page} totalPages={pagination.last_page} onPageChange={setPage} />
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
