import { ArrowRight, Bell, Calendar, ChevronDown, ChevronLeft, ChevronRight, FileText, MessageCircle, Search, UserCircle } from "lucide-react";
import { addMonths, eachDayOfInterval, endOfMonth, endOfWeek, format, isSameDay, isSameMonth, parseISO, startOfMonth, startOfWeek, subMonths } from "date-fns";
import { enUS, kk as kkLocale, ru } from "date-fns/locale";
import { type ComponentType, type Dispatch, type SetStateAction, useMemo, useState } from "react";
import { todayClasses } from "../data/mockData";
import type { AppItem, Language, NotificationItem, PageId, ScheduleItem } from "../types";
import { Modal } from "../components/Modal";
import { homeGreeting, homeQuickCards, homeUi } from "../i18n/home";
import {
  appTitle,
  applicationStatusLabel,
  displayClassTitle,
  displayClassType,
  displayNowBadge,
  displayNotification,
  formatAppDate,
  homeExtra,
} from "../i18n/catalog";
import { api } from "../lib/api";

type Props = {
    notifications: NotificationItem[];
    applications: AppItem[];
    chatUnreadCount: number;
    setNotifications: Dispatch<SetStateAction<NotificationItem[]>>;
    onNavigate: (page: PageId) => void;
    language: Language;
    showToast: (text: string, type?: "success" | "error" | "info") => void;
    userName: string;
    onLogout: () => void;
  };

