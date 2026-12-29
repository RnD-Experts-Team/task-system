// src/app/work-sessions/pages/admin/reports/page.tsx
// Work Session Reports — what each person worked on and why something was not
// finished. "People" lists everyone (plus who needs attention), "Unfinished
// work" lists partial / not done items; clicking a name opens that person's report.

import { useMemo, useState } from "react"
import { endOfMonth, format, startOfMonth } from "date-fns"
import { ListX, Users } from "lucide-react"
import { Card } from "@/components/ui/card"
import { DateInput } from "@/components/ui/date-input"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { usePermissions } from "@/hooks/usePermissions"
import { NeedsAttentionCard } from "../../../components/needs-attention-card"
import { PerUserReportTable, type ReportPerson } from "../../../components/per-user-report-table"
import { ReportDownloadMenu } from "../../../components/report-download-menu"
import { ReportError } from "../../../components/report-error"
import { ReportSummary } from "../../../components/report-summary"
import { UnfinishedFilters } from "../../../components/unfinished-filters"
import { UnfinishedReportSection } from "../../../components/unfinished-report-section"
import { UserFilter } from "../../../components/user-filter"
import { UserReportDialog } from "../../../components/user-report-dialog"
import { useAdminUsers } from "../../../hooks/useAdminUsers"
import { useOverviewReport } from "../../../hooks/useOverviewReport"
import { useReportProjects } from "../../../hooks/useReportProjects"
import type { OverviewReport, ReportParams, SessionUser, UnfinishedFilterValues } from "../../../types"
import { NO_UNFINISHED_FILTERS } from "../../../utils/unfinishedFilters"
import { MAX_REPORT_USERS } from "../../../utils/userSelection"

/** Server limit on user_ids[] */

/**
 * Everyone in the report, by name; people with no numbers come last. per_user has only people with counted days,
 * so the rest come from the attention lists and the user picker (which also
 * covers someone whose only day is today and still open).
 */
function listPeople(report: OverviewReport, users: SessionUser[], selectedIds: number[]): ReportPerson[] {
  const people = new Map<number, ReportPerson>()
  const selected = new Set(selectedIds)

  for (const user of users) {
    if (selected.size > 0 && !selected.has(user.id)) continue
    people.set(user.id, {
      user_id: user.id,
      user_name: user.name,
      avatar_url: user.avatar_url,
      stats: null,
      unconfirmed_days_count: 0,
    })
  }
  for (const user of report.attention.users_without_sessions) {
    people.set(user.user_id, { ...user, stats: null, unconfirmed_days_count: 0 })
  }
  for (const { user_id, user_name, avatar_url, days_count } of report.attention.unconfirmed_days) {
    people.set(user_id, { user_id, user_name, avatar_url, stats: null, unconfirmed_days_count: days_count })
  }
  for (const row of report.per_user) {
    const { user_id, user_name, avatar_url, unconfirmed_days_count } = row
    people.set(user_id, { user_id, user_name, avatar_url, stats: row, unconfirmed_days_count })
  }

  return [...people.values()].sort(
    (a, b) => Number(b.stats !== null) - Number(a.stats !== null) || a.user_name.localeCompare(b.user_name)
  )
}

