import { format, parseISO } from "date-fns";
import { enUS, kk as kkLocale, ru } from "date-fns/locale";
import type { AppItem, Language, NotificationItem, ScheduleItem } from "../types";
import type { KnowledgeTagId } from "../data/mockData";

const L = { ru, en: enUS, kk: kkLocale };

export const authStrings: Record<
  Language,
  {
    tagline: string;
    hero: string;
    bullets: string[];
    loginTab: string;
    registerTab: string;
    welcomeLogin: string;
    welcomeRegister: string;
    hint: string;
    demoHint: string;
    demoName: string;
    namePh: string;
    passwordPh: string;
    submitLogin: string;
    submitRegister: string;
    google: string;
    googleLoading: string;
    fillEmailPassword: string;
    enterName: string;
    loginFailed: string;
    emailPh: string;
  }
> = {
  ru: {
    tagline: "Цифровая экосистема студента",
    hero: "Учеба, заявки и чаты в одном красивом интерфейсе.",
    bullets: [
      "Быстрый вход по почте и соцсетям",
      "Единый доступ к расписанию и уведомлениям",
      "Защищённая авторизация и персональные данные",
      "Интуитивный интерфейс для управления задачами",
    ],
    loginTab: "Вход",
    registerTab: "Регистрация",
    welcomeLogin: "Добро пожаловать!",
    welcomeRegister: "Создать аккаунт",
    hint: "Используйте email/пароль или вход через Google.",
    demoHint: "Тест-аккаунт: demo@smartcampus.app 123456",
    demoName: "Санжар",
    namePh: "Ваше имя",
    passwordPh: "Пароль",
    submitLogin: "Войти",
    submitRegister: "Зарегистрироваться",
    google: "Войти через Google",
    googleLoading: "Подключение...",
    fillEmailPassword: "Заполните email и пароль",
    enterName: "Введите имя",
    loginFailed: "Не удалось выполнить вход",
    emailPh: "Электронная почта",
  },
  en: {
    tagline: "Your digital student ecosystem",
    hero: "Classes, requests, and chats in one polished interface.",
    bullets: [
      "Quick sign-in with email and social accounts",
      "One place for schedule and notifications",
      "Secure sign-in and personal data",
      "Intuitive tools for everyday tasks",
    ],
    loginTab: "Sign in",
    registerTab: "Register",
    welcomeLogin: "Welcome back!",
    welcomeRegister: "Create an account",
    hint: "Use email/password or continue with Google.",
    demoHint: "Demo account: demo@smartcampus.app / 123456",
    demoName: "Sanzhar",
    namePh: "Your name",
    passwordPh: "Password",
    submitLogin: "Sign in",
    submitRegister: "Create account",
    google: "Continue with Google",
    googleLoading: "Connecting...",
    fillEmailPassword: "Enter email and password",
    enterName: "Enter your name",
    loginFailed: "Sign-in failed",
    emailPh: "Email",
  },
  kk: {
    tagline: "Студенттің цифрлық экожүйесі",
    hero: "Сабақтар, өтініштер мен чаттар бір интерфейсте.",
    bullets: [
      "Пошта және әлеуметтік желілер арқылы жылдам кіру",
      "Кесте мен хабарландыруларға бірыңғай қолжетімділік",
      "Қауіпсіз кіру және жеке деректер",
      "Тапсырмаларды басқаруға ыңғайлы интерфейс",
    ],
    loginTab: "Кіру",
    registerTab: "Тіркелу",
    welcomeLogin: "Қош келдіңіз!",
    welcomeRegister: "Аккаунт жасау",
    hint: "Email/құпия сөз немесе Google арқылы кіріңіз.",
    demoHint: "Тест: demo@smartcampus.app / 123456",
    demoName: "Санжар",
    namePh: "Атыңыз",
    passwordPh: "Құпия сөз",
    submitLogin: "Кіру",
    submitRegister: "Тіркелу",
    google: "Google арқылы кіру",
    googleLoading: "Қосылуда...",
    fillEmailPassword: "Email мен құпия сөзді енгізіңіз",
    enterName: "Атыңызды енгізіңіз",
    loginFailed: "Кіру сәтсіз аяқталды",
    emailPh: "Email",
  },
};

export const appAuthMessages: Record<
  Language,
  { wrongCredentials: string; emailExists: string; googleFail: string; welcome: (name: string) => string; accountCreated: (name: string) => string }
> = {
  ru: {
    wrongCredentials: "Неверный email или пароль",
    emailExists: "Пользователь с таким email уже существует",
    googleFail: "Не удалось войти через Google",
    welcome: (name) => `Успешный вход, ${name}`,
    accountCreated: (name) => `Аккаунт создан, ${name}`,
  },
  en: {
    wrongCredentials: "Invalid email or password",
    emailExists: "An account with this email already exists",
    googleFail: "Could not sign in with Google",
    welcome: (name) => `Signed in, ${name}`,
    accountCreated: (name) => `Account created, ${name}`,
  },
  kk: {
    wrongCredentials: "Email немесе құпия сөз қате",
    emailExists: "Бұл email бойынша аккаунт бар",
    googleFail: "Google арқылы кіру мүмкін болмады",
    welcome: (name) => `Сәтті кірдіңіз, ${name}`,
    accountCreated: (name) => `Аккаунт жасалды, ${name}`,
  },
};

export const studentDefaultName: Record<Language, string> = {
  ru: "Студент",
  en: "Student",
  kk: "Студент",
};

export const notificationUi: Record<
  Language,
  { pageTitle: string; markAll: string; allRead: string; showAll: string; tabs: Record<"all" | "important" | "system" | "events", string> }
> = {
  ru: {
    pageTitle: "Уведомления",
    markAll: "Отметить все как прочитанные",
    allRead: "Все прочитаны ✓",
    showAll: "Показать все уведомления",
    tabs: { all: "Все", important: "Важные", system: "Системные", events: "События" },
  },
  en: {
    pageTitle: "Notifications",
    markAll: "Mark all as read",
    allRead: "All read ✓",
    showAll: "Show all notifications",
    tabs: { all: "All", important: "Important", system: "System", events: "Events" },
  },
  kk: {
    pageTitle: "Хабарландырулар",
    markAll: "Барлығын оқылды деп белгілеу",
    allRead: "Барлығы оқылды ✓",
    showAll: "Барлық хабарландырулар",
    tabs: { all: "Барлығы", important: "Маңызды", system: "Жүйелік", events: "Оқиғалар" },
  },
};

