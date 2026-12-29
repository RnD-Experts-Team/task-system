// src/app/work-sessions/components/user-report-charts.tsx
// Charts at the top of a person's report: items per day (a click jumps to that
// day in the list) and items by priority, both split by result.

import { format, parse } from "date-fns"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"
import { PRIORITY_LABELS, type ItemPriority, type UserReportItem, type UserReportSession } from "../types"
import { formatWorkDate } from "../utils/format"
import { OUTCOME_SERIES } from "../utils/outcomeSeries"

type UserReportChartsProps = {
  sessions: UserReportSession[]
  /** False for open days that the main numbers leave out */
  isCounted: (session: UserReportSession) => boolean
  onSelectDay: (sessionId: number) => void
}

const PRIORITIES: ItemPriority[] = ["critical", "high", "medium", "low"]

function shortDate(workDate: string) {
  return format(parse(workDate, "yyyy-MM-dd", new Date()), "MMM d")
}

function DaysChart({ sessions, isCounted, onSelectDay }: UserReportChartsProps) {
  // The report lists the newest day first; time reads left to right in a chart
  const days = [...sessions].reverse()
  const max = Math.max(1, ...days.map((day) => day.items_total))
  const labelEvery = Math.ceil(days.length / 6)
  // A label needs the width of its whole step, so a last short step gets none
  const hasLabel = (index: number) => index % labelEvery === 0 && index + labelEvery <= days.length

  return (
    <figure className="min-w-0">
      <figcaption className="text-sm font-medium">Items per day</figcaption>
      <p className="text-xs text-muted-foreground">
        Click a day to see its items.
        {days.some((day) => !isCounted(day)) && " Faded days are not confirmed."}
      </p>
      <div className="mt-3 flex gap-2">
        <div className="flex h-32 flex-col justify-between text-right text-xs leading-none text-muted-foreground tabular-nums" aria-hidden="true">
          <span>{max}</span>
          <span>0</span>
        </div>
        <div className="min-w-0 flex-1">
          <ol className="flex">
            {days.map((day, index) => (
              <li key={day.id} className="max-w-12 min-w-0 flex-1">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      type="button"
                      onClick={() => onSelectDay(day.id)}
                      aria-label={`${formatWorkDate(day.work_date)}: ${day.done} of ${day.items_total} items done${day.status === "open" ? ", not confirmed" : ""}`}
                      className={cn(
                        "flex h-32 w-full cursor-pointer items-end justify-center border-t border-b border-t-border/50 border-b-border outline-none hover:bg-muted/60 focus-visible:bg-muted",
                        // Over a long period the columns are too thin to spare a gap
                        days.length <= 60 && "px-px"
                      )}
                    >
                      <span
                        className={cn(
                          "flex w-full max-w-5 flex-col-reverse gap-0.5 overflow-hidden rounded-t",
                          !isCounted(day) && "opacity-60"
                        )}
                        style={{ height: `${(day.items_total / max) * 100}%` }}
                      >
                        {OUTCOME_SERIES.map(({ key, fill }) =>
                          day[key] > 0 ? (
                            <span key={key} className={fill} style={{ flexGrow: day[key], flexBasis: 0 }} />
                          ) : null
                        )}
                      </span>
                    </button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <div className="space-y-0.5">
                      <p className="font-medium">{formatWorkDate(day.work_date)}</p>
                      {OUTCOME_SERIES.map(({ key, label }) =>
                        day[key] > 0 ? (
                          <p key={key} className="tabular-nums">
                            {day[key]} {label.toLowerCase()}
                          </p>
                        ) : null
                      )}
                      {day.items_total === 0 && <p>No items</p>}
                      {day.status === "open" && <p>Not confirmed</p>}
                    </div>
                  </TooltipContent>
                </Tooltip>
                <span className="relative block h-5 text-xs text-muted-foreground" aria-hidden="true">
                  {hasLabel(index) && (
                    <span className="absolute top-1 left-0 whitespace-nowrap">{shortDate(day.work_date)}</span>
                  )}
                </span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </figure>
  )
}

function PriorityChart({ items }: { items: UserReportItem[] }) {
  const rows = PRIORITIES.map((priority) => {
    const own = items.filter((item) => item.priority === priority)
    return { priority, total: own.length, count: (key: string) => own.filter((item) => item.outcome === key).length }
  })
  const max = Math.max(1, ...rows.map((row) => row.total))

  return (
    <figure className="min-w-0">
      <figcaption className="text-sm font-medium">Items by priority</figcaption>
      <p className="text-xs text-muted-foreground">Counted days only.</p>
      <dl className="mt-3 space-y-3">
        {rows.map(({ priority, total, count }) => {
          const segments = OUTCOME_SERIES.map((series) => ({ ...series, value: count(series.key) })).filter(
            (segment) => segment.value > 0
          )
          const summary = segments.map(({ value, label }) => `${value} ${label.toLowerCase()}`).join(", ")
          return (
            <div key={priority} className="grid grid-cols-[4rem_1fr_1.5rem] items-center gap-2 text-xs">
              <dt className="text-muted-foreground">{PRIORITY_LABELS[priority]}</dt>
              <dd className="h-4" title={summary || undefined}>
                <span className="sr-only">{summary || "No items"}</span>
                <span
                  className="flex h-full gap-0.5 overflow-hidden rounded-r"
                  style={{ width: `${(total / max) * 100}%` }}
                  aria-hidden="true"
                >
                  {segments.map(({ key, fill, value }) => (
                    <span key={key} className={fill} style={{ flexGrow: value, flexBasis: 0 }} />
                  ))}
                </span>
              </dd>
              <dd className="text-right font-medium tabular-nums">{total}</dd>
            </div>
          )
        })}
      </dl>
    </figure>
  )
}

export function UserReportCharts(props: UserReportChartsProps) {
  const { sessions, isCounted } = props
  const countedItems = sessions.filter(isCounted).flatMap((session) => session.items)
  const hasPending = sessions.some((session) => session.pending > 0)

  return (
    <div className="space-y-4 rounded-lg border p-4">
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground" aria-label="Chart colors">
        {OUTCOME_SERIES.filter(({ key }) => key !== "pending" || hasPending).map(({ key, label, fill }) => (
          <li key={key} className="inline-flex items-center gap-1.5">
            <span className={cn("size-2.5 rounded-xs", fill)} aria-hidden="true" />
            {label}
          </li>
        ))}
      </ul>
      <div className="grid gap-6 md:grid-cols-[3fr_2fr]">
        <DaysChart {...props} />
        <PriorityChart items={countedItems} />
      </div>
    </div>
  )
}
