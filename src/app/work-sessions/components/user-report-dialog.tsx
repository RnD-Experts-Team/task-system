// src/app/work-sessions/components/user-report-dialog.tsx
// Pop-up with one person's report: summary and charts, then every day (newest
// first) with its items and the reason something was not finished.

import { CalendarDays, FolderKanban, Link2, RotateCcw, Timer } from "lucide-react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"
import { useUserReport } from "../hooks/useUserReport"
import type { ReportParams, UserReportItem, UserReportSession } from "../types"
import { ATTENTION_TEXT, formatDateTimeInZone, formatWorkDate, minutesToHuman } from "../utils/format"
import { EmptyState } from "./empty-state"
import { ReportError } from "./report-error"
import { OutcomeLabel, PriorityLabel } from "./report-labels"
import { UserReportCharts } from "./user-report-charts"
import { UserReportSummary } from "./user-report-summary"

type UserReportDialogProps = {
  /** null = closed */
  userId: number | null
  params: ReportParams | null
  onClose: () => void
}

/** The reason is what the manager looks for, so it gets its own tinted block */
function Reason({ item }: { item: UserReportItem }) {
  const unfinished = item.outcome === "partial" || item.outcome === "not_done"
  if (!item.outcome_note && !unfinished) return null
  return (
    <div className="rounded-md bg-muted px-3 py-2 text-sm">
      <p className={cn("text-xs font-semibold", unfinished && ATTENTION_TEXT)}>{unfinished ? "Reason" : "Note"}</p>
      {item.outcome_note ? (
        <p className="break-words whitespace-pre-wrap">{item.outcome_note}</p>
      ) : (
        <p className="italic opacity-80">No reason written</p>
      )}
    </div>
  )
}

function ReportItem({ item }: { item: UserReportItem }) {
  return (
    <li className="space-y-2 p-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <p className="min-w-0 text-sm font-medium break-words">{item.title}</p>
        <div className="flex shrink-0 flex-wrap gap-x-4 gap-y-1">
          <OutcomeLabel outcome={item.outcome} />
          <PriorityLabel
            priority={item.priority}
            unfinished={item.outcome === "partial" || item.outcome === "not_done"}
          />
        </div>
      </div>
      {item.description && (
        <p className="text-sm break-words whitespace-pre-wrap text-muted-foreground">{item.description}</p>
      )}
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
        {item.estimated_minutes !== null && (
          <span className="inline-flex items-center gap-1">
            <Timer className="size-3" />
            {minutesToHuman(item.estimated_minutes)}
          </span>
        )}
        {item.project_name && (
          <span className="inline-flex items-center gap-1">
            <FolderKanban className="size-3" />
            Project: {item.project_name}
          </span>
        )}
        {item.task_name && (
          <span className="inline-flex items-center gap-1">
            <Link2 className="size-3" />
            Task: {item.task_name}
          </span>
        )}
        {item.carried_from_date && (
          <span className="inline-flex items-center gap-1">
            <RotateCcw className="size-3" />
            Carried from {formatWorkDate(item.carried_from_date)}
          </span>
        )}
      </div>
      <Reason item={item} />
    </li>
  )
}

const dayElementId = (sessionId: number) => `report-day-${sessionId}`

function showDay(sessionId: number) {
  const day = document.getElementById(dayElementId(sessionId))
  const list = day?.closest("[data-report-body]")
  if (!day || !list) return
  day.focus({ preventScroll: true })
  // Not scrollIntoView: that can also scroll the pop-up itself out of place
  list.scrollTop += day.getBoundingClientRect().top - list.getBoundingClientRect().top - 12
}

function ReportDay({ session, timeZone, counted }: { session: UserReportSession; timeZone: string; counted: boolean }) {
  return (
    // Focused when its column is clicked in the chart, which also scrolls to it
    <section
      id={dayElementId(session.id)}
      tabIndex={-1}
      className="overflow-hidden rounded-lg border outline-none focus:border-foreground/50"
    >
      <header className="space-y-2 border-b bg-muted/30 p-4">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <h3 className="mr-auto text-sm font-semibold">{formatWorkDate(session.work_date)}</h3>
          <span className={cn("text-sm", session.status === "open" ? ATTENTION_TEXT : "text-muted-foreground")}>
            {session.status === "open" ? "Not confirmed" : "Confirmed"}
          </span>
          {session.completion_pct !== null && (
            <span className="text-sm font-semibold tabular-nums">{Math.round(session.completion_pct)}%</span>
          )}
        </div>
        <p className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
          <span>Started {formatDateTimeInZone(session.started_at, timeZone)}</span>
          <span>Confirmed {formatDateTimeInZone(session.confirmed_at, timeZone)}</span>
          {session.reopened_at && <span>Reopened {formatDateTimeInZone(session.reopened_at, timeZone)}</span>}
        </p>
        {!counted && (
          <p className="text-xs text-muted-foreground">This day is not counted in the numbers above.</p>
        )}
        {session.summary_note && (
          <p className="text-sm break-words whitespace-pre-wrap">{session.summary_note}</p>
        )}
      </header>
      {session.items.length === 0 ? (
        <p className="p-4 text-sm text-muted-foreground">No items on this day.</p>
      ) : (
        <ul className="divide-y">
          {session.items.map((item) => (
            <ReportItem key={item.id} item={item} />
          ))}
        </ul>
      )}
    </section>
  )
}

export function UserReportDialog({ userId, params, onClose }: UserReportDialogProps) {
  const { data, loading, error, retry } = useUserReport(userId, params)

  const isCounted = (session: UserReportSession) => session.status === "confirmed" || !!data?.period.include_open

  return (
    <Dialog open={userId !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="flex max-h-[calc(100dvh-1rem)] w-[calc(100%-1rem)] max-w-4xl flex-col bg-card sm:max-h-[85dvh]">
        <DialogHeader className="shrink-0 border-b p-4 pr-12 sm:px-6">
          <DialogTitle>{data?.user.name ?? "Employee report"}</DialogTitle>
          <DialogDescription className="break-words">
            {data?.user.email && <>{data.user.email} · </>}
            {params && `${formatWorkDate(params.start_date)} – ${formatWorkDate(params.end_date)}`}
          </DialogDescription>
        </DialogHeader>

        <div data-report-body className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4 sm:px-6">
          {loading && (
            <div aria-busy="true" aria-label="Loading report" className="space-y-4">
              <Skeleton className="h-40 w-full rounded-lg" />
              <Skeleton className="h-48 w-full rounded-lg" />
              <Skeleton className="h-48 w-full rounded-lg" />
            </div>
          )}
          {error && <ReportError message={error} onRetry={retry} />}
          {data && (
            <>
              <UserReportSummary stats={data.stats} />
              {data.sessions.length === 0 ? (
                <EmptyState
                  icon={CalendarDays}
                  title="No days in this period"
                  description={`${data.user.name} did not start any day in these dates.`}
                />
              ) : (
                <>
                  <UserReportCharts sessions={data.sessions} isCounted={isCounted} onSelectDay={showDay} />
                  <p className="text-xs text-muted-foreground">
                    Times are shown in {data.company_timezone}
                  </p>
                  {data.sessions.map((session) => (
                    <ReportDay
                      key={session.id}
                      session={session}
                      timeZone={data.company_timezone}
                      counted={isCounted(session)}
                    />
                  ))}
                </>
              )}
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