const NOTIF_BODY: Record<string, Record<Language, { title: string; text: string; time: string }>> = {
  n1: {
    ru: { title: "Изменение в расписании", text: "Пара «Философия» перенесена на 15:30", time: "1 ч назад" },
    en: { title: "Schedule change", text: "Philosophy class moved to 15:30", time: "1 h ago" },
    kk: { title: "Кестедегі өзгеріс", text: "«Философия» сабағы 15:30-ға ауыстырылды", time: "1 сағ бұрын" },
  },
  n2: {
    ru: { title: "Новая информация в курсе", text: "В курсе «Алгоритмы» добавлены материалы", time: "3 ч назад" },
    en: { title: "New course information", text: "Materials were added to Algorithms", time: "3 h ago" },
    kk: { title: "Курста жаңа ақпарат", text: "«Алгоритмдер» курсына материалдар қосылды", time: "3 сағ бұрын" },
  },
  n3: {
    ru: { title: "Мероприятие завтра", text: "Научная конференция начнется в 10:00", time: "Вчера" },
    en: { title: "Event tomorrow", text: "Research conference starts at 10:00", time: "Yesterday" },
    kk: { title: "Ертең іс-шара", text: "Ғылыми конференция 10:00-да басталады", time: "Кеше" },
  },
  n4: {
    ru: { title: "Заявка одобрена", text: "Ваша заявка на участие в конференции одобрена", time: "2 дня назад" },
    en: { title: "Request approved", text: "Your conference participation request was approved", time: "2 days ago" },
    kk: { title: "Өтініш мақұлданды", text: "Конференцияға қатысу өтінішіңіз мақұлданды", time: "2 күн бұрын" },
  },
  n5: {
    ru: { title: "Напоминание", text: "Завтра последний день сдачи работы", time: "2 дня назад" },
    en: { title: "Reminder", text: "Tomorrow is the last day to submit your work", time: "2 days ago" },
    kk: { title: "Ескерту", text: "Ертең жұмысты тапсырудың соңғы күні", time: "2 күн бұрын" },
  },
};

export function displayNotification(n: NotificationItem, lang: Language) {
  const b = NOTIF_BODY[n.id]?.[lang];
  if (!b) return { title: n.title, text: n.text, time: n.time };
  return b;
}

const TL: Record<string, Record<Language, string>> = {
  tl_created: { ru: "Создана", en: "Created", kk: "Құрылды" },
  tl_accepted_dept: { ru: "Принята отделом", en: "Accepted by office", kk: "Бөлім қабылдады" },
  tl_dean_review: { ru: "На рассмотрении деканата", en: "Pending dean review", kk: "Деканат қарауында" },
  tl_reviewed: { ru: "Рассмотрена", en: "Reviewed", kk: "Қаралды" },
  tl_approved: { ru: "Одобрена", en: "Approved", kk: "Мақұлданды" },
  tl_data_check: { ru: "Проверка данных", en: "Data verification", kk: "Деректерді тексеру" },
  tl_rejected: { ru: "Отклонена", en: "Rejected", kk: "Қабылданбады" },
  tl_pending_review: { ru: "Ожидает рассмотрения", en: "Pending review", kk: "Қаралуда" },
};

const APP_COMMENTS: Record<string, Record<Language, string>> = {
  c_a1: {
    ru: "Ожидается решение комиссии.",
    en: "Awaiting committee decision.",
    kk: "Комиссия шешімін күтуде.",
  },
  c_a2: {
    ru: "Подтверждение отправлено на почту.",
    en: "Confirmation sent to your email.",
    kk: "Растау поштаға жіберілді.",
  },
  c_a3: {
    ru: "Требуется корректировка паспортных данных.",
    en: "Passport details need to be corrected.",
    kk: "Төлқұжат деректерін түзету керек.",
  },
  c_a4: {
    ru: "Дата пересдачи назначена на следующую неделю.",
    en: "Retake date is scheduled for next week.",
    kk: "Қайта тапсыру күні келесі аптаға белгіленді.",
  },
};

const APP_TITLES: Record<string, Record<Language, string>> = {
  a1: {
    ru: "Заявка на академический отпуск",
    en: "Academic leave request",
    kk: "Академиялық демалыс өтініші",
  },
  a2: {
    ru: "Заявка на участие в конференции",
    en: "Conference participation request",
    kk: "Конференцияға қатысу өтініші",
  },
  a3: {
    ru: "Заявка на получение справки",
    en: "Certificate request",
    kk: "Анықтама алу өтініші",
  },
  a4: {
    ru: "Заявка на пересдачу экзамена",
    en: "Exam retake request",
    kk: "Емтиханды қайта тапсыру өтініші",
  },
};

const FORM_TYPE_LABEL: Record<string, Record<Language, string>> = {
  academic_leave: APP_TITLES.a1,
  conference: APP_TITLES.a2,
  certificate: APP_TITLES.a3,
  retake: {
    ru: "Заявка на пересдачу экзамена",
    en: "Exam retake request",
    kk: "Емтиханды қайта тапсыру өтініші",
  },
  transfer_group: {
    ru: "Перевод в другую группу",
    en: "Group transfer request",
    kk: "Топқа ауыстыру өтініші",
  },
  dorm: {
    ru: "Заселение в общежитие",
    en: "Dormitory placement",
    kk: "Жатақханаға орналасу",
  },
  scholarship: {
    ru: "Стипендия / матпомощь",
    en: "Scholarship / financial aid",
    kk: "Стипендия / материалдық көмек",
  },
  teacher_leave: {
    ru: "Академический отпуск (преподаватель)",
    en: "Academic leave (faculty)",
    kk: "Академиялық демалыс (оқытушы)",
  },
  equipment: {
    ru: "Заявка на оборудование / аудиторию",
    en: "Equipment / room request",
    kk: "Жабдық / аудитория өтініші",
  },
  schedule_change: {
    ru: "Изменение расписания",
    en: "Schedule change request",
    kk: "Кестені өзгерту өтініші",
  },
  publication: {
    ru: "Публикация / методические материалы",
    en: "Publication / teaching materials",
    kk: "Жариялау / оқу-әдістемелік материал",
  },
};

export const applicationsUi: Record<
  Language,
  {
    pageTitle: string;
    tabMine: string;
    tabServices: string;
    filterAll: string;
    filterPending: string;
    filterApproved: string;
    filterRejected: string;
    servicesBlurb: string;
    newRequest: string;
    modalTitle: string;
    typeLabel: string;
    descLabel: string;
    attachLabel: string;
    cancel: string;
    submit: string;
    stages: string;
    dateLabel: string;
    commentLabel: string;
    toastSent: string;
    newTitlePrefix: string;
    noComment: string;
  }