export function HomePage({ notifications, applications, chatUnreadCount, setNotifications, onNavigate, language, showToast, userName, onLogout }: Props) {
  const ui = homeUi[language];
  const dateLocale = language === "en" ? enUS : language === "kk" ? kkLocale : ru;
  const greeting = homeGreeting(language, userName);
  const unreadNotifications = notifications.filter((item) => !item.read);
  const quickCards = useMemo(() => {
    const cards = homeQuickCards(language, {
      classesToday: todayClasses.length,
      unreadChats: chatUnreadCount,
      unreadNotifications: unreadNotifications.length,
      activeRequests: applications.filter((item) => item.status === "pending").length,
    });
    const icons: ComponentType<{ className?: string }>[] = [Calendar, MessageCircle, Bell, FileText];
    const colors = ["bg-[#EFF6FF] text-[#3B82F6]", "bg-[#EFF6FF] text-[#3B82F6]", "bg-[#FFF7ED] text-[#F97316]", "bg-[#EFF6FF] text-[#3B82F6]"];
    return cards.map((c, i) => ({ ...c, icon: icons[i], iconColor: colors[i] }));
  }, [applications, chatUnreadCount, language, unreadNotifications.length]);

  const [month, setMonth] = useState(parseISO("2024-05-01"));
  const [selectedDate, setSelectedDate] = useState(parseISO("2024-05-21"));
  const [selectedClass, setSelectedClass] = useState<ScheduleItem | null>(null);
  const [search, setSearch] = useState("");
  const [notificationMenuOpen, setNotificationMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const today = parseISO("2024-05-21");
  const dotDays = [9, 16, 21, 24].map((d) => parseISO(`2024-05-${String(d).padStart(2, "0")}`));
  const he = homeExtra[language];
  const monthDays = useMemo(
    () =>
      eachDayOfInterval({
        start: startOfWeek(startOfMonth(month), { weekStartsOn: 1 }),
        end: endOfWeek(endOfMonth(month), { weekStartsOn: 1 }),
      }),
    [month],
  );

  const subtitle = format(today, "EEEE, d MMMM", { locale: dateLocale });

  const selectedEvents = he.events[format(selectedDate, "yyyy-MM-dd")] ?? [he.noEvents];
  const st = applicationStatusLabel[language];

  return (
    <div className="space-y-4">
        <header className="surface flex min-h-[84px] flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E9EEF7] bg-white px-5 py-4 shadow-[0_8px_24px_rgba(15,23,42,0.04)]">
          <div>
            <h1 className="text-[34px] font-extrabold leading-none tracking-[-0.02em]">{greeting}</h1>
            <p className="mt-2 text-[14px] text-[#64748B]">{subtitle}</p>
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
                  if (e.key === "Enter") {
                    const query = search.trim();
                    if (!query) {
                      showToast(ui.searchEmpty, "info");
                      return;
                    }
                    showToast(he.searchToast(query), "info");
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
                <div className="surface absolute right-0 top-12 z-20 w-[280px] rounded-xl border border-[#E2E8F0] bg-white p-3 shadow-xl">
                  <p className="mb-2 text-[13px] font-semibold">{ui.unreadHeading}</p>
                  <div className="space-y-2">
                    {unreadNotifications.slice(0, 3).map((item) => {
                      const dn = displayNotification(item, language);
                      return (
                      <button
                        key={item.id}
                        type="button"
                        className="w-full rounded-lg bg-[#F8FAFC] p-2 text-left"
                        onClick={() => {
                          setNotifications((prev) => prev.map((n) => (n.id === item.id ? { ...n, read: true } : n)));
                          api.toggleNotificationRead(item.id, true).catch(() => undefined);
                          showToast(ui.markReadToast, "success");
                        }}
                      >
                        <p className="text-[12px] font-semibold">{dn.title}</p>
                        <p className="text-[11px] text-[#64748B]">{dn.time}</p>
                      </button>
                      );
                    })}
                    {!unreadNotifications.length ? <p className="text-[12px] text-[#64748B]">{ui.noUnread}</p> : null}
                  </div>
                  <button
                    className="mt-2 text-[12px] font-medium text-[#3B82F6]"
                    onClick={() => {
                      onNavigate("notifications");
                      setNotificationMenuOpen(false);
                    }}
                  >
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
                  <button className="h-9 w-full rounded-lg px-3 text-left text-[13px] hover:bg-[#F8FAFC]" onClick={() => onNavigate("profile")}>
                    {ui.profile}
                  </button>
                  <button className="h-9 w-full rounded-lg px-3 text-left text-[13px] hover:bg-[#F8FAFC]" onClick={() => onNavigate("settings")}>
                    {ui.settings}
                  </button>
                  <button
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

        <section className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
          <div className="space-y-4">
            <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {quickCards.map(({ title, subtitle: value, icon: Icon, iconColor, page }) => (
                <article key={page} className="surface rounded-2xl border border-[#E9EEF7] bg-white p-4 shadow-[0_8px_24px_rgba(15,23,42,0.04)]">
                  <button className="w-full text-left" onClick={() => onNavigate(page)}>
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="mb-0.5 text-[15px] font-semibold text-[#0F172A]">{title}</p>
                        <p className="text-[12px] text-[#64748B]">{value}</p>
                      </div>
                      <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${iconColor}`}>
                        <Icon className="h-5 w-5" />
                      </div>
                    </div>
                    <span className="mt-4 inline-flex items-center text-[12px] font-medium text-[#3B82F6]">
                      <ArrowRight className="h-3.6 w-3.6" />
                    </span>
                  </button>
                </article>
              ))}
            </section>

            <section className="grid gap-4 lg:grid-cols-2">
              <article className="surface rounded-2xl border border-[#E9EEF7] bg-white p-5 shadow-[0_8px_24px_rgba(15,23,42,0.04)]">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="text-[20px] font-bold">{he.scheduleToday}</h3>
                  <button type="button" className="text-[13px] font-medium text-[#3B82F6]" onClick={() => onNavigate("schedule")}>
                    {he.allSchedule}
                  </button>
                </div>
                <div className="relative ml-2 border-l-2 border-[#3B82F6] pl-4">
                  {todayClasses.map((item, idx) => (
                    <button key={item.id} className="relative flex h-16 w-full items-center text-left" onClick={() => setSelectedClass(item)}>
                      <span className={`absolute -left-[22px] top-1/2 h-[10px] w-[10px] -translate-y-1/2 rounded-full ${idx === 0 ? "bg-[#3B82F6]" : "bg-[#CBD5E1]"}`} />
                      <div className="w-20 text-[12px] text-[#64748B]">
                        <p>{item.start}</p>
                        <p>{item.end}</p>
                      </div>
                      <div className="flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-[14px] font-semibold">{displayClassTitle(item, language)}</p>
                          {idx === 0 ? <span className="rounded-[20px] bg-[#EFF6FF] px-2.5 py-[2px] text-[11px] text-[#3B82F6]">{displayNowBadge(item.badge, language)}</span> : null}
                        </div>
                        <p className="text-[12px] text-[#94A3B8]">{item.room}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </article>

              <article className="surface rounded-2xl border border-[#E9EEF7] bg-white p-5 shadow-[0_8px_24px_rgba(15,23,42,0.04)]">
                <div className="mb-4 flex items-center justify-between">
                  <p className="text-[20px] font-bold capitalize">{format(month, "LLLL yyyy", { locale: dateLocale })}</p>
                  <div className="flex gap-1">
                    <button onClick={() => setMonth(subMonths(month, 1))} className="rounded-full p-1 hover:bg-[#F8FAFC]">
                      <ChevronLeft className="h-4 w-4 text-[#64748B]" />
                    </button>
                    <button onClick={() => setMonth(addMonths(month, 1))} className="rounded-full p-1 hover:bg-[#F8FAFC]">
                      <ChevronRight className="h-4 w-4 text-[#64748B]" />
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-7 text-center text-[11px] uppercase text-[#94A3B8]">
                  {ui.weekDaysShort.map((d) => (
                    <div key={d}>{d}</div>
                  ))}
                </div>
                <div className="mt-2 grid grid-cols-7 gap-y-1 text-center">
                  {monthDays.map((date) => {
                    const isToday = isSameDay(date, today);
                    const hasDot = dotDays.some((d) => isSameDay(d, date));
                    const isSelected = isSameDay(date, selectedDate);
                    return (
                      <button key={date.toISOString()} onClick={() => setSelectedDate(date)} className={!isSameMonth(date, month) ? "text-[#CBD5E1]" : "text-[#1E293B]"}>
                        <div
                          className={`mx-auto flex h-9 w-9 items-center justify-center rounded-full border text-[14px] ${
                            isToday ? "border-[#3B82F6] bg-[#3B82F6] text-white" : isSelected ? "border-[#3B82F6]" : "border-transparent"
                          }`}
                        >
                          {format(date, "d")}
                        </div>
                        <div className={`mx-auto mt-0.5 h-1 w-1 rounded-full ${hasDot ? "bg-[#3B82F6]" : "bg-transparent"}`} />
                      </button>
                    );
                  })}
                </div>
                <div className="mt-3 rounded-xl bg-[#F8FAFC] p-2 text-[12px] text-[#64748B]">{selectedEvents.join(" • ")}</div>
              </article>
            </section>
          </div>

          <div className="space-y-4">
            <article className="surface rounded-2xl border border-[#E9EEF7] bg-white p-5 shadow-[0_8px_24px_rgba(15,23,42,0.04)]">
              <h3 className="mb-4 text-[20px] font-bold">{he.activeApps}</h3>
              <div className="space-y-4">
                {applications.slice(0, 2).map((item) => (
                  <div key={item.id} className="rounded-xl border border-[#EEF2FF] p-3">
                    <p className="text-[14px] font-semibold text-[#0F172A]">{appTitle(item, language)}</p>
                    <span className={`mt-2 inline-flex rounded-full px-2.5 py-1 text-[11px] font-medium ${item.statusColor}`}>{st[item.status]}</span>
                    <p className="mt-2 text-[12px] text-[#94A3B8]">{formatAppDate(language, item.date)}</p>
                  </div>
                ))}
              </div>
              <button type="button" className="mt-3 text-[13px] font-medium text-[#3B82F6]" onClick={() => onNavigate("applications")}>
                {he.allApps}
              </button>
            </article>

            <article className="surface rounded-2xl border border-[#E9EEF7] bg-white p-5 shadow-[0_8px_24px_rgba(15,23,42,0.04)]">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-[20px] font-bold">{he.latestNotif}</h3>
                <button type="button" className="text-[13px] font-medium text-[#3B82F6]" onClick={() => onNavigate("notifications")}>
                  {he.allNotif}
                </button>
              </div>
              <div className="space-y-3">
                {notifications.slice(0, 3).map((item) => {
                  const dn = displayNotification(item, language);
                  return (
                  <button
                    key={item.id}
                    type="button"
                    className={`flex w-full items-start gap-3 rounded-xl px-1 py-1 text-left ${item.read ? "opacity-60" : "opacity-100"}`}
                    onClick={() => {
                      setNotifications((prev) => prev.map((n) => (n.id === item.id ? { ...n, read: true } : n)));
                      api.toggleNotificationRead(item.id, true).catch(() => undefined);
                    }}
                  >
                    <div className={`flex h-9 w-9 items-center justify-center rounded-full ${item.color}`}>
                      <Bell className="h-4 w-4" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-start justify-between gap-3">
                        <p className="text-[13px] font-semibold leading-5">{dn.title}</p>
                        <span className="text-[11px] text-[#94A3B8]">{dn.time}</span>
                      </div>
                      {!item.read ? <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#3B82F6]" /> : null}
                      <p className="text-[12px] text-[#64748B]">{dn.text}</p>
                    </div>
                  </button>
                  );
                })}
              </div>
            </article>
          </div>
        </section>

        <Modal open={Boolean(selectedClass)} title={he.classModalTitle} onClose={() => setSelectedClass(null)}>
          {selectedClass ? (
            <div className="space-y-2 text-[14px] text-[#1E293B]">
              <p><b>{he.subject}:</b> {displayClassTitle(selectedClass, language)}</p>
              <p><b>{he.type}:</b> {displayClassType(selectedClass, language)}</p>
              <p><b>{he.room}:</b> {selectedClass.room}</p>
              <p><b>{he.time}:</b> {selectedClass.start} - {selectedClass.end}</p>
              <p><b>{he.teacher}:</b> {selectedClass.teacher}</p>
            </div>
          ) : null}
        </Modal>
      </div>
    );
  }
