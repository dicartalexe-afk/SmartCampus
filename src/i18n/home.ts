import type { Language } from "../types";
import type { PageId } from "../types";

type Quick = { title: string; subtitle: string; page: PageId };
type QuickCounts = { classesToday: number; unreadChats: number; unreadNotifications: number; activeRequests: number };

export function homeGreeting(language: Language, userName: string): string {
  if (language === "en") return `Welcome, ${userName}! 👋`;
  if (language === "kk") return `Қош келдіңіз, ${userName}! 👋`;
  return `Добро пожаловать, ${userName}! 👋`;
}

export function homeQuickCards(language: Language, counts: QuickCounts): Quick[] {
  if (language === "en") {
    return [
      { title: "Schedule", subtitle: `${counts.classesToday} classes today`, page: "schedule" },
      { title: "Chats", subtitle: `${counts.unreadChats} unread`, page: "chats" },
      { title: "Notifications", subtitle: `${counts.unreadNotifications} new`, page: "notifications" },
      { title: "Requests", subtitle: `${counts.activeRequests} active`, page: "applications" },
    ];
  }
  if (language === "kk") {
    return [
      { title: "Сабақ кестесі", subtitle: `Бүгін ${counts.classesToday} сабақ`, page: "schedule" },
      { title: "Чаттар", subtitle: `${counts.unreadChats} оқылмаған`, page: "chats" },
      { title: "Хабарландырулар", subtitle: `${counts.unreadNotifications} жаңа`, page: "notifications" },
      { title: "Өтініштер", subtitle: `${counts.activeRequests} белсенді`, page: "applications" },
    ];
  }
  return [
    { title: "Расписание", subtitle: `Сегодня ${counts.classesToday} пар`, page: "schedule" },
    { title: "Чаты", subtitle: `${counts.unreadChats} непрочитанных`, page: "chats" },
    { title: "Уведомления", subtitle: `${counts.unreadNotifications} новых`, page: "notifications" },
    { title: "Заявки", subtitle: `${counts.activeRequests} активные`, page: "applications" },
  ];
}

export const homeUi: Record<
  Language,
  {
    searchPlaceholder: string;
    searchEmpty: string;
    unreadHeading: string;
    noUnread: string;
    openAllNotifications: string;
    profile: string;
    settings: string;
    logout: string;
    notificationsAria: string;
    profileMenuAria: string;
    markReadToast: string;
    weekDaysShort: string[];
  }
> = {
  ru: {
    searchPlaceholder: "Поиск по порталу...",
    searchEmpty: "Введите текст для поиска",
    unreadHeading: "Непрочитанные уведомления",
    noUnread: "Новых уведомлений нет",
    openAllNotifications: "Открыть все уведомления",
    profile: "Профиль",
    settings: "Настройки",
    logout: "Выйти",
    notificationsAria: "Уведомления",
    profileMenuAria: "Меню профиля",
    markReadToast: "Уведомление отмечено как прочитанное",
    weekDaysShort: ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"],
  },
  en: {
    searchPlaceholder: "Search the portal...",
    searchEmpty: "Enter a search query",
    unreadHeading: "Unread notifications",
    noUnread: "No new notifications",
    openAllNotifications: "View all notifications",
    profile: "Profile",
    settings: "Settings",
    logout: "Log out",
    notificationsAria: "Notifications",
    profileMenuAria: "Profile menu",
    markReadToast: "Marked as read",
    weekDaysShort: ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"],
  },
  kk: {
    searchPlaceholder: "Порталдан іздеу...",
    searchEmpty: "Іздеу мәтінін енгізіңіз",
    unreadHeading: "Оқылмаған хабарландырулар",
    noUnread: "Жаңа хабарландыру жоқ",
    openAllNotifications: "Барлық хабарландырулар",
    profile: "Профиль",
    settings: "Баптаулар",
    logout: "Шығу",
    notificationsAria: "Хабарландырулар",
    profileMenuAria: "Профиль мәзірі",
    markReadToast: "Оқылды деп белгіленді",
    weekDaysShort: ["Дс", "Сс", "Ср", "Бс", "Жм", "Сн", "Жк"],
  },
};