> = {
  ru: {
    pageTitle: "Заявки",
    tabMine: "Мои заявки",
    tabServices: "Доступные сервисы",
    filterAll: "Все",
    filterPending: "На рассмотрении",
    filterApproved: "Одобрены",
    filterRejected: "Отклонены",
    servicesBlurb: "Доступные сервисы: академический отпуск, справки, пересдача, участие в конференциях.",
    newRequest: "Создать новую заявку",
    modalTitle: "Новая заявка",
    typeLabel: "Тип заявки",
    descLabel: "Описание",
    attachLabel: "Прикрепить файл",
    cancel: "Отмена",
    submit: "Отправить",
    stages: "Этапы",
    dateLabel: "Дата",
    commentLabel: "Комментарий",
    toastSent: "Заявка отправлена!",
    newTitlePrefix: "Заявка",
    noComment: "Комментарий не добавлен.",
  },
  en: {
    pageTitle: "Requests",
    tabMine: "My requests",
    tabServices: "Available services",
    filterAll: "All",
    filterPending: "Pending",
    filterApproved: "Approved",
    filterRejected: "Rejected",
    servicesBlurb: "Available services: academic leave, certificates, retakes, conferences.",
    newRequest: "Create new request",
    modalTitle: "New request",
    typeLabel: "Request type",
    descLabel: "Description",
    attachLabel: "Attach file",
    cancel: "Cancel",
    submit: "Submit",
    stages: "Stages",
    dateLabel: "Date",
    commentLabel: "Comment",
    toastSent: "Request submitted!",
    newTitlePrefix: "Request",
    noComment: "No comment provided.",
  },
  kk: {
    pageTitle: "Өтініштер",
    tabMine: "Менің өтініштерім",
    tabServices: "Қолжетімді қызметтер",
    filterAll: "Барлығы",
    filterPending: "Қаралуда",
    filterApproved: "Мақұлданған",
    filterRejected: "Қабылданбаған",
    servicesBlurb: "Қолжетімді: академиялық демалыс, анықтамалар, қайта тапсыру, конференциялар.",
    newRequest: "Жаңа өтініш",
    modalTitle: "Жаңа өтініш",
    typeLabel: "Өтініш түрі",
    descLabel: "Сипаттама",
    attachLabel: "Файл тіркеу",
    cancel: "Болдырмау",
    submit: "Жіберу",
    stages: "Кезеңдер",
    dateLabel: "Күні",
    commentLabel: "Пікір",
    toastSent: "Өтініш жіберілді!",
    newTitlePrefix: "Өтініш",
    noComment: "Пікір қосылмаған.",
  },
};

export const applicationStatusLabel: Record<Language, Record<AppItem["status"], string>> = {
  ru: { pending: "На рассмотрении", approved: "Одобрена", rejected: "Отклонена" },
  en: { pending: "Pending", approved: "Approved", rejected: "Rejected" },
  kk: { pending: "Қаралуда", approved: "Мақұлданды", rejected: "Қабылданбады" },
};

function sentPrefix(lang: Language) {
  if (lang === "en") return "Submitted";
  if (lang === "kk") return "Жіберілді";
  return "Отправлена";
}

export function formatAppDate(lang: Language, iso: string) {
  const loc = L[lang];
  try {
    const d = parseISO(iso);
    return `${sentPrefix(lang)} ${format(d, "dd.MM.yyyy", { locale: loc })}`;
  } catch {
    return iso;
  }
}

export function translateTimeline(keys: string[], lang: Language) {
  return keys.map((k) => TL[k]?.[lang] ?? k).join(lang === "en" ? " → " : " → ");
}

export function resolveAppComment(comments: string, lang: Language) {
  if (comments in APP_COMMENTS) return APP_COMMENTS[comments as keyof typeof APP_COMMENTS][lang];
  return comments;
}

export function appTitle(item: AppItem, lang: Language) {
  if (item.title) return item.title;
  if (item.titleKey && APP_TITLES[item.titleKey]) return APP_TITLES[item.titleKey][lang];
  return item.titleKey ?? "";
}

export function newApplicationTitle(lang: Language, formKey: string) {
  const ft = FORM_TYPE_LABEL[formKey]?.[lang];
  if (!ft) return formKey;
  const p = applicationsUi[lang].newTitlePrefix;
  return lang === "en" ? `${p}: ${ft}` : lang === "kk" ? `${p}: ${ft}` : `${p}: ${ft}`;
}

export function formTypeOptionLabel(lang: Language, key: string) {
  return FORM_TYPE_LABEL[key]?.[lang] ?? key;
}

export const scheduleUi: Record<
  Language,
  {
    pageTitle: string;
    week: string;
    month: string;
    today: string;
    lessonModal: string;
    subject: string;
    type: string;
    room: string;
    time: string;
    teacher: string;
    lessonsCount: (n: number) => string;
    lecture: string;
    practice: string;
  }
> = {
  ru: {
    pageTitle: "Расписание",
    week: "Неделя",
    month: "Месяц",
    today: "Сегодня",
    lessonModal: "Информация о паре",
    subject: "Предмет",
    type: "Тип",
    room: "Кабинет",
    time: "Время",
    teacher: "Преподаватель",
    lessonsCount: (n) => `${n} занятий`,
    lecture: "Лекция",
    practice: "Практика",
  },
  en: {
    pageTitle: "Schedule",
    week: "Week",
    month: "Month",
    today: "Today",
    lessonModal: "Class details",
    subject: "Course",
    type: "Type",
    room: "Room",
    time: "Time",
    teacher: "Instructor",
    lessonsCount: (n) => `${n} classes`,
    lecture: "Lecture",
    practice: "Practice",
  },
  kk: {
    pageTitle: "Сабақ кестесі",
    week: "Апта",
    month: "Ай",
    today: "Бүгін",
    lessonModal: "Сабақ туралы",
    subject: "Пән",
    type: "Түрі",
    room: "Аудитория",
    time: "Уақыт",
    teacher: "Оқытушы",
    lessonsCount: (n) => `${n} сабақ`,
    lecture: "Дәріс",
    practice: "Практика",
  },
};

export const SCHEDULE_LESSONS: Record<
  string,
  Record<Language, { title: string; room: string; teacher: string }>
> = {
  l1: {
    ru: { title: "Алгоритмы", room: "Ауд. 402", teacher: "Иван Петров" },
    en: { title: "Algorithms", room: "Aud. 402", teacher: "Ivan Petrov" },
    kk: { title: "Алгоритмдер", room: "402 ауд.", teacher: "Иван Петров" },
  },
  l2: {
    ru: { title: "Алгоритмы", room: "Ауд. 402", teacher: "Иван Петров" },
    en: { title: "Algorithms", room: "Aud. 402", teacher: "Ivan Petrov" },
    kk: { title: "Алгоритмдер", room: "402 ауд.", teacher: "Иван Петров" },
  },
  l3: {
    ru: { title: "Дискретная", room: "Ауд. 305", teacher: "Олег Смирнов" },
    en: { title: "Discrete math", room: "Aud. 305", teacher: "Oleg Smirnov" },
    kk: { title: "Дискретті математика", room: "305 ауд.", teacher: "Олег Смирнов" },
  },
  l4: {
    ru: { title: "Дискретная", room: "Ауд. 305", teacher: "Олег Смирнов" },
    en: { title: "Discrete math", room: "Aud. 305", teacher: "Oleg Smirnov" },
    kk: { title: "Дискретті математика", room: "305 ауд.", teacher: "Олег Смирнов" },
  },
  l5: {
    ru: { title: "Английский", room: "Ауд. 212", teacher: "Мария Иванова" },
    en: { title: "English", room: "Aud. 212", teacher: "Maria Ivanova" },
    kk: { title: "Ағылшын тілі", room: "212 ауд.", teacher: "Мария Иванова" },
  },
  l6: {
    ru: { title: "Философия", room: "Ауд. 101", teacher: "Алексей Нуртаев" },
    en: { title: "Philosophy", room: "Aud. 101", teacher: "Alexey Nurtaev" },
    kk: { title: "Философия", room: "101 ауд.", teacher: "Алексей Нуртаев" },
  },
  l7: {
    ru: { title: "Философия", room: "Ауд. 101", teacher: "Алексей Нуртаев" },
    en: { title: "Philosophy", room: "Aud. 101", teacher: "Alexey Nurtaev" },
    kk: { title: "Философия", room: "101 ауд.", teacher: "Алексей Нуртаев" },
  },
};

