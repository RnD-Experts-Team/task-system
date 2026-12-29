// src/app/work-sessions/components/needs-attention-card.tsx
// Who never confirmed a past day, and who did not start any day at all. The
// main numbers count confirmed days only, so these people can be missing there.

import { AlertTriangle, CheckCircle2 } from "lucide-react"
import { cn } from "@/lib/utils"
import type { OverviewReport } from "../types"
import { ATTENTION_TEXT, formatWorkDate } from "../utils/format"
import { PersonButton } from "./person-button"

type NeedsAttentionCardProps = {
  attention: OverviewReport["attention"]
  onSelectUser: (userId: number) => void
}

export function NeedsAttentionCard({ attention, onSelectUser }: NeedsAttentionCardProps) {
  const { unconfirmed_days: unconfirmed, users_without_sessions: notStarted } = attention

  if (unconfirmed.length === 0 && notStarted.length === 0) {
    return (
      <div className="flex items-center gap-2 rounded-xl border bg-card/60 p-4 text-sm font-medium">
        <CheckCircle2 className="size-4 shrink-0 text-muted-foreground" />
        Everything is confirmed
      </div>
    )
  }

  return (
    <section className="rounded-xl border bg-card/60 p-5">
      <h3 className="flex items-center gap-2 text-base font-semibold">
        <AlertTriangle className={cn("size-4", ATTENTION_TEXT)} />
        Needs attention
      </h3>

      <div className="mt-4 grid gap-6 lg:grid-cols-2">
        <div className="min-w-0">
          <h4 className="mb-2 text-sm text-muted-foreground">Days not confirmed</h4>
          {unconfirmed.length === 0 ? (
            <p className="text-sm">Every past day is confirmed.</p>
          ) : (
            <ul className="max-h-60 space-y-3 overflow-y-auto pr-2">
              {unconfirmed.map((row) => (
                <li key={row.user_id}>
                  <div className="flex items-center justify-between gap-3">
                    <PersonButton
                      name={row.user_name}
                      avatarUrl={row.avatar_url}
                      onClick={() => onSelectUser(row.user_id)}
                    />
                    <span className={cn("shrink-0 text-sm font-medium tabular-nums", ATTENTION_TEXT)}>
                      {row.days_count} {row.days_count === 1 ? "day" : "days"}
                    </span>
                  </div>
                  <p className="pl-9 text-xs text-muted-foreground">{row.dates.map(formatWorkDate).join(" · ")}</p>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="min-w-0">
          <h4 className="mb-2 text-sm text-muted-foreground">Did not start any day</h4>
          {notStarted.length === 0 ? (
            <p className="text-sm">Everyone started at least one day.</p>
          ) : (
            <ul className="flex max-h-60 flex-wrap gap-x-5 gap-y-3 overflow-y-auto pr-2">
              {notStarted.map((user) => (
                <li key={user.user_id} className="max-w-full">
                  <PersonButton
                    name={user.user_name}
                    avatarUrl={user.avatar_url}
                    onClick={() => onSelectUser(user.user_id)}
                  />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  )
}
