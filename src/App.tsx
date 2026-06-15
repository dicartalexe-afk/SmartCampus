import { useEffect, useMemo, useRef, useState } from "react";
import { signInWithPopup, signInWithRedirect } from "firebase/auth";
import { Sidebar } from "./components/Sidebar";
import { AuthPage } from "./pages/AuthPage";
import { ApplicationsPage } from "./pages/ApplicationsPage";
import { ChatsPage } from "./pages/ChatsPage";
import { HomePage } from "./pages/HomePage";
import { KnowledgePage } from "./pages/KnowledgePage";
import { NotificationsPage } from "./pages/NotificationsPage";
import { ProfilePage } from "./pages/ProfilePage";
import { SchedulePage } from "./pages/SchedulePage";
import { SettingsPage } from "./pages/SettingsPage";
import { TeacherDashboardPage } from "./pages/TeacherDashboardPage";
import { AdminDashboardPage } from "./pages/AdminDashboardPage";
import { GradesPage } from "./pages/GradesPage";
import type { AppItem, InterfaceDensity, Language, NotificationItem, PageId, SessionUser, ThemeMode, TimeZoneOption, ToastMessage, ToastType, UserRole } from "./types";
import { apps as initialApps, notifications as initialNotifications } from "./data/mockData";
import { AppContext } from "./context/AppContext";
import { ToastContainer } from "./components/ToastContainer";
import { createId } from "./lib/id";
import { isWebView } from "./lib/webview";
import { appAuthMessages } from "./i18n/catalog";
import { api, ApiError } from "./lib/api";

const safeStorage = {
  getItem: (k: string) => {
    try {
      return window.localStorage?.getItem(k) ?? null;
    } catch {
      return null;
    }
  },
  setItem: (k: string, v: string) => {
    try {
      window.localStorage?.setItem(k, v);
    } catch {}
  },
  removeItem: (k: string) => {
    try {
      window.localStorage?.removeItem(k);
    } catch {}
  }
};

const THEME_STORAGE_KEY = "smartcampus_theme";
const DENSITY_STORAGE_KEY = "smartcampus_density";
const TIMEZONE_STORAGE_KEY = "smartcampus_timezone";
const LANGUAGE_STORAGE_KEY = "smartcampus_language";
const AUTH_USER_STORAGE_KEY = "smartcampus_user";
const AUTH_SESSION_STORAGE_KEY = "smartcampus_session_user";
const LOCAL_ACCOUNTS_STORAGE_KEY = "smartcampus_local_accounts";
const DEMO_ACCOUNTS = [
  { name: "Отарбай Санжар", email: "demo@smartcampus.app", password: "123456" },
  { name: "Айгуль Нурланова", email: "student2@smartcampus.app", password: "123456" },
  { name: "Иван Петров", email: "teacher@smartcampus.app", password: "123456" },
  { name: "Мария Иванова", email: "teacher2@smartcampus.app", password: "123456" },
  { name: "Администратор", email: "admin@smartcampus.app", password: "123456" },
];

function getStoredTheme(): ThemeMode {
  const saved = safeStorage.getItem(THEME_STORAGE_KEY);
  if (saved === "light" || saved === "dark" || saved === "system") {
    return saved;
  }
  return "system";
}

function getStoredDensity(): InterfaceDensity {
  const saved = safeStorage.getItem(DENSITY_STORAGE_KEY);
  if (saved === "compact" || saved === "standard" || saved === "comfortable") {
    return saved;
  }
  return "standard";
}

function getStoredLanguage(): Language {
  const saved = safeStorage.getItem(LANGUAGE_STORAGE_KEY);
  if (saved === "ru" || saved === "en" || saved === "kk") {
    return saved;
  }
  return "ru";
}

function getStoredTimezone(): TimeZoneOption {
  const saved = safeStorage.getItem(TIMEZONE_STORAGE_KEY);
  if (saved === "(GMT+5) Астана" || saved === "(GMT+6) Алматы" || saved === "(GMT+3) Москва" || saved === "(GMT+0) Лондон") {
    return saved;
  }
  return "(GMT+6) Алматы";
}

type LocalAccount = { name: string; email: string; password: string };

