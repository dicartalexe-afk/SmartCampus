import type { Language, PageId } from "../types";

export const navLabels: Record<Language, Record<PageId, string>> = {
  ru: {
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
  },
  en: {
    home: "Home",
    schedule: "Schedule",
    chats: "Chats",
    notifications: "Notifications",
    applications: "Requests",
    knowledge: "Knowledge base",
    profile: "Profile",
    settings: "Settings",
    teacher: "Teacher workspace",
    admin: "Admin panel",
    grades: "Grades",
  },
  kk: {
    home: "Басты бет",
    schedule: "Сабақ кестесі",
    chats: "Чаттар",
    notifications: "Хабарландырулар",
    applications: "Өтініштер",
    knowledge: "Білім базасы",
    profile: "Профиль",
    settings: "Баптаулар",
    teacher: "Оқытушы кабинеті",
    admin: "Әкімші панелі",
    grades: "Бағалар",
  },
};

export const mobileBlockTitle: Record<Language, string> = {
  ru: "Мобильное приложение",
  en: "Mobile app",
  kk: "Мобильді қосымша",
};

export const mobileBlockSubtitle: Record<Language, string> = {
  ru: "Всё важное в одном приложении",
  en: "Everything you need in one app",
  kk: "Барлық маңыздысы бір қосымшада",
};

export const downloadLabel: Record<Language, string> = {
  ru: "Скачать",
  en: "Download",
  kk: "Жүктеу",
};
