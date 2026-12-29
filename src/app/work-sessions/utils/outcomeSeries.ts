// src/app/work-sessions/utils/outcomeSeries.ts
// Results in the order and color every report chart uses. Neutral on purpose;
// the accent marks only what was not done.

export const OUTCOME_SERIES = [
  { key: "done", label: "Done", fill: "bg-foreground/75", stroke: "stroke-foreground/75" },
  {
    key: "partial",
    label: "Partial",
    fill: "bg-foreground/50 dark:bg-foreground/40",
    stroke: "stroke-foreground/50 dark:stroke-foreground/40",
  },
  {
    key: "not_done",
    label: "Not done",
    fill: "bg-amber-600 dark:bg-amber-500",
    stroke: "stroke-amber-600 dark:stroke-amber-500",
  },
  {
    key: "pending",
    label: "No result yet",
    fill: "bg-foreground/30 dark:bg-foreground/20",
    stroke: "stroke-foreground/30 dark:stroke-foreground/20",
  },
] as const
