import { Avatar } from "@tomato/storage-ui";
import { cn, Typography } from "@tomato/ui";
import { getUserFullName, getUserInitials, type User } from "@/modules/user";

interface TodoUserAvatarProps {
  user: User;
  className?: string;
}

export function TodoUserAvatar({ user, className }: TodoUserAvatarProps) {
  return (
    <Avatar uuid={user.avatarFileId} alt={getUserFullName(user)} className={cn("size-6", className)}>
      <Typography className="text-xs">{getUserInitials(user)}</Typography>
    </Avatar>
  );
}
