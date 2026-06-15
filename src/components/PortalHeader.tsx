import { Bell, ChevronDown, Search, UserCircle } from "lucide-react";
import { useState } from "react";
import type { Dispatch, SetStateAction } from "react";
import type { Language, NotificationItem, PageId } from "../types";
import { homeGreeting, homeUi } from "../i18n/home";
import { displayNotification } from "../i18n/catalog";
import { api } from "../lib/api";
import { format } from "date-fns";
import { enUS, kk as kkLocale, ru } from "date-fns/locale";

type Props = {
  userName: string;
  language: Language;
  subtitle?: string;
  notifications: NotificationItem[];
  setNotifications: Dispatch<SetStateAction<NotificationItem[]>>;
  onNavigate: (page: PageId) => void;
  showToast: (text: string, type?: "success" | "error" | "info", title?: string) => void;
  onLogout: () => void;
  profilePage?: PageId;
  settingsPage?: PageId;
};

export function PortalHeader({
  userName,
  language,
  subtitle,
  notifications,
  setNotifications,
  onNavigate,
  showToast,
  onLogout,
  profilePage = "profile",
  settingsPage = "settings",
}: Props) {
  const ui = homeUi[language];
  const dateLocale = language === "en" ? enUS : language === "kk" ? kkLocale : ru;
  const greeting = homeGreeting(language, userName);
  const unreadNotifications = notifications.filter((item) => !item.read);
  const [search, setSearch] = useState("");
  const [notificationMenuOpen, setNotificationMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const defaultSubtitle = format(new Date(2024, 4, 21), "EEEE, d MMMM", { locale: dateLocale });

  return (
    <header className="surface flex min-h-[84px] flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E9EEF7] bg-white px-5 py-4 shadow-[0_8px_24px_rgba(15,23,42,0.04)]">
      <div>
        <h1 className="text-[34px] font-extrabold leading-none tracking-[-0.02em]">{greeting}</h1>
        <p className="mt-2 text-[14px] text-[#64748B]">{subtitle ?? defaultSubtitle}</p>
      </div>
      <div className="flex items-center gap-3">
        <div className="relative hidden w-[320px] lg:block">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
          <input
            className="h-11 w-full rounded-full border border-[#EDF2F7] bg-[#F8FAFC] pl-10 pr-4 text-[14px] outline-none focus:border-[#CBD5E1]"
            placeholder={ui.searchPlaceholder}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && search.trim()) {
                showToast(`Поиск: «${search.trim()}»`, "info", "Поиск");
              }
            }}
          />
        </div>
        <div className="relative">
          <button
            type="button"
            aria-label={ui.notificationsAria}
            className="relative rounded-full border border-[#E2E8F0] p-2.5 hover:bg-[#F8FAFC]"
            onClick={() => {
              setNotificationMenuOpen((prev) => !prev);
              setProfileMenuOpen(false);
            }}
          >
            <Bell className="h-[18px] w-[18px] text-[#64748B]" aria-hidden />
            {unreadNotifications.length ? <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#EF4444]" /> : null}
          </button>
          {notificationMenuOpen ? (
            <div className="surface absolute right-0 top-12 z-20 w-[300px] rounded-xl border border-[#E2E8F0] bg-white p-3 shadow-xl">
              <p className="mb-2 text-[13px] font-semibold">{ui.unreadHeading}</p>
              <div className="max-h-48 space-y-2 overflow-y-auto">
                {unreadNotifications.slice(0, 5).map((item) => {
                  const dn = displayNotification(item, language);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className="w-full rounded-lg bg-[#F8FAFC] p-2 text-left"
                      onClick={() => {
                        setNotifications((prev) => prev.map((n) => (n.id === item.id ? { ...n, read: true } : n)));
                        api.toggleNotificationRead(item.id, true).catch(() => undefined);
                        onNavigate("notifications");
                        setNotificationMenuOpen(false);
                      }}
                    >
                      <p className="text-[12px] font-semibold">{dn.title}</p>
                      <p className="line-clamp-2 text-[11px] text-[#64748B]">{dn.text || dn.time}</p>
                    </button>
                  );
                })}
                {!unreadNotifications.length ? <p className="text-[12px] text-[#64748B]">{ui.noUnread}</p> : null}
              </div>
              <button className="mt-2 text-[12px] font-medium text-[#3B82F6]" type="button" onClick={() => { onNavigate("notifications"); setNotificationMenuOpen(false); }}>
                {ui.openAllNotifications}
              </button>
            </div>
          ) : null}
        </div>
        <div className="relative">
          <button
            type="button"
            aria-label={ui.profileMenuAria}
            className="flex items-center gap-2"
            onClick={() => {
              setProfileMenuOpen((prev) => !prev);
              setNotificationMenuOpen(false);
            }}
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E2E8F0] bg-[#F8FAFC] text-[#94A3B8]" aria-hidden>
              <UserCircle className="h-8 w-8" strokeWidth={1.5} />
            </span>
            <ChevronDown className="h-4 w-4 text-[#94A3B8]" />
          </button>
          {profileMenuOpen ? (
            <div className="surface absolute right-0 top-12 z-20 w-[220px] rounded-xl border border-[#E2E8F0] bg-white p-2 shadow-xl">
              <button type="button" className="h-9 w-full rounded-lg px-3 text-left text-[13px] hover:bg-[#F8FAFC]" onClick={() => { onNavigate(profilePage); setProfileMenuOpen(false); }}>
                {ui.profile}
              </button>
              <button type="button" className="h-9 w-full rounded-lg px-3 text-left text-[13px] hover:bg-[#F8FAFC]" onClick={() => { onNavigate(settingsPage); setProfileMenuOpen(false); }}>
                {ui.settings}
              </button>
              <button
                type="button"
                className="h-9 w-full rounded-lg px-3 text-left text-[13px] text-[#EF4444] hover:bg-[#FEF2F2]"
                onClick={() => {
                  setProfileMenuOpen(false);
                  onLogout();
                }}
              >
                {ui.logout}
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}
