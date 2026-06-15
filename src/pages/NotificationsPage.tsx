import { type Dispatch, type SetStateAction, useState } from "react";
import type { NotificationCategory, NotificationItem } from "../types";
import { displayNotification, notificationUi } from "../i18n/catalog";
import { useAppContext } from "../context/AppContext";
import { api } from "../lib/api";

type TabKey = "all" | NotificationCategory;

type Props = {
  notifications: NotificationItem[];
  setNotifications: Dispatch<SetStateAction<NotificationItem[]>>;
  showToast: (text: string, type?: "success" | "error" | "info") => void;
};

const tabOrder: TabKey[] = ["all", "important", "system", "events"];

export function NotificationsPage({ notifications, setNotifications, showToast }: Props) {
  const { language, sessionUser } = useAppContext();
  const ui = notificationUi[language];
  const [tab, setTab] = useState<TabKey>("all");
  const unreadCount = notifications.filter((n) => !n.read).length;
  const filtered = tab === "all" ? notifications : notifications.filter((n) => n.category === tab);

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-[24px] font-bold text-[#1E293B]">{ui.pageTitle}</h1>
        <button
          type="button"
          className={`text-[14px] font-medium ${unreadCount === 0 ? "text-[#94A3B8]" : "text-[#3B82F6]"}`}
          disabled={unreadCount === 0}
          onClick={() => {
            setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
            api.markAllNotificationsRead(sessionUser?.id).catch(() => undefined);
            showToast(ui.allRead, "success");
          }}
        >
          {unreadCount === 0 ? ui.allRead : ui.markAll}
        </button>
      </div>
      <div className="mb-4 flex flex-wrap gap-4">
        {tabOrder.map((key) => (
          <button
            key={key}
            type="button"
            className={`border-b-2 pb-1 text-[14px] ${tab === key ? "border-[#3B82F6] text-[#3B82F6]" : "border-transparent text-[#64748B]"}`}
            onClick={() => setTab(key)}
          >
            {ui.tabs[key]}
          </button>
        ))}
      </div>
      <div className="space-y-3">
        {filtered.map((item) => {
          const d = displayNotification(item, language);
          return (
            <article
              key={item.id}
              className={`surface cursor-pointer rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-[0_1px_3px_rgba(0,0,0,0.08)] ${item.read ? "opacity-70" : "border-l-[3px] border-l-[#3B82F6] opacity-100"}`}
              onClick={() => {
                const nextRead = !item.read;
                setNotifications((prev) => prev.map((n) => (n.id === item.id ? { ...n, read: nextRead } : n)));
                api.toggleNotificationRead(item.id, nextRead).catch(() => undefined);
              }}
            >
              <div className="flex items-start gap-3">
                <div className={`flex h-9 w-9 items-center justify-center rounded-full ${item.color}`} />
                <div className="flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-[13px] font-semibold">{d.title}</h3>
                    <span className="text-[11px] text-[#94A3B8]">{d.time}</span>
                  </div>
                  <p className="mt-1 text-[12px] text-[#64748B]">{d.text}</p>
                </div>
              </div>
            </article>
          );
        })}
      </div>
      <button type="button" className="mt-5 w-full text-center text-[14px] font-medium text-[#3B82F6]">
        {ui.showAll}
      </button>
    </div>
  );
}
