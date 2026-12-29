// src/app/work-sessions/components/unfinished-report-table.tsx
// Partial and not done items with the reason, newest day first.

import { CheckCircle2 } from "lucide-react"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import type { UnfinishedRow } from "../types"
import { formatWorkDate } from "../utils/format"
import { EmptyState } from "./empty-state"
import { PersonButton } from "./person-button"
import { OutcomeLabel, PriorityLabel } from "./report-labels"

type UnfinishedReportTableProps = {
  rows: UnfinishedRow[]
  onSelectUser: (userId: number) => void
}

export function UnfinishedReportTable({ rows, onSelectUser }: UnfinishedReportTableProps) {
  if (rows.length === 0) {
    return (
      <EmptyState icon={CheckCircle2} title="No unfinished work" description="No items match these filters." />
    )
  }

  return (
    <div className="w-full overflow-x-auto rounded-md border">
      <Table className="text-sm">
        <TableHeader>
          <TableRow>
            <TableHead>Day</TableHead>
            <TableHead className="min-w-[130px]">Employee</TableHead>
            <TableHead className="min-w-[140px]">Item</TableHead>
            <TableHead>Result</TableHead>
            <TableHead className="min-w-[160px]">Reason</TableHead>
            <TableHead className="min-w-[90px]">Project</TableHead>
            <TableHead>Priority</TableHead>
            <TableHead className="min-w-[90px] whitespace-normal">Moved to a later day</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row.id} className="align-top">
              <TableCell className="whitespace-nowrap">{formatWorkDate(row.work_date)}</TableCell>
              <TableCell>
                <PersonButton name={row.user_name} onClick={() => onSelectUser(row.user_id)} />
              </TableCell>
              <TableCell className="whitespace-normal">
                <p className="text-sm font-medium break-words">{row.title}</p>
                {row.task_name && <p className="text-xs text-muted-foreground break-words">{row.task_name}</p>}
              </TableCell>
              <TableCell>
                <OutcomeLabel outcome={row.outcome} />
              </TableCell>
              <TableCell className="whitespace-normal">
                {row.outcome_note ? (
                  <p className="text-sm break-words whitespace-pre-wrap">{row.outcome_note}</p>
                ) : (
                  <span className="text-muted-foreground italic">No reason written</span>
                )}
              </TableCell>
              <TableCell className="whitespace-normal">{row.project_name ?? "–"}</TableCell>
              <TableCell>
                <PriorityLabel priority={row.priority} unfinished />
              </TableCell>
              <TableCell>
                {row.moved_to_later_day ? "Yes" : <span className="text-muted-foreground">No</span>}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
