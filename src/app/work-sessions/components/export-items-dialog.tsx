// src/app/work-sessions/components/export-items-dialog.tsx
// Choose the users, then export their items as one CSV file. Starts with the
// users selected on the page; the choice here does not change the page.

import { useState } from "react"
import { AlertCircle, Download, Loader2 } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { workSessionService } from "../services/workSessionService"
import type { ReportParams, SessionUser, UnfinishedFilterValues } from "../types"
import { formatWorkDate, reportErrorMessage } from "../utils/format"
import { checkUserSelection, MAX_REPORT_USERS, NEUTRAL_PICKER_CLASS } from "../utils/userSelection"
import { UserMultiSelect } from "./user-multi-select"

type ExportItemsDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  params: ReportParams
  /** Set to export only the unfinished items that match these filters */
  unfinishedFilters: UnfinishedFilterValues | null
  users: SessionUser[]
  usersLoading: boolean
}

export function ExportItemsDialog({ open, onOpenChange, ...formProps }: ExportItemsDialogProps) {
  const [exporting, setExporting] = useState(false)

  return (
    <Dialog open={open} onOpenChange={(next) => !exporting && onOpenChange(next)}>
      <DialogContent className="flex max-h-[calc(100dvh-2rem)] flex-col gap-4 p-5 sm:max-w-md">
        {/* Mounted only while open, so every opening starts from the page's users */}
        <ExportItemsForm
          {...formProps}
          exporting={exporting}
          setExporting={setExporting}
          onClose={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  )
}

type ExportItemsFormProps = Omit<ExportItemsDialogProps, "open" | "onOpenChange"> & {
  exporting: boolean
  setExporting: (exporting: boolean) => void
  onClose: () => void
}

function ExportItemsForm({
  params,
  unfinishedFilters,
  users,
  usersLoading,
  exporting,
  setExporting,
  onClose,
}: ExportItemsFormProps) {
  // null = nothing changed yet, so show the page's users (none = everyone)
  const [draft, setDraft] = useState<number[] | null>(null)
  const [error, setError] = useState<string | null>(null)

  const pageUserIds = params.user_ids ?? []
  const selected = draft ?? (pageUserIds.length > 0 ? pageUserIds : users.map((user) => user.id))
  const { everyone, problem } = checkUserSelection(users, selected, MAX_REPORT_USERS)

  // Exporting does not require access to the user list
  const noUserList = !usersLoading && users.length === 0

  async function handleExport() {
    setExporting(true)
    setError(null)
    try {
      await workSessionService.exportCsv({
        ...params,
        user_ids: everyone ? [] : selected,
        type: "details",
        ...(unfinishedFilters && {
          ...unfinishedFilters,
          outcome: unfinishedFilters.outcome === "all" ? "unfinished" : unfinishedFilters.outcome,
        }),
      })
      toast.success("CSV downloaded")
      onClose()
    } catch (err) {
      setError(reportErrorMessage(err, undefined, "The file could not be downloaded. Try again."))
    } finally {
      setExporting(false)
    }
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle>{unfinishedFilters ? "Export unfinished items" : "Export all items"}</DialogTitle>
        <DialogDescription>
          {formatWorkDate(params.start_date)} – {formatWorkDate(params.end_date)} ·{" "}
          {params.include_open ? "open days included" : "confirmed days only"}
          {unfinishedFilters && " · with the filters of the list"}
        </DialogDescription>
      </DialogHeader>

      {noUserList ? (
        <p className="text-sm text-muted-foreground">
          The list of users is not available to you, so the file will include everyone.
        </p>
      ) : (
        <fieldset disabled={exporting} className="min-h-0 min-w-0 overflow-y-auto disabled:opacity-60">
          <legend className="sr-only">Users to export</legend>
          <UserMultiSelect
            users={users}
            selected={selected}
            onChange={setDraft}
            loading={usersLoading}
            maxHeight={260}
            className={NEUTRAL_PICKER_CLASS}
          />
        </fieldset>
      )}

      {error && (
        <p role="alert" className="flex items-start gap-2 text-sm text-destructive">
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          {error}
        </p>
      )}

      <div className="flex items-center gap-2">
        <p className="mr-auto text-xs text-destructive" aria-live="polite">
          {!usersLoading && problem}
        </p>
        <Button variant="ghost" size="lg" onClick={onClose} disabled={exporting}>
          Cancel
        </Button>
        <Button
          size="lg"
          onClick={handleExport}
          disabled={exporting || usersLoading || problem !== null}
        >
          {exporting ? <Loader2 className="animate-spin" /> : <Download />}
          {exporting ? "Exporting…" : "Apply"}
        </Button>
      </div>
    </>
  )
}