function getStoredAccounts(): LocalAccount[] {
  const raw = safeStorage.getItem(LOCAL_ACCOUNTS_STORAGE_KEY);
  let stored: LocalAccount[] = [];
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as LocalAccount[];
      if (Array.isArray(parsed)) stored = parsed;
    } catch {
      stored = [];
    }
  }
  const byEmail = new Map<string, LocalAccount>();
  for (const acc of stored) byEmail.set(acc.email.toLowerCase(), acc);
  // Демо-аккаунты всегда берут пароль из кода, а не из устаревшего localStorage.
  for (const demo of DEMO_ACCOUNTS) byEmail.set(demo.email.toLowerCase(), demo);
  return [...byEmail.values()];
}

function App() {
  const [activePage, setActivePage] = useState<PageId>("home");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [visible, setVisible] = useState(true);
  const [theme, setTheme] = useState<ThemeMode>(getStoredTheme);
  const [resolvedTheme, setResolvedTheme] = useState<"light" | "dark">("light");
  const [language, setLanguage] = useState<Language>(getStoredLanguage);
  const [timezone, setTimezone] = useState<TimeZoneOption>(getStoredTimezone);
  const [density, setDensity] = useState<InterfaceDensity>(getStoredDensity);
  const [notifications, setNotifications] = useState<NotificationItem[]>(initialNotifications);
  const [applications, setApplications] = useState<AppItem[]>(initialApps);
  const [chatUnreadCount, setChatUnreadCount] = useState(0);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [sessionUser, setSessionUser] = useState<SessionUser | null>(() => {
    const raw = safeStorage.getItem(AUTH_SESSION_STORAGE_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as SessionUser;
    } catch {
      return null;
    }
  });
  const userName = sessionUser?.name ?? "";
  const role: UserRole = sessionUser?.role ?? "student";
  const [accounts, setAccounts] = useState<LocalAccount[]>(getStoredAccounts);
  const knownNotifIds = useRef<Set<string>>(new Set());
  const authReady = true;

  const showToast = (text: string, type: ToastType = "info", title?: string) => {
    const id = createId();
    setToasts((prev) => [...prev, { id, text, type, title }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 5000);
  };

  useEffect(() => {
    if (!sessionUser?.id) return;
    api
      .getApplications(sessionUser.id, role)
      .then((rows) => setApplications(rows))
      .catch(() => setApplications(initialApps));
  }, [sessionUser?.id, role]);

  useEffect(() => {
    if (!sessionUser?.id) return;
    knownNotifIds.current = new Set();
    const poll = () => {
      api
        .getNotifications(sessionUser.id)
        .then((rows) => {
          for (const n of rows) {
            if (!knownNotifIds.current.has(n.id) && knownNotifIds.current.size > 0 && !n.read) {
              showToast(n.text || "", "info", n.title || "Уведомление");
            }
          }
          rows.forEach((n) => knownNotifIds.current.add(n.id));
          setNotifications(rows);
        })
        .catch(() => undefined);
      api
        .getChats(sessionUser.id)
        .then((rows) => setChatUnreadCount(rows.reduce((acc, chat) => acc + chat.unread, 0)))
        .catch(() => setChatUnreadCount(0));
    };
    poll();
    const timer = setInterval(poll, 12000);
    return () => clearInterval(timer);
  }, [sessionUser?.id]);

  const unreadNotifications = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    setVisible(false);
    const timer = setTimeout(() => setVisible(true), 80);
    return () => clearTimeout(timer);
  }, [activePage]);

  useEffect(() => {
    const query = window.matchMedia("(prefers-color-scheme: dark)");
    const updateTheme = () => {
      const nextTheme = theme === "system" ? (query.matches ? "dark" : "light") : theme;
      setResolvedTheme(nextTheme);
      document.documentElement.classList.toggle("dark", nextTheme === "dark");
    };
    updateTheme();
    const listener = () => updateTheme();
    query.addEventListener("change", listener);
    return () => {
      query.removeEventListener("change", listener);
    };
  }, [theme]);

  useEffect(() => {
    safeStorage.setItem(LANGUAGE_STORAGE_KEY, language);
    document.documentElement.lang = language === "kk" ? "kk" : language === "en" ? "en" : "ru";
  }, [language]);

  useEffect(() => {
    safeStorage.setItem(THEME_STORAGE_KEY, theme);
  }, [theme]);

  useEffect(() => {
    safeStorage.setItem(DENSITY_STORAGE_KEY, density);
    document.documentElement.dataset.density = density;
  }, [density]);

  useEffect(() => {
    safeStorage.setItem(TIMEZONE_STORAGE_KEY, timezone);
  }, [timezone]);

  useEffect(() => {
    if (userName) safeStorage.setItem(AUTH_USER_STORAGE_KEY, userName);
    else safeStorage.removeItem(AUTH_USER_STORAGE_KEY);
  }, [userName]);

  useEffect(() => {
    if (sessionUser) safeStorage.setItem(AUTH_SESSION_STORAGE_KEY, JSON.stringify(sessionUser));
    else safeStorage.removeItem(AUTH_SESSION_STORAGE_KEY);
  }, [sessionUser]);

  useEffect(() => {
    safeStorage.setItem(LOCAL_ACCOUNTS_STORAGE_KEY, JSON.stringify(accounts));
  }, [accounts]);

  const currentPage = useMemo(() => {
    const pages = {
      home: (
        <HomePage
          notifications={notifications}
          applications={applications}
          chatUnreadCount={chatUnreadCount}
          setNotifications={setNotifications}
          onNavigate={setActivePage}
          language={language}
          showToast={showToast}
          userName={userName}
          onLogout={() => {
            setSessionUser(null);
            setActivePage("home");
          }}
        />
      ),
      schedule: <SchedulePage showToast={showToast} />,
      chats: <ChatsPage key={`${language}-${sessionUser?.id}`} showToast={showToast} />,
      notifications: (
        <NotificationsPage
          notifications={notifications}
          setNotifications={setNotifications}
          showToast={showToast}
        />
      ),
      applications: (
        <ApplicationsPage
          applications={applications}
          setApplications={setApplications}
          showToast={showToast}
        />
      ),
      knowledge: <KnowledgePage />,
      profile: <ProfilePage showToast={showToast} />,
      settings: (
        <SettingsPage
          theme={theme}
          setTheme={setTheme}
          resolvedTheme={resolvedTheme}
          language={language}
          setLanguage={setLanguage}
          timezone={timezone}
          setTimezone={setTimezone}
          density={density}
          setDensity={setDensity}
          showToast={showToast}
          sessionUser={sessionUser}
          accountPassword={accounts.find((a) => a.email.toLowerCase() === sessionUser?.email.toLowerCase())?.password}
          onPasswordChanged={(email, newPassword) => {
            setAccounts((prev) => {
              const next = prev.map((a) => (a.email.toLowerCase() === email.toLowerCase() ? { ...a, password: newPassword } : a));
              try {
                window.localStorage.setItem(LOCAL_ACCOUNTS_STORAGE_KEY, JSON.stringify(next));
              } catch {
                /* ignore */
              }
              return next;
            });
          }}
        />
      ),
      teacher: (
        <TeacherDashboardPage
          sessionUser={sessionUser}
          applications={applications}
          notifications={notifications}
          setNotifications={setNotifications}
          chatUnreadCount={chatUnreadCount}
          language={language}
          onNavigate={setActivePage}
          onLogout={() => {
            setSessionUser(null);
            setActivePage("home");
          }}
          showToast={showToast}
        />
      ),
      admin: (
        <AdminDashboardPage
          sessionUser={sessionUser}
          notifications={notifications}
          setNotifications={setNotifications}
          language={language}
          onNavigate={setActivePage}
          onLogout={() => {
            setSessionUser(null);
            setActivePage("home");
          }}
          showToast={showToast}
          onAccountsPasswordSync={(email: string, newPass: string) => {
            setAccounts((prev) => {
              const next = prev.map((a) => (a.email.toLowerCase() === email.toLowerCase() ? { ...a, password: newPass } : a));
              try {
                window.localStorage.setItem(LOCAL_ACCOUNTS_STORAGE_KEY, JSON.stringify(next));
              } catch {
                /* ignore */
              }
              return next;
            });
          }}
        />
      ),
      grades: <GradesPage showToast={showToast} />,
    };
    return pages[activePage];
  }, [activePage, applications, chatUnreadCount, density, language, notifications, resolvedTheme, sessionUser, theme, timezone, userName]);

  return (
    !authReady ? (
      <div
        className={`flex min-h-screen items-center justify-center ${resolvedTheme === "dark" ? "bg-auth-gradient-dark" : "bg-auth-gradient"}`}
      >
        <p className="text-sm text-[#64748B]">SmartCampus…</p>
      </div>
    ) : !sessionUser ? (
      <AuthPage
        language={language}
        onEmailLogin={async (email, password) => {
          const account = accounts.find((item) => item.email.toLowerCase() === email.toLowerCase() && item.password === password);
          if (!account) {
            return { ok: false, message: appAuthMessages[language].wrongCredentials };
          }
          try {
            const { user } = await api.login({ email, name: account.name, password });
            if (user.banned) {
              return { ok: false, message: "Аккаунт заблокирован администратором" };
            }
            setSessionUser(user);
            setActivePage(user.role === "student" ? "home" : user.role === "teacher" ? "teacher" : "admin");
            showToast(appAuthMessages[language].welcome(user.name), "success");
            return { ok: true };
          } catch (e) {
            if (e instanceof ApiError && e.status === 403) {
              const body = e.body as { message?: string };
              return { ok: false, message: body?.message ?? "Аккаунт заблокирован администратором" };
            }
            if (e instanceof ApiError && e.status === 401) {
              return { ok: false, message: appAuthMessages[language].wrongCredentials };
            }
            return {
              ok: false,
              message: "Сервер недоступен. Запустите backend: npm run server",
            };
          }
        }}
        onRegister={async (name, email, password) => {
          const exists = accounts.some((item) => item.email.toLowerCase() === email.toLowerCase());
          if (exists) {
            return { ok: false, message: appAuthMessages[language].emailExists };
          }
          const next = { name, email, password };
          setAccounts((prev) => [...prev, next]);
          try {
            const { user } = await api.login({ email, name, role: "student", password });
            setSessionUser(user);
            setActivePage("home");
            showToast(appAuthMessages[language].accountCreated(name), "success");
            return { ok: true };
          } catch {
            return { ok: false, message: appAuthMessages[language].wrongCredentials };
          }
        }}
        resolvedTheme={resolvedTheme}
        setTheme={setTheme}
        googleLoginUsesRedirect={isWebView()}
        onGoogleLogin={async () => {
          try {
            const { auth, googleProvider } = await import("./lib/firebase");
            if (isWebView()) {
              await signInWithRedirect(auth, googleProvider);
              return;
            }
            const result = await signInWithPopup(auth, googleProvider);
            const email = result.user.email;
            if (!email) {
              showToast(appAuthMessages[language].googleFail, "error");
              return;
            }
            const name = result.user.displayName || email;
            const { user } = await api.login({ email, name, role: "student" });
            setSessionUser(user);
            setActivePage(user.role === "student" ? "home" : user.role === "teacher" ? "teacher" : "admin");
            showToast(appAuthMessages[language].welcome(name), "success");
          } catch {
            showToast(appAuthMessages[language].googleFail, "error");
          }
        }}
      />
    ) : (
    <AppContext.Provider value={{ activePage, setActivePage, theme, setTheme, resolvedTheme, language, setLanguage, unreadNotifications, role, sessionUser, setSessionUser }}>
      <div className={`min-h-screen bg-[#F8FAFC] text-[#1E293B] density-${density} ${resolvedTheme === "dark" ? "theme-dark" : ""}`}>
        <Sidebar
          activePage={activePage}
          setActivePage={setActivePage}
          isOpen={sidebarOpen}
          toggleOpen={() => setSidebarOpen((prev) => !prev)}
          role={role}
        />
        <main className="min-h-screen p-2 transition-all duration-300 sm:ml-[260px] sm:p-5 md:p-6 lg:p-7">
          <div className={`w-full transition-opacity duration-300 ${visible ? "opacity-100" : "opacity-0"}`}>{currentPage}</div>
        </main>
        <ToastContainer toasts={toasts} />
      </div>
    </AppContext.Provider>
    )
  );
}

export default App;