export const homeExtra: Record<
  Language,
  {
    searchToast: (q: string) => string;
    scheduleToday: string;
    allSchedule: string;
    now: string;
    activeApps: string;
    allApps: string;
    latestNotif: string;
    allNotif: string;
    classModalTitle: string;
    subject: string;
    type: string;
    room: string;
    time: string;
    teacher: string;
    noEvents: string;
    events: Record<string, string[]>;
  }
> = {
  ru: {
    searchToast: (q) => `Поиск: ${q}`,
    scheduleToday: "Расписание на сегодня",
    allSchedule: "Все расписание",
    now: "Сейчас",
    activeApps: "Активные заявки",
    allApps: "Все заявки",
    latestNotif: "Последние уведомления",
    allNotif: "Все уведомления",
    classModalTitle: "Детали занятия",
    subject: "Предмет",
    type: "Тип",
    room: "Кабинет",
    time: "Время",
    teacher: "Преподаватель",
    noEvents: "Событий нет",
    events: {
      "2024-05-21": ["Пара по алгоритмам", "Встреча с куратором"],
      "2024-05-24": ["Научная конференция"],
    },
  },
  en: {
    searchToast: (q) => `Search: ${q}`,
    scheduleToday: "Today's schedule",
    allSchedule: "Full schedule",
    now: "Now",
    activeApps: "Active requests",
    allApps: "All requests",
    latestNotif: "Latest notifications",
    allNotif: "All notifications",
    classModalTitle: "Class details",
    subject: "Course",
    type: "Type",
    room: "Room",
    time: "Time",
    teacher: "Instructor",
    noEvents: "No events",
    events: {
      "2024-05-21": ["Algorithms class", "Meeting with advisor"],
      "2024-05-24": ["Research conference"],
    },
  },
  kk: {
    searchToast: (q) => `Іздеу: ${q}`,
    scheduleToday: "Бүгінгі кесте",
    allSchedule: "Толық кесте",
    now: "Қазір",
    activeApps: "Белсенді өтініштер",
    allApps: "Барлық өтініштер",
    latestNotif: "Соңғы хабарландырулар",
    allNotif: "Барлық хабарландырулар",
    classModalTitle: "Сабақ мәліметтері",
    subject: "Пән",
    type: "Түрі",
    room: "Аудитория",
    time: "Уақыт",
    teacher: "Оқытушы",
    noEvents: "Оқиға жоқ",
    events: {
      "2024-05-21": ["Алгоритмдер сабағы", "Куратормен кездесу"],
      "2024-05-24": ["Ғылыми конференция"],
    },
  },
};

const CLASS_TITLE: Record<string, Record<Language, string>> = {
  cls_algo: {
    ru: "Алгоритмы и структуры данных",
    en: "Algorithms and data structures",
    kk: "Алгоритмдер және деректер құрылымдары",
  },
  cls_discrete: {
    ru: "Дискретная математика",
    en: "Discrete mathematics",
    kk: "Дискретті математика",
  },
  cls_english: {
    ru: "Английский язык",
    en: "English",
    kk: "Ағылшын тілі",
  },
  cls_philosophy: {
    ru: "Философия",
    en: "Philosophy",
    kk: "Философия",
  },
};

export function displayClassTitle(item: ScheduleItem, lang: Language) {
  const k = item.title as keyof typeof CLASS_TITLE | string;
  if (CLASS_TITLE[k]) return CLASS_TITLE[k][lang];
  return item.title;
}

export function displayClassType(item: ScheduleItem, lang: Language) {
  if (!item.type) return "";
  const m = scheduleUi[lang];
  return item.type === "lecture" ? m.lecture : m.practice;
}

export function displayNowBadge(badge: string | undefined, lang: Language) {
  if (badge === "now") return homeExtra[lang].now;
  return badge ?? "";
}

export const chatsUi: Record<
  Language,
  {
    pageTitle: string;
    searchPh: string;
    notFound: string;
    members: (n: number) => string;
    emptyChat: string;
    inputPh: string;
    attachAria: string;
    newChatTitle: string;
    chatNamePh: string;
    cancel: string;
    create: string;
    you: string;
    now: string;
    newChatCreated: string;
    newChatSubtitle: string;
    attachMany: (n: number) => string;
    attachOne: string;
  }
> = {
  ru: {
    pageTitle: "Чаты",
    searchPh: "Поиск чатов...",
    notFound: "Чаты не найдены",
    members: (n) => `${n} участников`,
    emptyChat: "В этом чате пока нет сообщений",
    inputPh: "Напишите сообщение...",
    attachAria: "Прикрепить файл",
    newChatTitle: "Создать новый чат",
    chatNamePh: "Название чата",
    cancel: "Отмена",
    create: "Создать",
    you: "Вы",
    now: "сейчас",
    newChatCreated: "Новый чат создан",
    newChatSubtitle: "Новый чат",
    attachMany: (n) => `Прикреплено файлов: ${n}`,
    attachOne: "Файл прикреплён к сообщению",
  },
  en: {
    pageTitle: "Chats",
    searchPh: "Search chats...",
    notFound: "No chats found",
    members: (n) => `${n} members`,
    emptyChat: "No messages yet",
    inputPh: "Write a message...",
    attachAria: "Attach file",
    newChatTitle: "Create new chat",
    chatNamePh: "Chat name",
    cancel: "Cancel",
    create: "Create",
    you: "You",
    now: "now",
    newChatCreated: "New chat created",
    newChatSubtitle: "New chat",
    attachMany: (n) => `${n} files attached`,
    attachOne: "File attached",
  },
  kk: {
    pageTitle: "Чаттар",
    searchPh: "Чаттарды іздеу...",
    notFound: "Чат табылмады",
    members: (n) => `${n} қатысушы`,
    emptyChat: "Әлі хабарламалар жоқ",
    inputPh: "Хабарлама жазыңыз...",
    attachAria: "Файл тіркеу",
    newChatTitle: "Жаңа чат",
    chatNamePh: "Чат атауы",
    cancel: "Болдырмау",
    create: "Жасау",
    you: "Сіз",
    now: "қазір",
    newChatCreated: "Жаңа чат құрылды",
    newChatSubtitle: "Жаңа чат",
    attachMany: (n) => `${n} файл тіркелді`,
    attachOne: "Файл тіркелді",
  },
};

