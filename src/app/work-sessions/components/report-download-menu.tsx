// src/app/work-sessions/components/report-download-menu.tsx
// One "Download" button for the two CSV files of the report. Both follow the
// filters on the page; the items file asks which users to export first.

import { useState } from "react"
import { ChevronDown, Download, FileSpreadsheet, Loader2 } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { workSessionService } from "../services/workSessionService"
import type { ReportParams, SessionUser, UnfinishedFilterValues } from "../types"
import { formatWorkDate, reportErrorMessage } from "../utils/format"
import { ExportItemsDialog } from "./export-items-dialog"

type ReportDownloadMenuProps = {
  /** null while the page filters are invalid */
  params: ReportParams | null
  /** Set while the "Unfinished work" list is open, so the file matches it */
  unfinishedFilters: UnfinishedFilterValues | null
  users: SessionUser[]
  usersLoading: boolean
}

function MenuEntry({ title, hint, onSelect }: { title: string; hint: string; onSelect: () => void }) {
  return (
    <DropdownMenuItem onSelect={onSelect} className="items-start gap-3 px-3 py-2.5">
      <FileSpreadsheet className="mt-0.5 size-4 text-muted-foreground" />
      <span>
        <span className="block text-sm font-medium">{title}</span>
        <span className="block text-xs text-muted-foreground">{hint}</span>
      </span>
    </DropdownMenuItem>
  )
}

export function ReportDownloadMenu({ params, unfinishedFilters, users, usersLoading }: ReportDownloadMenuProps) {
  const [downloading, setDownloading] = useState(false)
  const [itemsOpen, setItemsOpen] = useState(false)

  async function downloadSummary(summaryParams: ReportParams) {
    setDownloading(true)
    try {
      await workSessionService.exportCsv({ ...summaryParams, type: "summary" })
      toast.success("CSV downloaded")
    } catch (err) {
      toast.error(reportErrorMessage(err, undefined, "The file could not be downloaded. Try again."))
    } finally {
      setDownloading(false)
    }
  }

  const selectedIds = params?.user_ids ?? []
  const who =
    selectedIds.length === 0
      ? "All users"
      : selectedIds.length === 1
        ? (users.find((user) => user.id === selectedIds[0])?.name ?? "1 user")
        : `${selectedIds.length} users`

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" className="h-10 gap-2 px-4 text-sm" disabled={!params || downloading}>
            {downloading ? <Loader2 className="animate-spin" /> : <Download />}
            {downloading ? "Downloading…" : "Download"}
            {!downloading && <ChevronDown className="text-muted-foreground" />}
          </Button>
        </DropdownMenuTrigger>
        {params && (
          <DropdownMenuContent align="end" className="w-[min(21rem,calc(100vw-2rem))]">
            <DropdownMenuLabel className="px-3 py-2 text-xs font-normal text-muted-foreground">
              {formatWorkDate(params.start_date)} – {formatWorkDate(params.end_date)}
              <br />
              {who} · {params.include_open ? "open days included" : "confirmed days only"}
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <MenuEntry
              title={unfinishedFilters ? "Unfinished items (CSV)" : "All items (CSV)"}
              hint={
                unfinishedFilters
                  ? "Choose users, then export this list with your filters"
                  : "Choose users, then export one row per item"
              }
              onSelect={() => setItemsOpen(true)}
            />
            <MenuEntry
              title="People summary (CSV)"
              hint="One row per person, with all the numbers"
              onSelect={() => downloadSummary(params)}
            />
          </DropdownMenuContent>
        )}
      </DropdownMenu>

      {params && (
        <ExportItemsDialog
          open={itemsOpen}
          onOpenChange={setItemsOpen}
          params={params}
          unfinishedFilters={unfinishedFilters}
          users={users}
          usersLoading={usersLoading}
        />
      )}
    </>
  )
}
