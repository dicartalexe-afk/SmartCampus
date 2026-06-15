import type { LucideIcon } from "lucide-react";

export type PageId =
  | "home"
  | "schedule"
  | "chats"
  | "notifications"
  | "applications"
  | "knowledge"
  | "profile"
  | "settings"
  | "teacher"
  | "admin"
  | "grades";

export type UserRole = "student" | "teacher" | "admin";

export type UserProfileFields = {
  groupName?: string;
  course?: string;
  phone?: string;
  banned?: boolean;
  subtitle?: string;
  faculty?: string;
  birth?: string;
  prefsLanguage?: string;
  prefsNotifications?: string;
};

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
} & UserProfileFields;

export type AdminUser = SessionUser & {
  groupName: string;
  course: string;
  phone: string;
  banned: boolean;
};

export type SidebarItem = {
  id: PageId;
  label: string;
  icon: LucideIcon;
  badge?: number;
};

export type ScheduleItem = {
  id: string;
  start: string;
  end: string;
  title: string;
  room: string;
  type?: "lecture" | "practice";
  teacher?: string;
  badge?: string;
  badgeColor?: string;
};

export type NotificationCategory = "important" | "system" | "events";

export type NotificationItem = {
  id: string;
  title: string;
  time: string;
  text: string;
  icon?: LucideIcon;
  category: NotificationCategory;
  read: boolean;
  color: string;
};

export type ApplicationStatus = "pending" | "approved" | "rejected";

export type AppItem = {
  id: string;
  userId?: string;
  assignedTo?: string;
  typeKey?: string;
  /** Legacy / custom text when not from built-in catalog */
  title?: string;
  /** Built-in template id (a1–a4) or form key for new items */
  titleKey?: string;
  date: string;
  status: ApplicationStatus;
  statusColor: string;
  /** Translation keys for timeline steps (see i18n) */
  timeline: string[];
  /** Built-in comment key or literal user comment */
  comments: string;
  attachmentName?: string;
  attachmentData?: string;
};

export type ThemeMode = "light" | "dark" | "system";
export type Language = "ru" | "en" | "kk";
export type InterfaceDensity = "compact" | "standard" | "comfortable";
export type TimeZoneOption = "(GMT+5) Астана" | "(GMT+6) Алматы" | "(GMT+3) Москва" | "(GMT+0) Лондон";

export type ToastType = "success" | "error" | "info";
export type ToastMessage = {
  id: string;
  type: ToastType;
  text: string;
  title?: string;
};