const CHAT_PRESET: Record<
  string,
  Record<Language, { name: string; message: string; messages: { author: string; text: string; mine: boolean; time: string }[] }>
> = {
  c1: {
    ru: {
      name: "Группа: 2 курс ИТ",
      message: "26 участников",
      messages: [
        { author: "Иван Петров", text: "Ребята, не забудьте про домашнее задание", mine: false, time: "14:30" },
        { author: "Алек С", text: "Спасибо за напоминание!", mine: true, time: "14:21" },
        { author: "Алек С", text: "А во сколько сегодня пара по алгоритмам?", mine: false, time: "14:30" },
        { author: "Система", text: "В 9:00 в 402 аудитории", mine: true, time: "14:30" },
      ],
    },
    en: {
      name: "Group: Year 2 IT",
      message: "26 members",
      messages: [
        { author: "Ivan Petrov", text: "Don’t forget the homework", mine: false, time: "14:30" },
        { author: "Alex S", text: "Thanks for the reminder!", mine: true, time: "14:21" },
        { author: "Alex S", text: "What time is algorithms today?", mine: false, time: "14:30" },
        { author: "System", text: "9:00 in room 402", mine: true, time: "14:30" },
      ],
    },
    kk: {
      name: "Топ: 2 курс АТ",
      message: "26 қатысушы",
      messages: [
        { author: "Иван Петров", text: "Үй тапсырмасын ұмытпаңдар", mine: false, time: "14:30" },
        { author: "Алек С", text: "Ескерту үшін рахмет!", mine: true, time: "14:21" },
        { author: "Алек С", text: "Бүгін алгоритмдер сабағы неше уақытта?", mine: false, time: "14:30" },
        { author: "Жүйе", text: "9:00, 402 аудитория", mine: true, time: "14:30" },
      ],
    },
  },
  c2: {
    ru: {
      name: "Алгоритмы и структуры",
      message: "Иван Петров: Завтра лаба в 10:00",
      messages: [],
    },
    en: {
      name: "Algorithms",
      message: "Ivan Petrov: Lab tomorrow at 10:00",
      messages: [],
    },
    kk: {
      name: "Алгоритмдер",
      message: "Иван Петров: Ертең зертхана 10:00",
      messages: [],
    },
  },
  c3: {
    ru: { name: "Английский язык", message: "Мария Иванова: Спасибо!", messages: [] },
    en: { name: "English", message: "Maria Ivanova: Thanks!", messages: [] },
    kk: { name: "Ағылшын тілі", message: "Мария Иванова: Рахмет!", messages: [] },
  },
  c4: {
    ru: { name: "Научный кружок", message: "Санжар: Прикрепил файл", messages: [] },
    en: { name: "Science club", message: "Sanzhar: Attached a file", messages: [] },
    kk: { name: "Ғылыми үйірме", message: "Санжар: Файл тіркеді", messages: [] },
  },
  c5: {
    ru: { name: "Дискретная математика", message: "Олег Смирнов: Есть вопросы...", messages: [] },
    en: { name: "Discrete math", message: "Oleg Smirnov: Any questions...", messages: [] },
    kk: { name: "Дискретті математика", message: "Олег Смирнов: Сұрақтар бар...", messages: [] },
  },
};

export function chatPreset(chatId: string, lang: Language) {
  return CHAT_PRESET[chatId]?.[lang];
}

export function presetMessagesForChat(
  chatId: string,
  lang: Language,
): { id: string; chatId: string; text: string; mine: boolean; author: string; time: string }[] {
  const p = CHAT_PRESET[chatId]?.[lang];
  if (!p?.messages.length) return [];
  return p.messages.map((m, i) => ({
    id: `preset-${chatId}-${i}`,
    chatId,
    text: m.text,
    mine: m.mine,
    author: m.author,
    time: m.time,
  }));
}

export function buildAllPresetMessages(lang: Language) {
  return presetMessagesForChat("c1", lang);
}

export const knowledgeUi: Record<
  Language,
  {
    searchPh: string;
    popular: string;
    categories: string;
    none: string;
    tabAll: string;
    tags: Record<KnowledgeTagId, string>;
    articlesCount: (n: number) => string;
    views1k: string;
    viewsN: (n: string) => string;
  }
> = {
  ru: {
    searchPh: "Поиск по базе знаний...",
    popular: "Популярные статьи",
    categories: "Категории",
    none: "Ничего не найдено",
    tabAll: "Все категории",
    tags: {
      study: "Учёба",
      documents: "Документы",
      services: "Сервисы",
      instructions: "Инструкции",
      faq: "FAQ",
    },
    articlesCount: (n) => `${n} статей`,
    views1k: "1,3 тыс. просмотров",
    viewsN: (n) => `${n} просмотров`,
  },
  en: {
    searchPh: "Search knowledge base...",
    popular: "Popular articles",
    categories: "Categories",
    none: "Nothing found",
    tabAll: "All categories",
    tags: {
      study: "Studies",
      documents: "Documents",
      services: "Services",
      instructions: "Guides",
      faq: "FAQ",
    },
    articlesCount: (n) => `${n} articles`,
    views1k: "1.3k views",
    viewsN: (n) => `${n} views`,
  },
  kk: {
    searchPh: "Білім базасынан іздеу...",
    popular: "Танымал мақалалар",
    categories: "Санаттар",
    none: "Ештеңе табылмады",
    tabAll: "Барлық санаттар",
    tags: {
      study: "Оқу",
      documents: "Құжаттар",
      services: "Қызметтер",
      instructions: "Нұсқаулар",
      faq: "FAQ",
    },
    articlesCount: (n) => `${n} материал`,
    views1k: "1,3 мың қаралым",
    viewsN: (n) => `${n} қаралым`,
  },
};

