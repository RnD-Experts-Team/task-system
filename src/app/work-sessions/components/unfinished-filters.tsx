// src/app/work-sessions/components/unfinished-filters.tsx
// Filters of the "Unfinished work" list. The CSV download uses them too.

import { X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { SearchableSelect } from "@/components/ui/searchable-select"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { PRIORITY_LABELS, type ItemPriority, type ReportProject, type UnfinishedFilterValues } from "../types"
import { NO_UNFINISHED_FILTERS } from "../utils/unfinishedFilters"

type UnfinishedFiltersProps = {
  value: UnfinishedFilterValues
  onChange: (value: UnfinishedFilterValues) => void
  /** null hides the project filter (no access to the project list) */
  projects: ReportProject[] | null
  projectsLoading: boolean
}

const PRIORITIES: ItemPriority[] = ["critical", "high", "medium", "low"]

export function UnfinishedFilters({ value, onChange, projects, projectsLoading }: UnfinishedFiltersProps) {
  const active = value.outcome !== "all" || value.priority !== "all" || value.project_id !== "all"

  return (
    <div className="flex flex-wrap items-center gap-3" role="group" aria-label="Filter unfinished work">
      <ToggleGroup
        type="single"
        variant="outline"
        value={value.outcome}
        // Radix emits "" when the active item is clicked again — ignore it
        onValueChange={(outcome) =>
          outcome && onChange({ ...value, outcome: outcome as UnfinishedFilterValues["outcome"] })
        }
        aria-label="Result"
      >
        <ToggleGroupItem value="all" className="h-9 px-3 text-sm">
          All
        </ToggleGroupItem>
        <ToggleGroupItem value="partial" className="h-9 px-3 text-sm">
          Partial
        </ToggleGroupItem>
        <ToggleGroupItem value="not_done" className="h-9 px-3 text-sm">
          Not done
        </ToggleGroupItem>
      </ToggleGroup>

      <Select
        value={value.priority}
        onValueChange={(priority) => onChange({ ...value, priority: priority as UnfinishedFilterValues["priority"] })}
      >
        <SelectTrigger aria-label="Priority" className="w-40 text-sm data-[size=default]:h-9">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All priorities</SelectItem>
          {PRIORITIES.map((priority) => (
            <SelectItem key={priority} value={priority}>
              {PRIORITY_LABELS[priority]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {(projects || projectsLoading) && (
        <SearchableSelect
          value={String(value.project_id)}
          onValueChange={(id) => onChange({ ...value, project_id: id === "all" ? "all" : Number(id) })}
          options={[
            { value: "all", label: "All projects" },
            ...(projects ?? []).map((project) => ({ value: String(project.id), label: project.name })),
          ]}
          loading={projectsLoading}
          emptyMessage="No projects match your search."
          className="w-56 [&>button]:h-9 [&>button]:text-sm"
        />
      )}

      {active && (
        <Button variant="ghost" size="lg" className="h-9 text-muted-foreground" onClick={() => onChange(NO_UNFINISHED_FILTERS)}>
          <X />
          Clear filters
        </Button>
      )}
    </div>
  )
}
