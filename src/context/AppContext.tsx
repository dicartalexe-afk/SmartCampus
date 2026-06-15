import { createContext, useContext } from "react";
import type { Language, PageId, SessionUser, ThemeMode, UserRole } from "../types";

type AppContextValue = {
  activePage: PageId;
  setActivePage: (page: PageId) => void;
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  resolvedTheme: "light" | "dark";
  language: Language;
  setLanguage: (language: Language) => void;
  unreadNotifications: number;
  role: UserRole;
  sessionUser: SessionUser | null;
  setSessionUser: (user: SessionUser | null) => void;
};

export const AppContext = createContext<AppContextValue | null>(null);

export function useAppContext() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useAppContext must be used within AppContext provider");
  }
  return context;
}