const KA: Record<string, Record<Language, { title: string; body: string }>> = {
  ka1: {
    ru: {
      title: "Как оформить заявку на академический отпуск",
      body:
        "Откройте раздел «Заявки» и выберите шаблон «Академический отпуск». Заполните анкету: ФИО, группа, причина и период отпуска. Прикрепите скан справки с места работы или медицинский документ, если отпуск по состоянию здоровья. Отправьте заявку и дождитесь статуса в том же разделе. Обычно ответ приходит в течение 5–10 рабочих дней. При отклонении в комментарии указывается, какие документы нужно исправить.",
    },
    en: {
      title: "How to apply for academic leave",
      body:
        "Open Requests and pick the Academic leave template. Fill in full name, group, reason, and leave period. Attach a work certificate scan or a medical document for health-related leave. Submit and track status in the same section. A decision usually arrives within 5–10 business days. If rejected, the comment explains which documents to fix.",
    },
    kk: {
      title: "Академиялық демалыс өтінішін қалай рәсімдеу керек",
      body:
        "«Өтініштер» бөлімін ашып, «Академиялық демалыс» үлгісін таңдаңыз. ТАӘ, топ, себеп және мерзімді толтырыңыз. Жұмыс орны анықтамасының сканын немесе денсаулық бойынша демалыс үшін медициналық құжатты тіркеңіз. Өтінішті жіберіп, статусты сол бөлімнен бақылаңыз. Әдетте 5–10 жұмыс күнінде жауап келеді. Бас тартылса, түзету керек құжаттар комментарийде көрсетіледі.",
    },
  },
  ka2: {
    ru: {
      title: "Как зарегистрироваться на мероприятие",
      body:
        "На главной странице в блоке «События» выберите интересующее мероприятие и нажмите «Записаться». Если событие с ограниченным числом мест, подтверждение придёт в уведомлениях. Отменить запись можно до дедлайна в карточке мероприятия. Не забудьте отметить участие в день проведения — так куратор видит, что вы пришли.",
    },
    en: {
      title: "How to register for an event",
      body:
        "On the home page, open Events, pick an event, and tap Register. If capacity is limited, confirmation appears in notifications. You can cancel before the deadline on the event card. Mark attendance on the day so your advisor sees you came.",
    },
    kk: {
      title: "Іс-шараға қалай тіркелу керек",
      body:
        "Басты беттегі «Оқиғалар» бөлімінен іс-шараны таңдап, «Тіркелу» батырмасын басыңыз. Орын шектеулі болса, растау хабарландыруларға келеді. Мерзімге дейін іс-шара карточкасынан тіркелуді болдыруға болады. Өткізу күні қатысуды белгілеңіз — куратор сіздің келгеніңізді көреді.",
    },
  },
  ka3: {
    ru: {
      title: "Где найти расписание экзаменов",
      body:
        "Расписание сессии публикуется в разделе «Расписание»: переключите вид на «Экзамены» или откройте вкладку сессии внизу календаря. Там указаны дата, время, аудитория и преподаватель. Изменения подсвечиваются в уведомлениях. Если пара перенесена, в карточке появится новая дата и комментарий деканата.",
    },
    en: {
      title: "Where to find exam schedule",
      body:
        "Exam week is published under Schedule: switch to Exams or open the session tab below the calendar. You will see date, time, room, and instructor. Changes also appear in notifications. If a class moves, the card shows the new time and a dean office note.",
    },
    kk: {
      title: "Емтихан кестесін қайдан табуға болады",
      body:
        "Сессия кестесі «Кесте» бөлімінде жарияланады: «Емтихандар» режиміне ауырыңыз немесе күнтәрбенің астындағы сессия қойындысын ашыңыз. Күні, уақыты, аудитория мен оқытушы көрсетіледі. Өзгерістер хабарландыруларда да көрінеді. Сабақ ауыса, карточкада жаңа уақыт пен деканат түсініктемесі болады.",
    },
  },
  ka4: {
    ru: {
      title: "Как получить справку для визы",
      body:
        "Подайте заявку в «Заявки» → «Справка для визы». Укажите страну поездки и срок действия справки. Обычно документ готов через 3 рабочих дня; готовность придёт в уведомление. Забрать справку можно в студенческом офисе по паспорту или запросить электронную копию, если это предусмотрено вашим факультетом.",
    },
    en: {
      title: "How to get a visa certificate",
      body:
        "Submit a request under Requests → Visa certificate. Enter destination country and validity you need. The document is usually ready in 3 business days; you will get a notification. Pick it up at the student office with your ID or request an electronic copy if your faculty allows it.",
    },
    kk: {
      title: "Визаға анықтама қалай алуға болады",
      body:
        "«Өтініштер» → «Визаға анықтама» арқылы өтініш жіберіңіз. Саяхат елін және анықтама мерзімін көрсетіңіз. Әдетте 3 жұмыс күнінде дайын болады; дайындығы хабарландырумен келеді. Төлқұжатпен студенттік офистен алуға немесе факультет рұқсат етсе электронды көшірме сұрауға болады.",
    },
  },
  ka5: {
    ru: { title: "Правила академической мобильности", body: "Обмен и стажировки оформляются через деканат и международный отдел. Нужны: заявление, транскрипт, мотивационное письмо, согласие куратора. Срок подачи — за семестр до поездки." },
    en: { title: "Academic mobility rules", body: "Exchanges and internships are processed via the dean office and international office. Required: application, transcript, motivation letter, advisor approval." },
    kk: { title: "Академиялық мобильділік ережелері", body: "Алмасу мен тәжірибеден өту деканат және халықаралық бөлім арқылы рәсімделеді." },
  },
  ka6: {
    ru: { title: "Как получить справку об обучении", body: "В разделе «Заявки» выберите «Справка об обучении». Укажите язык (RU/KZ/EN) и цель (банк, работа, виза). Срок — 1–3 рабочих дня." },
    en: { title: "Enrollment certificate", body: "In Requests, choose Enrollment certificate. Specify language and purpose. Processing: 1–3 business days." },
    kk: { title: "Оқу туралы анықтама", body: "«Өтініштер» бөлімінде «Оқу туралы анықтама» таңдаңыз." },
  },
  ka7: {
    ru: { title: "Оплата обучения и рассрочка", body: "Оплату можно внести через Kaspi, банковский перевод или кассу университета. Рассрочка оформляется в бухгалтерии при наличии договора. Квитанции храните в личном кабинете." },
    en: { title: "Tuition payment", body: "Pay via Kaspi, bank transfer, or university cashier. Installments require a contract with accounting." },
    kk: { title: "Оқу ақысын төлеу", body: "Төлем Kaspi, банк немесе университет кассасы арқылы жүзеге асырылады." },
  },
  ka8: {
    ru: { title: "Доступ в Moodle и восстановление пароля", body: "Логин — корпоративная почта @student.edu.kz. Сброс пароля: «Забыли пароль» на странице входа или обращение в IT-поддержку с номером студенческого билета." },
    en: { title: "Moodle access", body: "Use your @student.edu.kz email. Reset password via Forgot password or contact IT support." },
    kk: { title: "Moodle кіру", body: "Логин — @student.edu.kz поштасы. Құпия сөзді қалпына келтіру Moodle бетінде." },
  },
  ka9: {
    ru: { title: "FAQ: что делать при болезни на сессии", body: "Предоставьте справку из поликлиники в деканат в течение 3 дней. На основании справки возможен перенос экзамена или допуск с оценкой «неявка» с последующей пересдачей." },
    en: { title: "FAQ: illness during exams", body: "Submit a medical note to the dean office within 3 days. You may reschedule exams or retake later." },
    kk: { title: "FAQ: сессия кезінде ауру", body: "Поликлиникадан анықтаманы 3 күн ішінде деканатқа тапсырыңыз." },
  },
  ka10: {
    ru: { title: "Библиотека: электронные ресурсы", body: "Через портал библиотеки доступны Springer, IEEE, eLIBRARY. Войдите с корпоративным аккаунтом. Для диплома оформляйте списк литературы по ГОСТ в кабинете 204." },
    en: { title: "Library e-resources", body: "Access Springer, IEEE, eLIBRARY via the library portal with your university account." },
    kk: { title: "Кітапхана ресурстары", body: "Кітапхана порталы арқылы Springer, IEEE, eLIBRARY қолжетімді." },
  },
  ka11: {
    ru: { title: "Пересдача и апелляция по оценкам", body: "Пересдача — через заявку в SmartCampus. Апелляция — письменное обращение в течение 5 дней после выставления оценки с обоснованием." },
    en: { title: "Retake and grade appeal", body: "Retake via SmartCampus request. Appeal within 5 days in writing with justification." },
    kk: { title: "Қайта тапсыру және шағым", body: "Қайта тапсыру — SmartCampus арқылы. Шағым — 5 күн ішінде." },
  },
  ka12: {
    ru: { title: "Спорт и студенческие клубы", body: "Запись в секции через куратора или спорткомплекс. Клубы IT, дебаты, волонтёры — анкеты на сайте студсовета." },
    en: { title: "Sports and clubs", body: "Join sports via advisor or sports center. Club applications on student council site." },
    kk: { title: "Спорт және клубтар", body: "Спорт секцияларына куратор арқылы жазылыңыз." },
  },
  ka13: {
    ru: { title: "Практика и дипломное проектирование", body: "Распределение по местам практики в мае. Договор с организацией, дневник практики, отчёт. Для диплома — утверждение темы на кафедре до 1 марта." },
    en: { title: "Internship and thesis", body: "Internship assignments in May. Contract, diary, report required. Thesis topic approval before March 1." },
    kk: { title: "Тәжірибе және диплом", body: "Тәжірибе орындары мамырда бөлінеді. Диплом тақырыбы наурызға дейін бекітіледі." },
  },
  ka14: {
    ru: { title: "Стипендии: критерии и документы", body: "Академическая стипендия — средний балл от 3.5 без троек. Социальная — по справкам из соцзащиты. Подача заявок в июне и декабре." },
    en: { title: "Scholarships", body: "Academic scholarship: GPA from 3.5. Social scholarship requires social service documents. Apply in June and December." },
    kk: { title: "Стипендиялар", body: "Академиялық стипендия — орташа балл 3.5-тен. Өтініштер маусым және желтоқсанда." },
  },
  ka15: {
    ru: { title: "Техподдержка SmartCampus", body: "Ошибки входа: очистите кэш браузера, проверьте backend (npm run server). Вопросы по заявкам — в чат группы или email support@smartcampus.app." },
    en: { title: "SmartCampus support", body: "Login issues: clear cache, ensure backend is running. For requests, use group chat or support@smartcampus.app." },
    kk: { title: "SmartCampus қолдауы", body: "Кіру қателері: кэшті тазалаңыз, backend іске қосылғанын тексеріңіз." },
  },
  ka16: {
    ru: { title: "Воинский учёт студентов", body: "Студенты призывного возраста обязаны встать на учёт в деканате в течение 2 недель после зачисления. Нужны: паспорт, приписное свидетельство, фото 3×4. При изменении адреса — уведомить военкомат через деканат в течение 5 дней." },
    en: { title: "Military registration", body: "Conscription-age students must register at the dean office within 2 weeks of enrollment." },
    kk: { title: "Әскери есеп", body: "Шақырылушылар 2 апта ішінде деканатта тіркелуі керек." },
  },
  ka17: {
    ru: { title: "Научная библиотека: режим работы", body: "Пн–Пт 9:00–20:00, Сб 10:00–17:00. Электронный читальный зал — круглосуточно по студенческому билету. Заказ книг через каталог на сайте библиотеки, выдача — через 1 рабочий день." },
    en: { title: "Library hours", body: "Mon–Fri 9:00–20:00, Sat 10:00–17:00. E-reading room 24/7 with student ID." },
    kk: { title: "Кітапхана режимі", body: "Дс–Жм 9:00–20:00, Сб 10:00–17:00." },
  },
  ka18: {
    ru: { title: "Общежитие: заселение и правила", body: "Заявление в студенческий офис, очередь по баллам и социальному статусу. В комнате 2–3 человека. Тишина с 23:00 до 7:00. Гости — до 22:00 с регистрацией у коменданта." },
    en: { title: "Dormitory rules", body: "Apply at student office. Quiet hours 23:00–7:00. Guests until 22:00 with registration." },
    kk: { title: "Жатақхана ережелері", body: "Студенттік офисте өтініш. Тыныштық 23:00–7:00." },
  },
  ka19: {
    ru: { title: "Как пользоваться SmartCampus", body: "Вход: корпоративная почта или демо-аккаунт. Модули: расписание, чаты, заявки, база знаний, уведомления. Преподаватели выставляют оценки в отдельном разделе. При сбоях — перезапустите npm run server." },
    en: { title: "Using SmartCampus", body: "Login with university email or demo account. Modules: schedule, chats, requests, knowledge base, notifications." },
    kk: { title: "SmartCampus пайдалану", body: "Корпоративтік пошта немесе демо-аккаунтпен кіріңіз." },
  },
  ka20: {
    ru: { title: "FAQ: потеря студенческого билета", body: "Обратитесь в студенческий офис с паспортом и фото. Временная справка выдаётся в день обращения. Постоянный билет — 5–7 рабочих дней, госпошлина по тарифу." },
    en: { title: "FAQ: lost student ID", body: "Visit student office with passport and photo. Temporary certificate same day. Permanent ID in 5–7 days." },
    kk: { title: "FAQ: студенттік билет жоғалды", body: "Студенттік офиске паспортпен хабарласыңыз." },
  },
  ka21: {
    ru: { title: "Кредитная система (ECTS)", body: "Один семестр — 30 ECTS. Для перевода на следующий курс нужно набрать не менее 24 ECTS без академических задолженностей. Пересдача — до 2 раз по решению кафедры." },
    en: { title: "ECTS credit system", body: "30 ECTS per semester. Minimum 24 ECTS to advance. Up to 2 retakes per course." },
    kk: { title: "ECTS кредиттері", body: "Бір семестр — 30 ECTS. Келесі курсқа 24 ECTS қажет." },
  },
  ka22: {
    ru: { title: "Справка о доходах для стипендии", body: "Для социальной стипендии нужны справки о доходах всех членов семьи за 6 месяцев. Подача в деканат до 15 числа месяца. Список документов — на сайте университета в разделе «Стипендии»." },
    en: { title: "Income certificate for scholarship", body: "Social scholarship requires family income statements for 6 months. Submit by the 15th." },
    kk: { title: "Табыс туралы анықтама", body: "Әлеуметтік стипендияға отбасы табысы туралы 6 айлық анықтама керек." },
  },
  ka23: {
    ru: { title: "Медицинский осмотр", body: "Первокурсники проходят медосмотр в сентябре по спискам групп. Принести полис ОСМС и паспорт. Результаты — в поликлинике при университете или по месту жительства с последующей сдачей справки 086-у." },
    en: { title: "Medical check-up", body: "First-year students undergo medical exam in September. Bring health insurance and passport." },
    kk: { title: "Медициналық тексеру", body: "Бірінші курс студенттері қыркүйекте медосмотрдан өтеді." },
  },
  ka24: {
    ru: { title: "Академический отпуск: пошагово", body: "1) Заявление в SmartCampus. 2) Справка-основание (медицинская, семейная). 3) Решение деканата. 4) Приказ ректора. Срок — до 2 лет суммарно. Возврат — заявление за месяц до начала семестра." },
    en: { title: "Academic leave steps", body: "1) Request in SmartCampus. 2) Supporting document. 3) Dean decision. 4) Rector order. Up to 2 years total." },
    kk: { title: "Академиялық демалыс", body: "SmartCampus арқылы өтініш, содан кейін деканат шешімі." },
  },
  ka25: {
    ru: { title: "Карьерный центр", body: "Помощь с резюме, mock-собеседования, ярмарки вакансий 2 раза в год. Запись через портал карьеры или email career@university.edu.kz. Стажировки партнёров — IT, банки, госсектор." },
    en: { title: "Career center", body: "Resume help, mock interviews, job fairs twice a year. Book via career portal." },
    kk: { title: "Мансап орталығы", body: "Түйіндеме, mock-сұхбат, жұмыс орындары жәрмеңкелері." },
  },
};

