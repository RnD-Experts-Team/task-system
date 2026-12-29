// src/app/work-sessions/components/report-labels.tsx
// Plain result and priority labels for the reports. The reports are neutral on
// purpose: amber is the only accent and marks only what needs attention.

import { CheckCircle2, CircleDashed, MinusCircle, XCircle } from "lucide-react"
import { cn } from "@/lib/utils"
import { OUTCOME_LABELS, PRIORITY_LABELS, type ItemOutcome, type ItemPriority } from "../types"
import { ATTENTION_TEXT } from "../utils/format"

const outcomeIcons = {
  pending: CircleDashed,
  done: CheckCircle2,
  partial: MinusCircle,
  not_done: XCircle,
} as const

export function OutcomeLabel({ outcome }: { outcome: ItemOutcome }) {
  const Icon = outcomeIcons[outcome]
  return (
    <span className="inline-flex items-center gap-1.5 text-sm whitespace-nowrap">
      <Icon className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
      {outcome === "pending" ? "No result yet" : OUTCOME_LABELS[outcome]}
    </span>
  )
}

/** High and critical stand out only while the item is unfinished */
export function PriorityLabel({ priority, unfinished }: { priority: ItemPriority; unfinished: boolean }) {
  const important = unfinished && (priority === "high" || priority === "critical")
  return (
    <span className={cn("text-sm whitespace-nowrap", important ? cn("font-medium", ATTENTION_TEXT) : "text-muted-foreground")}>
      {PRIORITY_LABELS[priority]}
    </span>
  )
}
