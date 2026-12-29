// src/app/work-sessions/components/report-summary.tsx
// The main numbers of the whole report, in one strip above the people table.

import type { ReactNode } from "react"
import { Card } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import type { OverviewReport } from "../types"
import { ATTENTION_TEXT } from "../utils/format"
import { OutcomeBar } from "./outcome-bar"

function Figure({ label, value, hint, className }: { label: string; value: ReactNode; hint: string; className?: string }) {
  return (
    <div className="space-y-1">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className={cn("text-3xl font-semibold tabular-nums", className)}>{value}</dd>
      <dd className="text-xs text-muted-foreground">{hint}</dd>
    </div>
  )
}

export function ReportSummary({ report }: { report: OverviewReport }) {
  const { totals, per_user } = report
  const pct = totals.completion_pct
  const important = per_user.reduce((sum, row) => sum + row.high_priority_unfinished, 0)

  return (
    <Card className="gap-5 p-5">
      <dl className="grid grid-cols-2 gap-x-6 gap-y-5 lg:grid-cols-4">
        <Figure
          label="Completion"
          value={pct === null ? "–" : `${Math.round(pct)}%`}
          hint="of planned work"
        />
        <Figure label="People" value={totals.users} hint={totals.users === 1 ? "with a counted day" : "with counted days"} />
        <Figure label="Days" value={totals.sessions} hint={report.period.include_open ? "confirmed and open" : "confirmed"} />
        <Figure
          label="Important unfinished"
          value={important}
          hint="high or critical priority"
          className={important > 0 ? ATTENTION_TEXT : undefined}
        />
      </dl>
      <OutcomeBar counts={totals} />
    </Card>
  )
}