export function knowledgeArticleDisplay(id: string, lang: Language) {
  const x = KA[id]?.[lang];
  if (!x) return { title: "", body: "" };
  return x;
}

export const profileUi: Record<
  Language,
  {
    photoLater: string;
    changePhoto: string;
    edit: string;
    cancel: string;
    save: string;
    info: string;
    toastSaved: string;
    fields: Record<"faculty" | "group" | "birth" | "language" | "notifications", string>;
    demo: {
      name: string;
      subtitle: string;
      email: string;
      phone: string;
      faculty: string;
      group: string;
      birth: string;
      language: string;
      notifications: string;
    };
    teacherDemo?: {
      name: string;
      subtitle: string;
      email: string;
      phone: string;
      faculty: string;
      group: string;
      birth: string;
      language: string;
      notifications: string;
    };
  }
> = {
  ru: {
    photoLater: "Загрузка фото в разработке",
    changePhoto: "Изменить фото",
    edit: "Редактировать профиль",
    cancel: "Отмена",
    save: "Сохранить",
    info: "Информация",
    toastSaved: "Профиль обновлён ✓",
    fields: {
      faculty: "Факультет",
      group: "Группа",
      birth: "Дата рождения",
      language: "Язык интерфейса",
      notifications: "Уведомления",
    },
    demo: {
      name: "Отарбай Санжар",
      subtitle: "4 курс, Разработка ПО",
      email: "sanzhar.otarbay@student.edu.kz",
      phone: "+7 777 123 45 67",
      faculty: "Разработка программного обеспечения",
      group: "КВТп-22-9",
      birth: "15.03.2004",
      language: "Русский",
      notifications: "Email и push-уведомления",
    },
    teacherDemo: {
      name: "Иван Петров",
      subtitle: "Старший преподаватель, каф. ИТ",
      email: "teacher@smartcampus.app",
      phone: "+7 777 200 11 22",
      faculty: "Факультет информационных технологий",
      group: "Кафедра «Разработка ПО»",
      birth: "12.08.1985",
      language: "Русский",
      notifications: "Email и push-уведомления",
    },
  },
  en: {
    photoLater: "Photo upload coming soon",
    changePhoto: "Change photo",
    edit: "Edit profile",
    cancel: "Cancel",
    save: "Save",
    info: "Information",
    toastSaved: "Profile updated ✓",
    fields: {
      faculty: "Faculty",
      group: "Group",
      birth: "Date of birth",
      language: "Interface language",
      notifications: "Notifications",
    },
    demo: {
      name: "Sanzhar Otarbay",
      subtitle: "Year 4, Software Engineering",
      email: "sanzhar.otarbay@student.edu.kz",
      phone: "+7 777 123 45 67",
      faculty: "Software engineering",
      group: "SE-22-9",
      birth: "15.03.2004",
      language: "English",
      notifications: "Email and push notifications",
    },
  },
  kk: {
    photoLater: "Фото жүктеу жақында",
    changePhoto: "Фото өзгерту",
    edit: "Профильді өңдеу",
    cancel: "Болдырмау",
    save: "Сақтау",
    info: "Ақпарат",
    toastSaved: "Профиль жаңартылды ✓",
    fields: {
      faculty: "Факультет",
      group: "Топ",
      birth: "Туған күн",
      language: "Интерфейс тілі",
      notifications: "Хабарландырулар",
    },
    demo: {
      name: "Отарбай Санжар",
      subtitle: "4 курс, Бағдарламалық жасақтама",
      email: "sanzhar.otarbay@student.edu.kz",
      phone: "+7 777 123 45 67",
      faculty: "Бағдарламалық жасақтама",
      group: "КВТп-22-9",
      birth: "15.03.2004",
      language: "Қазақша",
      notifications: "Email және push-хабарландырулар",
    },
  },
};

