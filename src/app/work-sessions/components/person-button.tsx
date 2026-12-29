import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

type PersonButtonProps = {
  name: string
  avatarUrl?: string | null
  onClick: () => void
}

// Two initials from a full name ("John Doe" → "JD")
function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)
}

/** Avatar + name that opens the person's report */
export function PersonButton({ name, avatarUrl, onClick }: PersonButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-haspopup="dialog"
      className="group/person flex max-w-full items-center gap-2 rounded-md text-left outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <Avatar className="size-7">
        <AvatarImage src={avatarUrl ?? undefined} alt="" />
        <AvatarFallback className="text-[9px]">{getInitials(name)}</AvatarFallback>
      </Avatar>
      <span className="truncate text-sm font-medium underline-offset-4 group-hover/person:text-primary group-hover/person:underline">
        {name}
      </span>
    </button>
  )
}
