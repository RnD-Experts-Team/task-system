import type { SessionUser } from "../types"

/** Most user ids the report API accepts in one request ("everyone" sends none) */
export const MAX_REPORT_USERS = 100

/** Checks a user selection. Everyone selected needs no ids, so it has no limit. */
export function checkUserSelection(users: SessionUser[], selected: number[], max: number) {
  const selectedSet = new Set(selected)
  const everyone = users.length > 0 && users.every((user) => selectedSet.has(user.id))
  const problem =
    users.length === 0
      ? null
      : selected.length === 0
        ? "Select at least one user."
        : !everyone && selected.length > max
          ? `Select up to ${max} users, or select all.`
          : null
  return { everyone, problem }
}

/** Checked is the normal state in these pickers, so keep the shared picker's red out of it */
export const NEUTRAL_PICKER_CLASS =
  "[&_[data-slot=checkbox][data-state=checked]]:border-foreground [&_[data-slot=checkbox][data-state=checked]]:bg-foreground [&_[data-slot=checkbox][data-state=checked]]:text-background [&_label]:bg-transparent [&_label:hover]:bg-muted/50"
