// src/app/work-sessions/components/outcome-bar.tsx
// Items split by result: a bar with the exact numbers written under it.

import { cn } from "@/lib/utils"
import type { ReportCounts } from "../types"
import { OUTCOME_SERIES } from "../utils/outcomeSeries"

export function OutcomeBar({ counts, className }: { counts: ReportCounts; className?: string }) {
  // "No result yet" only exists while a day is open
  const parts = OUTCOME_SERIES.filter(({ key }) => key !== "pending" || counts.pending > 0)

  return (
    <div className={cn("space-y-1.5", className)}>
      <div className="flex h-1.5 gap-0.5 overflow-hidden rounded-full bg-foreground/10" aria-hidden="true">
        {parts.map(({ key, fill }) =>
          counts[key] > 0 ? <span key={key} className={fill} style={{ flexGrow: counts[key], flexBasis: 0 }} /> : null
        )}
      </div>
      <p className="text-xs text-muted-foreground tabular-nums">
        {parts.map(({ key, label }) => `${counts[key]} ${label.toLowerCase()}`).join(" · ")}
      </p>
    </div>
  )
}
