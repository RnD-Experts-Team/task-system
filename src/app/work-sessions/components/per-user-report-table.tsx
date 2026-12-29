// src/app/work-sessions/components/per-user-report-table.tsx
// Everyone in the report, by name. Clicking a name opens that person's report.

import { AlertTriangle, ChevronRight, Users } from "lucide-react"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { cn } from "@/lib/utils"
import type { PerUserReportRow, ReportUser } from "../types"
import { ATTENTION_TEXT, formatWorkDate, minutesToHuman } from "../utils/format"
import { EmptyState } from "./empty-state"
import { OutcomeBar } from "./outcome-bar"
import { PersonButton } from "./person-button"

/** A person plus their numbers; `stats` is null when none of their days are counted */
export interface ReportPerson extends ReportUser {
  stats: PerUserReportRow | null
  unconfirmed_days_count: number
}

type PerUserReportTableProps = {
  people: ReportPerson[]
  onSelectUser: (userId: number) => void
}

/** A number that turns into a warning above 0 */
function WarningCell({ value }: { value: number }) {
  return (
    <TableCell className={cn("text-right tabular-nums", value > 0 && cn("font-semibold", ATTENTION_TEXT))}>
      <span className="inline-flex items-center gap-1">
        {value > 0 && <AlertTriangle className="size-3.5" aria-hidden="true" />}
        {value}
      </span>
    </TableCell>
  )
}

export function PerUserReportTable({ people, onSelectUser }: PerUserReportTableProps) {
  if (people.length === 0) {
    return <EmptyState icon={Users} title="Nobody to show" description="No users match these filters." />
  }

  return (
    <Table className="text-sm">
      <TableHeader>
        <TableRow>
          <TableHead className="min-w-[180px] pl-5">Name</TableHead>
          <TableHead className="text-right">Completion</TableHead>
          <TableHead className="min-w-[230px] pl-6">Items by result</TableHead>
          <TableHead className="text-right">Days</TableHead>
          <TableHead className="text-right whitespace-normal">Carried over</TableHead>
          <TableHead className="text-right whitespace-normal">Important unfinished</TableHead>
          <TableHead className="text-right whitespace-normal">Unconfirmed days</TableHead>
          <TableHead className="text-right">Est. hours</TableHead>
          <TableHead className="pl-4">Last day</TableHead>
          <TableHead className="w-10 pr-5">
            <span className="sr-only">Open report</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {people.map(({ stats, ...person }) => (
          // The whole row is a mouse target; the name is the button for keyboards
          <TableRow
            key={person.user_id}
            className="group/row cursor-pointer"
            onClick={() => onSelectUser(person.user_id)}
          >
            <TableCell className="py-3 pl-5">
              <PersonButton
                name={person.user_name}
                avatarUrl={person.avatar_url}
                onClick={() => onSelectUser(person.user_id)}
              />
            </TableCell>
            {stats ? (
              <>
                <TableCell className="text-right text-base font-semibold tabular-nums">
                  {stats.completion_pct === null ? "–" : `${Math.round(stats.completion_pct)}%`}
                </TableCell>
                <TableCell className="px-6 py-3">
                  <OutcomeBar counts={stats} />
                </TableCell>
                <TableCell className="text-right tabular-nums">{stats.sessions_count}</TableCell>
                <TableCell className="text-right tabular-nums">{stats.carried_over_count}</TableCell>
                <WarningCell value={stats.high_priority_unfinished} />
              </>
            ) : (
              <TableCell colSpan={5} className="pl-6 text-muted-foreground">
                No counted days in these dates
              </TableCell>
            )}
            <WarningCell value={person.unconfirmed_days_count} />
            <TableCell className="text-right tabular-nums">
              {stats ? minutesToHuman(stats.estimated_minutes_total) : null}
            </TableCell>
            <TableCell className="pl-4 whitespace-nowrap text-muted-foreground">
              {stats?.last_work_date ? formatWorkDate(stats.last_work_date) : null}
            </TableCell>
            <TableCell className="pr-5">
              <ChevronRight className="size-4 text-muted-foreground transition-colors group-hover/row:text-foreground" />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
