import { type Dispatch, type SetStateAction, useEffect, useMemo, useState } from "react";
import { PortalHeader } from "../components/PortalHeader";
import { Modal } from "../components/Modal";
import type { AdminUser, Language, NotificationItem, PageId, SessionUser, UserRole } from "../types";
import { api, ApiError } from "../lib/api";

type Props = {
  sessionUser: SessionUser | null;
  notifications: NotificationItem[];
  setNotifications: Dispatch<SetStateAction<NotificationItem[]>>;
  language: Language;
  onNavigate: (page: PageId) => void;
  onLogout: () => void;
  showToast: (text: string, type?: "success" | "error" | "info", title?: string) => void;
  onAccountsPasswordSync?: (email: string, password: string) => void;
};

const GROUPS = ["КВТп-22-9", "КВТп-21-5", "Кафедра ИТ", "Администрация"];
const COURSES = ["1 курс", "2 курс", "3 курс", "4 курс", "—"];

export function AdminDashboardPage({
  sessionUser,
  notifications,
  setNotifications,
  language,
  onNavigate,
  onLogout,
  showToast,
  onAccountsPasswordSync,
}: Props) {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [backendWarning, setBackendWarning] = useState("");
  const [notifTitle, setNotifTitle] = useState("");
  const [notifText, setNotifText] = useState("");
  const [search, setSearch] = useState("");
  const [filterRole, setFilterRole] = useState<"" | UserRole>("");
  const [filterGroup, setFilterGroup] = useState("");
  const [filterCourse, setFilterCourse] = useState("");
  const [editUser, setEditUser] = useState<AdminUser | null>(null);
  const [resetUser, setResetUser] = useState<AdminUser | null>(null);
  const [newPassword, setNewPassword] = useState("123456");
  const [draft, setDraft] = useState({ name: "", email: "", role: "student" as UserRole, groupName: "", course: "", phone: "" });

  const reload = () => api.getUsers().then(setUsers).catch(() => setUsers([]));

  const patchUserInList = (user: AdminUser | undefined) => {
    if (!user?.id) return;
    setUsers((prev) => prev.map((u) => (u.id === user.id ? { ...u, ...user, banned: Boolean(user.banned) } : u)));
  };

  const removeUserFromList = (id: string) => {
    setUsers((prev) => prev.filter((u) => u.id !== id));
  };

  useEffect(() => {
    api
      .health()
      .then((h) => {
        const ok = h.version === 2 && h.features?.includes("admin-users");
        setBackendWarning(
          ok ? "" : "Устаревший или не тот сервер на порту 4000. Остановите старый процесс и выполните: npm run server",
        );
      })
      .catch(() => setBackendWarning("Бэкенд не отвечает. Запустите: npm run server"));
    reload();
  }, []);

  const roleStats = useMemo(() => {
    const stats: Record<UserRole, number> = { student: 0, teacher: 0, admin: 0 };
    users.forEach((u) => {
      stats[u.role] += 1;
    });
    return stats;
  }, [users]);

  const groupsInDb = useMemo(() => [...new Set([...GROUPS, ...users.map((u) => u.groupName).filter(Boolean)])], [users]);

  const filtered = useMemo(() => {
    return users
      .filter((u) => u.id !== sessionUser?.id)
      .filter((u) => {
        const q = search.toLowerCase();
        const passSearch =
          !q ||
          u.name.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          (u.groupName ?? "").toLowerCase().includes(q) ||
          (u.phone ?? "").toLowerCase().includes(q);
        const passRole = !filterRole || u.role === filterRole;
        const passGroup = !filterGroup || u.groupName === filterGroup;
        const passCourse = !filterCourse || u.course === filterCourse;
        return passSearch && passRole && passGroup && passCourse;
      });
  }, [users, sessionUser?.id, search, filterRole, filterGroup, filterCourse]);

  const openEdit = (user: AdminUser) => {
    setEditUser(user);
    setDraft({
      name: user.name,
      email: user.email,
      role: user.role,
      groupName: user.groupName,
      course: user.course,
      phone: user.phone,
    });
  };

  const saveEdit = async () => {
    if (!editUser) return;
    try {
      const { user } = await api.updateUser(editUser.id, draft);
      patchUserInList(user);
      showToast("Профиль обновлён", "success");
      setEditUser(null);
    } catch (e) {
      const msg =
        backendWarning ||
        (e instanceof ApiError && e.status === 404 ? "Сервер без admin API — npm run server:restart" : "Ошибка сохранения");
      showToast(msg, "error");
    }
  };

  const toggleBan = async (user: AdminUser) => {
    try {
      const nextBanned = !Boolean(user.banned);
      const res = await api.banUser(user.id, nextBanned);
      if (res.user) {
        patchUserInList(res.user);
      } else {
        patchUserInList({ ...user, banned: nextBanned });
      }
      showToast(nextBanned ? "Пользователь заблокирован" : "Пользователь разбанен", "success");
    } catch {
      showToast(backendWarning || "Ошибка. Перезапустите сервер: npm run server", "error");
    }
  };

  const removeUser = async (user: AdminUser) => {
    if (!window.confirm(`Удалить аккаунт ${user.name}?`)) return;
    try {
      await api.deleteUser(user.id);
      removeUserFromList(user.id);
      showToast("Аккаунт удалён", "success");
    } catch {
      showToast("Не удалось удалить", "error");
    }
  };

  const applyPasswordReset = async () => {
    if (!resetUser || newPassword.length < 4) return;
    try {
      await api.resetUserPassword(resetUser.id, newPassword);
      onAccountsPasswordSync?.(resetUser.email, newPassword);
      showToast(`Пароль для ${resetUser.email} сброшен`, "success");
      setResetUser(null);
      setNewPassword("123456");
    } catch {
      showToast("Ошибка сброса пароля", "error");
    }
  };

  return (
    <div className="space-y-4">
      <PortalHeader
        userName={sessionUser?.name ?? "Администратор"}
        language={language}
        subtitle="Панель администратора · SmartCampus"
        notifications={notifications}
        setNotifications={setNotifications}
        onNavigate={onNavigate}
        showToast={showToast}
        onLogout={onLogout}
        profilePage="settings"
      />

      {backendWarning ? (
        <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-[14px] text-amber-900">{backendWarning}</div>
      ) : null}

      <section className="surface rounded-xl border border-[#E2E8F0] bg-white p-4">
        <h2 className="mb-2 text-[18px] font-semibold">Управление пользователями</h2>
        <div className="mb-4 grid gap-2 sm:grid-cols-3 text-[14px]">
          <p>
            <span className="text-[#64748B]">Студенты:</span> <b>{roleStats.student}</b>
          </p>
          <p>
            <span className="text-[#64748B]">Преподаватели:</span> <b>{roleStats.teacher}</b>
          </p>
          <p>
            <span className="text-[#64748B]">Админы:</span> <b>{roleStats.admin}</b>
          </p>
        </div>

        <div className="mb-3 grid gap-2 lg:grid-cols-4">
          <input
            className="rounded-lg border border-[#E2E8F0] px-3 py-2 text-[14px] lg:col-span-2"
            placeholder="Поиск: имя, email, группа, телефон"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select className="rounded-lg border border-[#E2E8F0] px-3 py-2 text-[14px]" value={filterRole} onChange={(e) => setFilterRole(e.target.value as "" | UserRole)}>
            <option value="">Все роли</option>
            <option value="student">Студент</option>
            <option value="teacher">Преподаватель</option>
            <option value="admin">Админ</option>
          </select>
          <select className="rounded-lg border border-[#E2E8F0] px-3 py-2 text-[14px]" value={filterGroup} onChange={(e) => setFilterGroup(e.target.value)}>
            <option value="">Все группы</option>
            {groupsInDb.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
          <select className="rounded-lg border border-[#E2E8F0] px-3 py-2 text-[14px]" value={filterCourse} onChange={(e) => setFilterCourse(e.target.value)}>
            <option value="">Все курсы</option>
            {COURSES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          {filtered.map((user) => (
            <div
              key={user.id}
              className={`rounded-lg border p-3 ${user.banned ? "border-red-200 bg-red-50/50" : "border-[#E2E8F0] bg-[#F8FAFC]"}`}
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="text-[14px] font-semibold">
                    {user.name}
                    {user.banned ? <span className="ml-2 text-[11px] font-medium text-red-600">ЗАБЛОКИРОВАН</span> : null}
                  </p>
                  <p className="text-[12px] text-[#64748B]">{user.email}</p>
                  <p className="mt-1 text-[12px] text-[#94A3B8]">
                    {user.role} · {user.groupName || "—"} · {user.course || "—"}
                    {user.phone ? ` · ${user.phone}` : ""}
                  </p>
                </div>
                <div className="flex flex-wrap gap-1">
                  <button type="button" className="rounded-lg border border-[#E2E8F0] bg-white px-2 py-1 text-[12px]" onClick={() => openEdit(user)}>
                    Редактировать
                  </button>
                  <button type="button" className="rounded-lg border border-[#E2E8F0] bg-white px-2 py-1 text-[12px]" onClick={() => setResetUser(user)}>
                    Сброс пароля
                  </button>
                  <button
                    type="button"
                    className={`rounded-lg px-2 py-1 text-[12px] text-white ${user.banned ? "bg-emerald-600" : "bg-amber-600"}`}
                    onClick={() => toggleBan(user)}
                  >
                    {user.banned ? "Разбанить" : "Бан"}
                  </button>
                  <button type="button" className="rounded-lg bg-red-600 px-2 py-1 text-[12px] text-white" onClick={() => removeUser(user)}>
                    Удалить
                  </button>
                </div>
              </div>
            </div>
          ))}
          {!filtered.length ? <p className="py-6 text-center text-[13px] text-[#94A3B8]">Никого не найдено</p> : null}
        </div>
      </section>

      <section className="surface rounded-xl border border-[#E2E8F0] bg-white p-4">
        <h2 className="mb-2 text-[18px] font-semibold">Системное уведомление</h2>
        <div className="space-y-2">
          <input className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-[14px]" placeholder="Заголовок" value={notifTitle} onChange={(e) => setNotifTitle(e.target.value)} />
          <textarea className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-[14px]" rows={3} placeholder="Текст" value={notifText} onChange={(e) => setNotifText(e.target.value)} />
          <button
            type="button"
            className="rounded-lg bg-[#3B82F6] px-3 py-2 text-white"
            onClick={() => {
              if (!notifTitle.trim() || !notifText.trim()) return;
              Promise.all(
                users.map((user) =>
                  api.createNotification({
                    title: notifTitle.trim(),
                    text: notifText.trim(),
                    category: "system",
                    userId: user.id,
                    createdBy: sessionUser?.id ?? "u_admin",
                  }),
                ),
              )
                .then(() => {
                  setNotifTitle("");
                  setNotifText("");
                  showToast("Уведомления отправлены", "success");
                })
                .catch(() => showToast("Ошибка", "error"));
            }}
          >
            Отправить всем
          </button>
        </div>
      </section>

      <Modal open={Boolean(editUser)} title="Редактирование профиля" onClose={() => setEditUser(null)}>
        <div className="space-y-2 text-[14px]">
          <input className="w-full rounded-lg border px-3 py-2" placeholder="ФИО" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
          <input className="w-full rounded-lg border px-3 py-2" placeholder="Email" value={draft.email} onChange={(e) => setDraft({ ...draft, email: e.target.value })} />
          <input className="w-full rounded-lg border px-3 py-2" placeholder="Телефон" value={draft.phone} onChange={(e) => setDraft({ ...draft, phone: e.target.value })} />
          <select className="w-full rounded-lg border px-3 py-2" value={draft.role} onChange={(e) => setDraft({ ...draft, role: e.target.value as UserRole })}>
            <option value="student">Студент</option>
            <option value="teacher">Преподаватель</option>
            <option value="admin">Администратор</option>
          </select>
          <input className="w-full rounded-lg border px-3 py-2" placeholder="Группа" value={draft.groupName} onChange={(e) => setDraft({ ...draft, groupName: e.target.value })} list="groups-list" />
          <datalist id="groups-list">
            {groupsInDb.map((g) => (
              <option key={g} value={g} />
            ))}
          </datalist>
          <select className="w-full rounded-lg border px-3 py-2" value={draft.course} onChange={(e) => setDraft({ ...draft, course: e.target.value })}>
            {COURSES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <button type="button" className="w-full rounded-lg bg-[#3B82F6] py-2 text-white" onClick={() => saveEdit()}>
            Сохранить
          </button>
        </div>
      </Modal>

      <Modal open={Boolean(resetUser)} title="Сброс пароля" onClose={() => setResetUser(null)}>
        <p className="mb-2 text-[13px] text-[#64748B]">Новый пароль для {resetUser?.email}</p>
        <input className="mb-3 w-full rounded-lg border px-3 py-2 text-[14px]" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
        <button type="button" className="w-full rounded-lg bg-[#3B82F6] py-2 text-white" onClick={() => applyPasswordReset()}>
          Сбросить пароль
        </button>
      </Modal>
    </div>
  );
}
