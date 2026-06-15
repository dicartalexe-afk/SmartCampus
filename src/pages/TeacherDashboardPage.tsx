import { Calendar, FileText, GraduationCap, MessageCircle } from "lucide-react";
import { useMemo } from "react";
import type { Dispatch, SetStateAction } from "react";
import { PortalHeader } from "../components/PortalHeader";
import type { AppItem, Language, NotificationItem, PageId, SessionUser } from "../types";
import { homeQuickCards } from "../i18n/home";

type Props = {
  sessionUser: SessionUser | null;
  applications: AppItem[];
  notifications: NotificationItem[];
  setNotifications: Dispatch<SetStateAction<NotificationItem[]>>;
  chatUnreadCount: number;
  language: Language;
  onNavigate: (page: PageId) => void;
  onLogout: () => void;
  showToast: (text: string, type?: "success" | "error" | "info", title?: string) => void;
};

export function TeacherDashboardPage({
  sessionUser,
  applications,
  notifications,
  setNotifications,
  chatUnreadCount,
  language,
  onNavigate,
  onLogout,
  showToast,
}: Props) {
  const pendingApps = applications.filter((a) => a.status === "pending").length;
  const unreadNotifications = notifications.filter((n) => !n.read).length;

  const cards = useMemo(() => {
    const base = homeQuickCards(language, {
      classesToday: 4,
      unreadChats: chatUnreadCount,
      unreadNotifications,
      activeRequests: pendingApps,
    });
    const icons = [Calendar, MessageCircle, FileText, GraduationCap];
    const pages: PageId[] = ["schedule", "chats", "applications", "grades"];
    const colors = ["bg-[#EFF6FF] text-[#3B82F6]", "bg-[#EFF6FF] text-[#3B82F6]", "bg-[#FFF7ED] text-[#F97316]", "bg-[#F0FDF4] text-[#22C55E]"];
    return base.map((c, i) => ({
      ...c,
      icon: icons[i] ?? icons[0],
      page: pages[i] ?? c.page,
      iconColor: colors[i],
      title: i === 3 ? "Оценки" : c.title,
      subtitle: i === 3 ? "Выставить оценки группе" : c.subtitle,
    }));
  }, [applications, chatUnreadCount, language, pendingApps, unreadNotifications]);

  return (
    <div className="space-y-4">
      <PortalHeader
        userName={sessionUser?.name ?? "Преподаватель"}
        language={language}
        subtitle="Кабинет преподавателя · SmartCampus"
        notifications={notifications}
        setNotifications={setNotifications}
        onNavigate={onNavigate}
        showToast={showToast}
        onLogout={onLogout}
        profilePage="profile"
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.page}
              type="button"
              className="surface rounded-xl border border-[#E2E8F0] bg-white p-4 text-left shadow-[0_1px_3px_rgba(0,0,0,0.08)] transition hover:border-[#CBD5E1]"
              onClick={() => onNavigate(card.page)}
            >
              <span className={`mb-3 inline-flex rounded-lg p-2 ${card.iconColor}`}>
                <Icon className="h-5 w-5" />
              </span>
              <p className="text-[15px] font-semibold">{card.title}</p>
              <p className="mt-1 text-[12px] text-[#64748B]">{card.subtitle}</p>
            </button>
          );
        })}
      </div>

      <section className="surface rounded-xl border border-[#E2E8F0] bg-white p-4">
        <h2 className="mb-2 text-[18px] font-semibold">Сводка</h2>
        <ul className="space-y-2 text-[14px] text-[#64748B]">
          <li>Заявок на рассмотрении: <b className="text-[#1E293B]">{pendingApps}</b> — откройте раздел «Заявки»</li>
          <li>Расписание можно изменить в разделе «Расписание» (режим преподавателя)</li>
          <li>Оценки выставляются в отдельном модуле «Оценки»</li>
        </ul>
      </section>
    </div>
  );
}
