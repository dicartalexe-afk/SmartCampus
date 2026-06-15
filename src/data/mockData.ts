import {
  Bell,
  BookOpen,
  Calendar,
  CheckCircle2,
  FileText,
  GraduationCap,
  Home,
  List,
  Megaphone,
  MessageCircle,
  Puzzle,
  Settings,
  User,
  Shield,
  Briefcase,
} from "lucide-react";
import type { AppItem, NotificationItem, PageId, ScheduleItem, SidebarItem, UserRole } from "../types";

export const sidebarItems: SidebarItem[] = [
  { id: "home", label: "Главная", icon: Home },
  { id: "schedule", label: "Расписание", icon: Calendar },
  { id: "chats", label: "Чаты", icon: MessageCircle },
  { id: "notifications", label: "Уведомления", icon: Bell, badge: 4 },
  { id: "applications", label: "Заявки", icon: FileText },
  { id: "knowledge", label: "База знаний", icon: BookOpen },
  { id: "profile", label: "Профиль", icon: User },
  { id: "settings", label: "Настройки", icon: Settings },
];

export const sidebarItemsByRole: Record<UserRole, SidebarItem[]> = {
  student: sidebarItems,
  teacher: [
    { id: "teacher", label: "Кабинет преподавателя", icon: Briefcase },
    { id: "schedule", label: "Расписание", icon: Calendar },
    { id: "grades", label: "Оценки", icon: GraduationCap },
    { id: "applications", label: "Заявки", icon: FileText },
    { id: "chats", label: "Чаты", icon: MessageCircle },
    { id: "notifications", label: "Уведомления", icon: Bell },
    { id: "knowledge", label: "База знаний", icon: BookOpen },
    { id: "profile", label: "Профиль", icon: User },
    { id: "settings", label: "Настройки", icon: Settings },
  ],
  admin: [
    { id: "admin", label: "Панель администратора", icon: Shield },
    { id: "notifications", label: "Уведомления", icon: Bell },
    { id: "applications", label: "Заявки", icon: FileText },
    { id: "knowledge", label: "База знаний", icon: BookOpen },
    { id: "settings", label: "Настройки", icon: Settings },
  ],
};

export const pageTitle: Record<PageId, string> = {
  home: "Главная",
  schedule: "Расписание",
  chats: "Чаты",
  notifications: "Уведомления",
  applications: "Заявки",
  knowledge: "База знаний",
  profile: "Профиль",
  settings: "Настройки",
  teacher: "Кабинет преподавателя",
  admin: "Панель администратора",
  grades: "Оценки",
};

export const todayClasses: ScheduleItem[] = [
  { id: "cls1", start: "09:00", end: "10:30", title: "cls_algo", room: "Ауд. 402", type: "lecture", teacher: "Иван Петров", badge: "now", badgeColor: "bg-[#EFF6FF] text-[#3B82F6]" },
  { id: "cls2", start: "10:40", end: "12:10", title: "cls_discrete", room: "Ауд. 305", type: "practice", teacher: "Олег Смирнов" },
  { id: "cls3", start: "13:00", end: "14:30", title: "cls_english", room: "Ауд. 212", type: "practice", teacher: "Мария Иванова" },
  { id: "cls4", start: "15:00", end: "16:30", title: "cls_philosophy", room: "Ауд. 101", type: "lecture", teacher: "Алексей Нуртаев" },
];

export const notifications: NotificationItem[] = [
  {
    id: "n1",
    title: "",
    time: "",
    text: "",
    category: "important",
    read: false,
    icon: Megaphone,
    color: "bg-[#FFF7ED] text-[#F97316]",
  },
  {
    id: "n2",
    category: "system",
    read: false,
    title: "",
    time: "",
    text: "",
    icon: BookOpen,
    color: "bg-[#F0FDF4] text-[#22C55E]",
  },
  {
    id: "n3",
    category: "events",
    read: false,
    title: "",
    time: "",
    text: "",
    icon: Calendar,
    color: "bg-[#FEFCE8] text-[#EAB308]",
  },
  {
    id: "n4",
    category: "important",
    read: false,
    title: "",
    time: "",
    text: "",
    icon: CheckCircle2,
    color: "bg-[#F0FDF4] text-[#22C55E]",
  },
  {
    id: "n5",
    category: "system",
    read: false,
    title: "",
    time: "",
    text: "",
    icon: Bell,
    color: "bg-[#EFF6FF] text-[#3B82F6]",
  },
];

export const apps: AppItem[] = [
  {
    id: "a1",
    titleKey: "a1",
    date: "2024-05-19",
    status: "pending",
    statusColor: "bg-[#FFF7ED] text-[#F97316]",
    timeline: ["tl_created", "tl_accepted_dept", "tl_dean_review"],
    comments: "c_a1",
  },
  {
    id: "a2",
    titleKey: "a2",
    date: "2024-05-18",
    status: "approved",
    statusColor: "bg-[#F0FDF4] text-[#22C55E]",
    timeline: ["tl_created", "tl_reviewed", "tl_approved"],
    comments: "c_a2",
  },
  {
    id: "a3",
    titleKey: "a3",
    date: "2024-05-15",
    status: "rejected",
    statusColor: "bg-[#FEF2F2] text-[#EF4444]",
    timeline: ["tl_created", "tl_data_check", "tl_rejected"],
    comments: "c_a3",
  },
  {
    id: "a4",
    titleKey: "a4",
    date: "2024-05-10",
    status: "approved",
    statusColor: "bg-[#F0FDF4] text-[#22C55E]",
    timeline: ["tl_created", "tl_reviewed", "tl_approved"],
    comments: "c_a4",
  },
];

export type KnowledgeTagId = "study" | "documents" | "services" | "instructions" | "faq";

export const knowledgeArticles = [
  {
    id: "ka1",
    titleKey: "ka1",
    date: "12.05.2024",
    tagId: "instructions" as const,
    views: "",
    bodyKey: "ka1",
  },
  {
    id: "ka2",
    titleKey: "ka2",
    date: "10.05.2024",
    tagId: "study" as const,
    views: "",
    bodyKey: "ka2",
  },
  {
    id: "ka3",
    titleKey: "ka3",
    date: "08.05.2024",
    tagId: "study" as const,
    views: "1.3k",
    bodyKey: "ka3",
  },
  {
    id: "ka4",
    titleKey: "ka4",
    date: "03.05.2024",
    tagId: "documents" as const,
    views: "502",
    bodyKey: "ka4",
  },
];

export const knowledgeCategories: { tagId: KnowledgeTagId; count: number; icon: typeof GraduationCap; color: string }[] = [
  { tagId: "study", count: 24, icon: GraduationCap, color: "bg-blue-100 text-blue-600" },
  { tagId: "documents", count: 18, icon: FileText, color: "bg-orange-100 text-orange-600" },
  { tagId: "services", count: 31, icon: Puzzle, color: "bg-emerald-100 text-emerald-600" },
  { tagId: "instructions", count: 27, icon: List, color: "bg-blue-100 text-blue-600" },
  { tagId: "faq", count: 12, icon: MessageCircle, color: "bg-violet-100 text-violet-600" },
];

export type KnowledgeArticle = (typeof knowledgeArticles)[number];