export const settingsToasts: Record<
  Language,
  { cal: string; teams: string; bot: string; updates: string; passOk: string; passWrong: string; passMismatch: string; passShort: string }
> = {
  ru: {
    cal: "Google Calendar подключен",
    teams: "Teams подключен",
    bot: "Бот активирован",
    updates: "Проверка обновлений завершена",
    passOk: "Пароль изменён",
    passWrong: "Неверный текущий пароль",
    passMismatch: "Новый пароль и подтверждение не совпадают",
    passShort: "Пароль не короче 4 символов",
  },
  en: {
    cal: "Google Calendar connected",
    teams: "Teams connected",
    bot: "Bot activated",
    updates: "Update check finished",
    passOk: "Password changed",
    passWrong: "Current password is incorrect",
    passMismatch: "New password and confirmation do not match",
    passShort: "Password must be at least 4 characters",
  },
  kk: {
    cal: "Google Calendar қосылды",
    teams: "Teams қосылды",
    bot: "Бот белсендірілді",
    updates: "Жаңартулар тексерілді",
    passOk: "Құпия сөз өзгертілді",
    passWrong: "Ағымдағы құпия сөз қате",
    passMismatch: "Жаңа құпия сөз сәйкес келмейді",
    passShort: "Құпия сөз кемінде 4 таңба",
  },
};

export const settingsIntegrationLabels: Record<Language, { googleCalendar: string; teams: string; telegram: string }> = {
  ru: {
    googleCalendar: "Google Calendar",
    teams: "Microsoft Teams",
    telegram: "Telegram-бот уведомлений",
  },
  en: {
    googleCalendar: "Google Calendar",
    teams: "Microsoft Teams",
    telegram: "Telegram notification bot",
  },
  kk: {
    googleCalendar: "Google Calendar",
    teams: "Microsoft Teams",
    telegram: "Telegram хабарландыру боты",
  },
};
