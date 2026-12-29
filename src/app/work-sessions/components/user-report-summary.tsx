// src/app/work-sessions/components/user-report-summary.tsx
// Top of a person's report: how much was finished, what needs checking, and
// the background facts. Written as short sentences so nothing needs decoding.

import { AlertTriangle, Check } from "lucide-react"
import { cn } from "@/lib/utils"
import type { ReportCounts, UserReport } from "../types"
import { ATTENTION_TEXT, formatWorkDate, minutesToHuman } from "../utils/format"
import { OUTCOME_SERIES } from "../utils/outcomeSeries"

const count = (value: number, one: string, many = `${one}s`) => `${value} ${value === 1 ? one : many}`

/** Ring split by result, with the completion in the middle */
function CompletionRing({ counts }: { counts: ReportCounts }) {
  const { completion_pct: pct, items_total: total } = counts
  const segments = OUTCOME_SERIES.filter(({ key }) => counts[key] > 0)
  // pathLength makes the whole ring 100 units long
  const gap = segments.length > 1 ? 1.5 : 0

  return (
    <div className="relative size-32 shrink-0">
      <svg viewBox="0 0 100 100" className="size-full -rotate-90" aria-hidden="true">
        <circle cx="50" cy="50" r="44" fill="none" strokeWidth="8" className="stroke-foreground/10" />
        {segments.map(({ key, stroke }, index) => {
          const before = segments.slice(0, index).reduce((sum, segment) => sum + counts[segment.key], 0)
          const length = Math.max((counts[key] / total) * 100 - gap, 0.5)
          return (
            <circle
              key={key}
              cx="50"
              cy="50"
              r="44"
              fill="none"
              strokeWidth="8"
              pathLength="100"
              strokeDasharray={`${length} ${100 - length}`}
              strokeDashoffset={-(before / total) * 100}
              className={stroke}
            />
          )
        })}
      </svg>
      <p className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-semibold tabular-nums">{pct === null ? "–" : `${Math.round(pct)}%`}</span>
        <span className="text-xs text-muted-foreground">completion</span>
      </p>
    </div>
  )
}

/** Amber warning when there is something to check, a quiet tick when there is not */
function CheckLine({ warning, text }: { warning: boolean; text: string }) {
  const Icon = warning ? AlertTriangle : Check
  return (
    <li className={cn("flex items-start gap-2 text-sm", warning ? cn("font-medium", ATTENTION_TEXT) : "text-muted-foreground")}>
      <Icon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      {text}
    </li>
  )
}

export function UserReportSummary({ stats }: { stats: UserReport["stats"] }) {
  const {
    items_total: items,
    sessions_count: days,
    high_priority_unfinished: important,
    unconfirmed_days_count: unconfirmed,
    carried_over_count: carried,
    estimated_minutes_total: estimated,
    last_work_date: lastDay,
  } = stats
  const rest = OUTCOME_SERIES.filter(({ key }) => key !== "done" && stats[key] > 0).map(
    ({ key, label }) => `${stats[key]} ${label.toLowerCase()}`
  )

  return (
    <section aria-label="Summary" className="rounded-lg border">
      <div className="grid gap-6 p-5 md:grid-cols-[3fr_2fr] md:items-center">
        <div className="flex items-center gap-5">
          <CompletionRing counts={stats} />
          <div className="min-w-0 space-y-1">
            <p className="text-xl font-semibold text-balance">
              {items === 0 ? "No counted items" : `${stats.done} of ${count(items, "item")} done`}
            </p>
            <p className="text-sm text-muted-foreground">
              {items === 0
                ? "There is no work to count in these dates."
                : rest.length > 0
                  ? `The rest: ${rest.join(", ")}`
                  : "Everything was finished"}
            </p>
          </div>
        </div>

        <ul className="space-y-2.5 md:border-l md:pl-6">
          <CheckLine
            warning={important > 0}
            text={
              important > 0
                ? `${count(important, "important item")} not finished`
                : items > 0
                  ? "No important items left unfinished"
                  : "No important items"
            }
          />
          <CheckLine
            warning={unconfirmed > 0}
            text={unconfirmed > 0 ? `${count(unconfirmed, "day")} not confirmed` : "No unconfirmed past days"}
          />
        </ul>
      </div>

      <dl className="flex flex-wrap gap-x-8 gap-y-2 border-t px-5 py-3 text-sm">
        {[
          ["Days", String(days)],
          ["Last day", lastDay ? formatWorkDate(lastDay) : "–"],
          ["Carried over", count(carried, "item")],
          ["Estimated", estimated > 0 ? minutesToHuman(estimated) : "Not entered"],
        ].map(([label, value]) => (
          <div key={label} className="flex gap-2">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="font-medium tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
