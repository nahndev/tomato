import { AwardIcon, BadgeCheckIcon, BriefcaseIcon, Building2Icon, UsersIcon, type LucideIcon } from "lucide-react";

/** Names, as a Server Component cannot pass the icon itself. */
export const NAV_ICONS = {
  building: Building2Icon,
  users: UsersIcon,
  briefcase: BriefcaseIcon,
  award: AwardIcon,
  badge: BadgeCheckIcon,
} satisfies Record<string, LucideIcon>;
export type NavIcon = keyof typeof NAV_ICONS;
