// src/app/work-sessions/components/user-filter.tsx
// User filter button: opens a searchable list with "Select all". Picks are a
// draft until Apply is pressed, so the report reloads once, not on every click.

import { useState } from "react"
import { ChevronDown, Users } from "lucide-react"
import { Popover } from "radix-ui"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import type { SessionUser } from "../types"
import { UserMultiSelect } from "./user-multi-select"

type UserFilterProps = {
  id?: string
  users: SessionUser[]
  loading?: boolean
  /** Applied user ids; empty = everyone */
  value: number[]
  onApply: (ids: number[]) => void
  /** Most users that can be picked one by one ("everyone" has no limit) */
  max: number
  className?: string
}

export function UserFilter({ id, users, loading, value, onApply, max, className }: UserFilterProps) {
  const [open, setOpen] = useState(false)
  // null = nothing changed since opening, so show what is applied
  const [draft, setDraft] = useState<number[] | null>(null)

  // No filter means everyone, so everyone shows as checked
  const selected = draft ?? (value.length > 0 ? value : users.map((user) => user.id))
  const selectedSet = new Set(selected)
  const everyone = users.length > 0 && users.every((user) => selectedSet.has(user.id))

  const problem =
    loading || users.length === 0
      ? null
      : selected.length === 0
        ? "Select at least one user."
        : !everyone && selected.length > max
          ? `Select up to ${max} users, or select all.`
          : null

  const label =
    value.length === 0
      ? "All users"
      : value.length === 1
        ? (users.find((user) => user.id === value[0])?.name ?? "1 user")
        : `${value.length} users`

  function handleOpenChange(next: boolean) {
    setOpen(next)
    setDraft(null)
  }

  function apply() {
    onApply(everyone ? [] : selected)
    handleOpenChange(false)
  }

  return (
    <Popover.Root open={open} onOpenChange={handleOpenChange}>
      <Popover.Trigger asChild>
        <button
          id={id}
          type="button"
          className={cn(
            "flex h-10 w-full min-w-0 items-center gap-2 rounded-md border border-input bg-input/20 px-3 text-sm transition-colors outline-none hover:bg-input/40 focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30",
            className
          )}
        >
          <Users className="size-4 shrink-0 text-muted-foreground" />
          <span className="min-w-0 flex-1 truncate text-left">{label}</span>
          <ChevronDown
            className={cn("size-4 shrink-0 text-muted-foreground transition-transform", open && "rotate-180")}
          />
        </button>
      </Popover.Trigger>

      <Popover.Portal>
        <Popover.Content
          align="start"
          sideOffset={6}
          collisionPadding={12}
          aria-label="Filter by user"
          className="z-50 flex max-h-(--radix-popover-content-available-height) w-[min(26rem,calc(100vw-1.5rem))] flex-col overflow-hidden rounded-lg border bg-popover text-popover-foreground shadow-xl outline-none data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0"
        >
          <div className="min-h-0 overflow-y-auto p-3">
            <UserMultiSelect
              users={users}
              selected={selected}
              onChange={setDraft}
              loading={loading}
              maxHeight={220}
              // Checked is the normal state here, so keep the shared picker's red out of it
              className="[&_[data-slot=checkbox][data-state=checked]]:border-foreground [&_[data-slot=checkbox][data-state=checked]]:bg-foreground [&_[data-slot=checkbox][data-state=checked]]:text-background [&_label]:bg-transparent [&_label:hover]:bg-muted/50"
            />
          </div>
          <div className="flex shrink-0 items-center gap-2 border-t p-3">
            <p className="mr-auto text-xs text-destructive" aria-live="polite">
              {problem}
            </p>
            <Button variant="ghost" size="lg" onClick={() => handleOpenChange(false)}>
              Cancel
            </Button>
            <Button size="lg" onClick={apply} disabled={loading || users.length === 0 || problem !== null}>
              Apply
            </Button>
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}
