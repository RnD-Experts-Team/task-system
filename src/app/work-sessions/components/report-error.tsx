import { AlertCircle, RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"

/** Error block with a Retry button, shown in place of a report part that failed */
export function ReportError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div
      role="alert"
      className="flex items-center gap-3 rounded-lg border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive"
    >
      <AlertCircle className="size-4 shrink-0" />
      <span className="flex-1">{message}</span>
      <Button variant="ghost" size="sm" className="gap-1.5" onClick={onRetry}>
        <RefreshCw />
        Retry
      </Button>
    </div>
  )
}