export default function WorkSessionReportsPage() {
  // ── Filters ────────────────────────────────────────────────────
  const [startDate, setStartDate] = useState(() => format(startOfMonth(new Date()), "yyyy-MM-dd"))
  const [endDate, setEndDate] = useState(() => format(endOfMonth(new Date()), "yyyy-MM-dd"))
  const [includeOpen, setIncludeOpen] = useState(false)
  const [selectedUserIds, setSelectedUserIds] = useState<number[]>([])
  const [tab, setTab] = useState("people")
  const [unfinishedFilters, setUnfinishedFilters] = useState<UnfinishedFilterValues>(NO_UNFINISHED_FILTERS)

  // "YYYY-MM-DD" strings sort like dates
  const filterError =
    !startDate || !endDate || startDate > endDate ? "Pick a valid start and end date." : null

  // null while the filters are invalid, so nothing is requested
  const params = useMemo<ReportParams | null>(
    () =>
      filterError
        ? null
        : { start_date: startDate, end_date: endDate, include_open: includeOpen, user_ids: selectedUserIds },
    [filterError, startDate, endDate, includeOpen, selectedUserIds]
  )

  const { hasRole, hasPermission } = usePermissions()
  const canExport = hasRole("admin") || hasPermission("export work session reports")
  const projects = useReportProjects()
  const { users, loading: usersLoading } = useAdminUsers()
  const overview = useOverviewReport(params)
  const people = useMemo(
    () => (overview.data ? listPeople(overview.data, users, selectedUserIds) : []),
    [overview.data, users, selectedUserIds]
  )

  // ── Employee pop-up ────────────────────────────────────────────
  const [openUserId, setOpenUserId] = useState<number | null>(null)

  return (
    <div className="flex min-w-0 flex-1 flex-col gap-6 p-4 md:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-1">
          <h2 className="text-3xl font-bold tracking-tight">Work Session Reports</h2>
          <p className="max-w-3xl text-sm text-muted-foreground">
            What each person worked on, and why something was not finished. Click a name to see the details.
          </p>
        </div>
        {canExport && (
          <ReportDownloadMenu
            params={params}
            unfinishedFilters={tab === "unfinished" ? unfinishedFilters : null}
            users={users}
            usersLoading={usersLoading}
          />
        )}
      </div>

      {/* ── Filters ── */}
      <div className="space-y-2">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-[11rem_11rem_minmax(12rem,16rem)_auto] lg:items-end">
          <div className="space-y-1.5">
            <Label htmlFor="rep-start">Start date</Label>
            <DateInput
              id="rep-start"
              value={startDate}
              max={endDate || undefined}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="rep-end">End date</Label>
            <DateInput
              id="rep-end"
              value={endDate}
              min={startDate || undefined}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </div>
          <div className="min-w-0 space-y-1.5">
            <Label htmlFor="rep-users">Users</Label>
            <UserFilter
              id="rep-users"
              users={users}
              loading={usersLoading}
              value={selectedUserIds}
              onApply={setSelectedUserIds}
              max={MAX_REPORT_USERS}
            />
          </div>
          <label
            htmlFor="rep-include-open"
            className="flex h-10 w-fit cursor-pointer items-center gap-2 self-end text-sm lg:ml-2"
          >
            <Switch id="rep-include-open" className="data-[state=checked]:bg-foreground" checked={includeOpen} onCheckedChange={setIncludeOpen} />
            <span className="whitespace-nowrap">Include open days</span>
          </label>
        </div>
        {filterError && (
          <p className="text-sm text-destructive" role="alert">
            {filterError}
          </p>
        )}
      </div>

      {/* ── Report ── */}
      {params && (
        <Tabs value={tab} onValueChange={setTab}>
          <TabsList variant="line" className="mb-4">
            <TabsTrigger value="people">
              <Users />
              People
            </TabsTrigger>
            <TabsTrigger value="unfinished">
              <ListX />
              Unfinished work
            </TabsTrigger>
          </TabsList>

          <TabsContent value="people" className="flex min-w-0 flex-col gap-4">
            {overview.loading && (
              <div aria-busy="true" aria-label="Loading report" className="space-y-4">
                <Skeleton className="h-32 w-full rounded-lg" />
                <Skeleton className="h-72 w-full rounded-lg" />
              </div>
            )}
            {overview.error && <ReportError message={overview.error} onRetry={overview.retry} />}
            {overview.data && (
              <>
                <ReportSummary report={overview.data} />
                <NeedsAttentionCard attention={overview.data.attention} onSelectUser={setOpenUserId} />
                <Card className="gap-0 py-0">
                  <PerUserReportTable people={people} onSelectUser={setOpenUserId} />
                </Card>
              </>
            )}
          </TabsContent>

          <TabsContent value="unfinished" className="flex min-w-0 flex-col gap-4">
            <UnfinishedFilters
              value={unfinishedFilters}
              onChange={setUnfinishedFilters}
              projects={projects.projects}
              projectsLoading={projects.loading}
            />
            <UnfinishedReportSection
              key={JSON.stringify([params, unfinishedFilters])}
              params={params}
              filters={unfinishedFilters}
              onSelectUser={setOpenUserId}
            />
          </TabsContent>
        </Tabs>
      )}

      <UserReportDialog userId={openUserId} params={params} onClose={() => setOpenUserId(null)} />
    </div>
  )
}
