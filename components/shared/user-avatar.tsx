import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { getInitials } from "@/lib/formatters";
import { cn } from "@/lib/utils";

const AVATAR_TONES = [
  "bg-slate-100 text-slate-700",
  "bg-blue-50 text-blue-700",
  "bg-emerald-50 text-emerald-700",
  "bg-amber-50 text-amber-800",
  "bg-indigo-50 text-indigo-700",
  "bg-teal-50 text-teal-700",
];

function getToneIndex(name: string): number {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = (hash + name.charCodeAt(i)) % AVATAR_TONES.length;
  }
  return hash;
}

interface UserAvatarProps {
  name: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const SIZE_MAP = {
  sm: "h-6.5 w-6.5 text-[10px]",
  md: "h-8 w-8 text-[11px]",
  lg: "h-10 w-10 text-xs",
};

export function UserAvatar({ name, size = "md", className }: UserAvatarProps) {
  const tone = AVATAR_TONES[getToneIndex(name)];
  return (
    <Avatar className={cn(SIZE_MAP[size], className)}>
      <AvatarFallback className={cn("font-semibold", tone)}>
        {getInitials(name)}
      </AvatarFallback>
    </Avatar>
  );
}
