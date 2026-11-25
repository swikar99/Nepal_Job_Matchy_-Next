import {
  BellIcon, BookmarkIcon, BriefcaseIcon, Building2Icon, FileTextIcon, GiftIcon, HomeIcon, LifeBuoyIcon,
  MessageCircleIcon, PackageIcon, SettingsIcon, SparklesIcon, UserCheckIcon, UserIcon, UsersIcon, UserXIcon,
} from "lucide-react";
import type { Role } from "@/lib/auth/tokens";

export const NAV = {
  jobseeker: [
    { label: "Overview", href: "/jobseeker/overview", icon: HomeIcon },
    { label: "Jobs", href: "/jobseeker/jobs", icon: BriefcaseIcon, tab: true },
    { label: "Matches", href: "/jobseeker/matches", icon: SparklesIcon, tab: true },
    { label: "Applications", href: "/jobseeker/applications", icon: FileTextIcon },
    { label: "Saved jobs", href: "/jobseeker/saved-jobs", icon: BookmarkIcon },
    { label: "Chat", href: "/jobseeker/chat", icon: MessageCircleIcon, tab: true },
    { label: "Profile", href: "/jobseeker/profile", icon: UserIcon, tab: true },
    { label: "Notifications", href: "/jobseeker/notifications", icon: BellIcon },
    { label: "Refer friends", href: "/jobseeker/refer-and-earn", icon: GiftIcon },
    { label: "Settings", href: "/jobseeker/settings", icon: SettingsIcon },
  ],
  employer: [
    { label: "Overview", href: "/employer/overview", icon: HomeIcon, tab: true },
    { label: "Jobs", href: "/employer/jobs", icon: BriefcaseIcon, tab: true, also: "/employer/job" },
    { label: "Candidates", href: "/employer/candidates", icon: UsersIcon, tab: true },
    { label: "Saved", href: "/employer/saved", icon: BookmarkIcon },
    { label: "Hires", href: "/employer/hires", icon: UserCheckIcon },
    { label: "Rejections", href: "/employer/rejections", icon: UserXIcon },
    { label: "Chat", href: "/employer/chat", icon: MessageCircleIcon, tab: true },
    { label: "Profile", href: "/employer/profile", icon: Building2Icon },
    { label: "Plans", href: "/employer/packages", icon: PackageIcon },
    { label: "Notifications", href: "/employer/notifications", icon: BellIcon },
    { label: "Refer friends", href: "/employer/referrals", icon: GiftIcon },
    { label: "Settings", href: "/settings/billing", icon: SettingsIcon, also: "/settings" },
    { label: "Support", href: "/employer/support", icon: LifeBuoyIcon },
  ],
} satisfies Record<Role, { label: string; href: string; icon: typeof HomeIcon; tab?: boolean; also?: string }[]>;
