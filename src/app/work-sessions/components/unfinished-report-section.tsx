// src/app/work-sessions/components/unfinished-report-section.tsx
// "Unfinished work" tab: result filter, table and pagination. Render it with a
// key per filter set so a filter change starts again on page 1.

import { useMemo, useState } from "react"
import { Pagination } from "@/components/pagination"
import { PaginationInfo } from "@/components/pagination-info"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { useUnfinishedReport } from "../hooks/useUnfinishedReport"
import type { ReportParams, UnfinishedOutcome, UnfinishedReportParams } from "../types"
import { ReportError } from "./report-error"
import { UnfinishedReportTable } from "./unfinished-report-table"

const PER_PAGE = 50

export type UnfinishedFilter = UnfinishedOutcome | "all"

type UnfinishedReportSectionProps = {
  params: ReportParams
  outcome: UnfinishedFilter
  onOutcomeChange: (outcome: UnfinishedFilter) => void
  onSelectUser: (userId: number) => void
}

export function UnfinishedReportSection({
  params,
  outcome,
  onOutcomeChange,
  onSelectUser,
}: UnfinishedReportSectionProps) {
  const [page, setPage] = useState(1)
  const request = useMemo<UnfinishedReportParams>(
    () => ({ ...params, outcome, page, per_page: PER_PAGE }),
    [params, outcome, page]
  )
  const { rows, pagination, loading, error, retry } = useUnfinishedReport(request)

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <CardTitle className="text-base">Partial and not done items</CardTitle>
          <ToggleGroup
            type="single"
            variant="outline"
            value={outcome}
            // Radix emits "" when the active item is clicked again — ignore it
            onValueChange={(value) => value && onOutcomeChange(value as UnfinishedFilter)}
            aria-label="Filter by result"
          >
            <ToggleGroupItem value="all">All</ToggleGroupItem>
            <ToggleGroupItem value="partial">Partial</ToggleGroupItem>
            <ToggleGroupItem value="not_done">Not done</ToggleGroupItem>
          </ToggleGroup>
        </div>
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
