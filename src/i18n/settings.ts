import type { InterfaceDensity, Language, TimeZoneOption } from "../types";

export const settingsMenu: Record<Language, string[]> = {
  ru: ["Общие настройки", "Уведомления", "Безопасность", "Приватность", "Интеграции", "О приложении"],
  en: ["General", "Notifications", "Security", "Privacy", "Integrations", "About"],
  kk: ["Жалпы баптаулар", "Хабарландырулар", "Қауіпсіздік", "Құпиялық", "Интеграциялар", "Қосымша туралы"],
};

export const settingsGeneral: Record<
  Language,
  {
    pageTitle: string;
    language: string;
    timezone: string;
    theme: string;
    density: string;
    themeLight: string;
    themeDark: string;
    themeSystem: string;
    densityLabels: Record<InterfaceDensity, string>;
    save: string;
    saved: string;
    toastSaved: string;
    langNames: Record<Language, string>;
  }
> = {
  ru: {
    pageTitle: "Настройки",
    language: "Язык интерфейса",
    timezone: "Часовой пояс",
    theme: "Тема",
    density: "Плотность интерфейса",
    themeLight: "Светлая",
    themeDark: "Тёмная",
    themeSystem: "Системная",
    densityLabels: { compact: "Компактная", standard: "Стандартная", comfortable: "Комфортная" },
    save: "Сохранить изменения",
    saved: "Сохранено ✓",
    toastSaved: "Настройки сохранены ✓",
    langNames: { ru: "Русский", en: "English", kk: "Қазақша" },
  },
  en: {
    pageTitle: "Settings",
    language: "Interface language",
    timezone: "Time zone",
    theme: "Theme",
    density: "Interface density",
    themeLight: "Light",
    themeDark: "Dark",
    themeSystem: "System",
    densityLabels: { compact: "Compact", standard: "Standard", comfortable: "Comfortable" },
    save: "Save changes",
    saved: "Saved ✓",
    toastSaved: "Settings saved",
    langNames: { ru: "Russian", en: "English", kk: "Kazakh" },
  },
  kk: {
    pageTitle: "Баптаулар",
    language: "Интерфейс тілі",
    timezone: "Уақыт белдеуі",
    theme: "Тақырып",
    density: "Интерфейс тығыздығы",
    themeLight: "Жарық",
    themeDark: "Қараңғы",
    themeSystem: "Жүйелік",
    densityLabels: { compact: "Ықшам", standard: "Стандартты", comfortable: "Жайлы" },
    save: "Өзгерістерді сақтау",
    saved: "Сақталды ✓",
    toastSaved: "Баптаулар сақталды",
    langNames: { ru: "Орысша", en: "Ағылшынша", kk: "Қазақша" },
  },
};

export const timezoneLabels: Record<Language, Record<TimeZoneOption, string>> = {
  ru: {
    "(GMT+5) Астана": "(GMT+5) Астана",
    "(GMT+6) Алматы": "(GMT+6) Алматы",
    "(GMT+3) Москва": "(GMT+3) Москва",
    "(GMT+0) Лондон": "(GMT+0) Лондон",
  },
  en: {
    "(GMT+5) Астана": "(GMT+5) Astana",
    "(GMT+6) Алматы": "(GMT+6) Almaty",
    "(GMT+3) Москва": "(GMT+3) Moscow",
    "(GMT+0) Лондон": "(GMT+0) London",
  },
  kk: {
    "(GMT+5) Астана": "(GMT+5) Астана",
    "(GMT+6) Алматы": "(GMT+6) Алматы",
    "(GMT+3) Москва": "(GMT+3) Мәскеу",
    "(GMT+0) Лондон": "(GMT+0) Лондон",
  },
};

export const settingsPanels: Record<
  Language,
  {
    notif: { title: string; rows: string[]; enabled: string };
    security: { title: string; current: string; newPass: string; confirm: string };
    privacy: { title: string; showProfile: string; showEmail: string; whoChat: string; chatAll: string; chatContacts: string; chatNone: string; on: string; off: string };
    integrations: { title: string; connect: string; activate: string };
    about: { title: string; blurb: string; version: string; support: string; checkUpdates: string };
  }
> = {
  ru: {
    notif: {
      title: "Уведомления",
      rows: ["Email уведомления", "Push уведомления", "SMS уведомления"],
      enabled: "Включено",
    },
    security: { title: "Безопасность", current: "Текущий пароль", newPass: "Новый пароль", confirm: "Подтверждение" },
    privacy: {
      title: "Приватность",
      showProfile: "Показывать профиль в поиске",
      showEmail: "Показывать email одногруппникам",
      whoChat: "Кто может писать в чате",
      chatAll: "Все студенты моего курса",
      chatContacts: "Только контакты",
      chatNone: "Никто",
      on: "Включено",
      off: "Выключено",
    },
    integrations: { title: "Интеграции", connect: "Подключить", activate: "Активировать" },
    about: {
      title: "О приложении",
      blurb: "SmartCampus — единая платформа студента для расписания, заявок, чатов и уведомлений.",
      version: "Версия:",
      support: "Поддержка:",
      checkUpdates: "Проверить обновления",
    },
  },
  en: {
    notif: {
      title: "Notifications",
      rows: ["Email notifications", "Push notifications", "SMS notifications"],
      enabled: "On",
    },
    security: { title: "Security", current: "Current password", newPass: "New password", confirm: "Confirm" },
    privacy: {
      title: "Privacy",
      showProfile: "Show profile in search",
      showEmail: "Show email to classmates",
      whoChat: "Who can message you in chat",
      chatAll: "All students on my course",
      chatContacts: "Contacts only",
      chatNone: "Nobody",
      on: "On",
      off: "Off",
    },
    integrations: { title: "Integrations", connect: "Connect", activate: "Activate" },
    about: {
      title: "About",
      blurb: "SmartCampus is a single student hub for schedule, requests, chats, and notifications.",
      version: "Version:",
      support: "Support:",
      checkUpdates: "Check for updates",
    },
  },
  kk: {
    notif: {
      title: "Хабарландырулар",
      rows: ["Email хабарландырулар", "Push хабарландырулар", "SMS хабарландырулар"],
      enabled: "Қосулы",
    },
    security: { title: "Қауіпсіздік", current: "Ағымдағы құпия сөз", newPass: "Жаңа құпия сөз", confirm: "Растау" },
    privacy: {
      title: "Құпиялық",
      showProfile: "Іздеуде профильді көрсету",
      showEmail: "Топтастарыңа email көрсету",
      whoChat: "Чатта кім жаза алады",
      chatAll: "Курсымдағы барлық студенттер",
      chatContacts: "Тек контактылар",
      chatNone: "Ешкім",
      on: "Қосулы",
      off: "Өшірулі",
    },
    integrations: { title: "Интеграциялар", connect: "Қосу", activate: "Белсендіру" },
    about: {
      title: "Қосымша туралы",
      blurb: "SmartCampus — сабақ кестесі, өтініштер, чаттар және хабарландырулар үшін бірыңғай студент платформасы.",
      version: "Нұсқа:",
      support: "Қолдау:",
      checkUpdates: "Жаңартуларды тексеру",
    },
  },
};
