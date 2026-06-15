import { Mail, Phone } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useAppContext } from "../context/AppContext";
import { profileUi } from "../i18n/catalog";
import { api } from "../lib/api";
import type { SessionUser, UserRole } from "../types";

type Props = {
  showToast: (text: string, type?: "success" | "error" | "info") => void;
};

type Profile = {
  name: string;
  subtitle: string;
  email: string;
  phone: string;
  faculty: string;
  group: string;
  course: string;
  birth: string;
  language: string;
  notifications: string;
  roleLabel: string;
};

const COURSE_OPTIONS_STUDENT = ["1 курс", "2 курс", "3 курс", "4 курс"];
const COURSE_OPTIONS_TEACHER = ["Преподаватель", "Старший преподаватель", "Доцент", "Профессор"];
const LANGUAGE_OPTIONS = ["Русский", "Қазақша", "English"];

type FieldConfig =
  | { key: keyof Profile; label: string; type: "text" }
  | { key: keyof Profile; label: string; type: "select"; options: string[] };

function userToProfile(user: SessionUser, role: UserRole): Profile {
  const isStudent = role === "student";
  const defaultCourse = isStudent ? "1 курс" : "Преподаватель";
  const defaultGroup = isStudent ? "КВТп-24-1" : "Кафедра программной инженерии";
  const defaultFaculty = "Факультет информационных технологий";
  const defaultPhone = isStudent ? "+7 777 100 10 10" : "+7 777 200 20 20";
  const defaultBirth = isStudent ? "01.09.2005" : "12.04.1987";
  const subtitle =
    user.subtitle ||
    (role === "teacher"
      ? [user.course || defaultCourse, user.groupName || defaultGroup].filter(Boolean).join(", ")
      : [user.course || defaultCourse, user.faculty || defaultFaculty].filter(Boolean).join(", ")) ||
    "—";
  return {
    name: user.name,
    subtitle,
    email: user.email,
    phone: user.phone || defaultPhone,
    faculty: user.faculty || defaultFaculty,
    group: user.groupName || defaultGroup,
    course: user.course || defaultCourse,
    birth: user.birth || defaultBirth,
    language: user.prefsLanguage || "Русский",
    notifications: user.prefsNotifications || "Email, Push",
    roleLabel: role === "student" ? "Студент" : "Преподаватель",
  };
}

function profileToPayload(profile: Profile, role: UserRole) {
  const subtitle =
    role === "student"
      ? [profile.course, profile.faculty].filter(Boolean).join(", ")
      : profile.subtitle || [profile.course, profile.group].filter(Boolean).join(", ");
  return {
    name: profile.name,
    email: profile.email,
    phone: profile.phone,
    subtitle,
    faculty: profile.faculty,
    birth: profile.birth,
    prefsLanguage: profile.language,
    prefsNotifications: profile.notifications,
    groupName: profile.group,
    course: profile.course,
  };
}

export function ProfilePage({ showToast }: Props) {
  const { language, role, sessionUser, setSessionUser } = useAppContext();
  const t = profileUi[language];

  const [profile, setProfile] = useState<Profile | null>(null);
  const [draft, setDraft] = useState<Profile | null>(null);
  const [editing, setEditing] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const editingRef = useRef(false);
  editingRef.current = editing;

  useEffect(() => {
    if (!sessionUser?.id || role === "admin") return;
    const mapped = userToProfile(sessionUser, role);
    setProfile(mapped);
    setDraft(mapped);
  }, [sessionUser, role]);

  useEffect(() => {
    if (!sessionUser?.id || role === "admin") return;
    let cancelled = false;
    setSyncing(true);
    api
      .getUser(sessionUser.id)
      .then((user) => {
        if (cancelled) return;
        const mapped = userToProfile(user, user.role);
        setProfile(mapped);
        if (!editingRef.current) setDraft(mapped);
      })
      .catch(() => undefined)
      .finally(() => {
        if (!cancelled) setSyncing(false);
      });
    return () => {
      cancelled = true;
    };
  }, [sessionUser?.id, role]);

  if (role === "admin") {
    return (
      <div className="surface rounded-xl border border-[#E2E8F0] bg-white p-8 text-center shadow-[0_1px_3px_rgba(0,0,0,0.08)]">
        <p className="text-[16px] text-[#64748B]">Профиль недоступен для роли администратора.</p>
      </div>
    );
  }

  if (!sessionUser?.id || !profile || !draft) {
    return (
      <div className="surface rounded-xl border border-[#E2E8F0] bg-white p-8 text-center">
        <p className="text-[14px] text-[#64748B]">Войдите в аккаунт, чтобы открыть профиль.</p>
      </div>
    );
  }

  const fields: FieldConfig[] =
    role === "teacher"
      ? [
          { key: "course", label: "Должность", type: "select", options: COURSE_OPTIONS_TEACHER },
          { key: "faculty", label: t.fields.faculty, type: "text" },
          { key: "group", label: "Кафедра", type: "text" },
          { key: "birth", label: t.fields.birth, type: "text" },
          { key: "language", label: t.fields.language, type: "select", options: LANGUAGE_OPTIONS },
          { key: "roleLabel", label: "Статус", type: "text" },
        ]
      : [
          { key: "course", label: "Курс", type: "select", options: COURSE_OPTIONS_STUDENT },
          { key: "faculty", label: t.fields.faculty, type: "text" },
          { key: "group", label: t.fields.group, type: "text" },
          { key: "birth", label: t.fields.birth, type: "text" },
          { key: "language", label: t.fields.language, type: "select", options: LANGUAGE_OPTIONS },
          { key: "roleLabel", label: "Статус", type: "text" },
        ];

  const saveProfile = async () => {
    if (!sessionUser?.id) return;
    try {
      const { user } = await api.updateUser(sessionUser.id, profileToPayload(draft, role));
      const mapped = userToProfile(user, role);
      setProfile(mapped);
      setDraft(mapped);
      setSessionUser(user);
      setEditing(false);
      showToast(t.toastSaved, "success");
    } catch {
      showToast("Не удалось сохранить. Запущен ли сервер (npm run server)?", "error");
    }
  };

  const renderFieldEditor = (field: FieldConfig) => {
    const value = draft[field.key];
    if (field.type === "select") {
      return (
        <select
          className="w-full rounded border border-[#E2E8F0] px-2 py-1 text-[14px]"
          value={value}
          onChange={(e) => setDraft({ ...draft, [field.key]: e.target.value })}
        >
          {field.options.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      );
    }
    return (
      <input
        className="w-full rounded border border-[#E2E8F0] px-2 py-1 text-[14px]"
        value={value}
        onChange={(e) => setDraft({ ...draft, [field.key]: e.target.value })}
      />
    );
  };

  const initials = profile.name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="mx-auto max-w-3xl">
      {syncing ? <p className="mb-2 text-center text-[12px] text-[#94A3B8]">Обновление с сервера…</p> : null}
      <div className="surface rounded-xl border border-[#E2E8F0] bg-white p-5 text-center shadow-[0_1px_3px_rgba(0,0,0,0.08)]">
        <div
          className="mx-auto mb-3 flex h-20 w-20 items-center justify-center rounded-full bg-slate-100 text-2xl font-semibold text-slate-600"
          aria-hidden
        >
          {initials}
        </div>
        {editing ? (
          <input
            className="mx-auto mb-1 block rounded-lg border border-[#E2E8F0] px-3 py-1 text-center text-[24px] font-bold"
            value={draft.name}
            onChange={(e) => setDraft({ ...draft, name: e.target.value })}
          />
        ) : (
          <h1 className="text-[24px] font-bold">{profile.name}</h1>
        )}

        <div className="mt-3 space-y-1 text-[14px] text-[#64748B]">
          <p className="flex items-center justify-center gap-2">
            <Mail className="h-4 w-4" />
            {editing ? (
              <input className="rounded border border-[#E2E8F0] px-2" value={draft.email} onChange={(e) => setDraft({ ...draft, email: e.target.value })} />
            ) : (
              profile.email
            )}
          </p>
          <p className="flex items-center justify-center gap-2">
            <Phone className="h-4 w-4" />
            {editing ? (
              <input className="rounded border border-[#E2E8F0] px-2" value={draft.phone} onChange={(e) => setDraft({ ...draft, phone: e.target.value })} />
            ) : (
              profile.phone
            )}
          </p>
        </div>
        {!editing ? (
          <button
            type="button"
            className="mt-4 rounded-[8px] border border-[#3B82F6] px-4 py-2 text-[14px] font-medium text-[#3B82F6] hover:bg-[#EFF6FF]"
            onClick={() => setEditing(true)}
          >
            {t.edit}
          </button>
        ) : (
          <div className="mt-4 flex justify-center gap-2">
            <button
              type="button"
              className="rounded-[8px] border border-[#E2E8F0] px-4 py-2 text-[14px]"
              onClick={() => {
                setDraft(profile);
                setEditing(false);
              }}
            >
              {t.cancel}
            </button>
            <button type="button" className="rounded-[8px] bg-[#3B82F6] px-4 py-2 text-[14px] text-white" onClick={() => saveProfile()}>
              {t.save}
            </button>
          </div>
        )}
      </div>

      <article className="surface mt-4 rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-[0_1px_3px_rgba(0,0,0,0.08)]">
        <h2 className="mb-3 text-[16px] font-semibold">{t.info}</h2>
        <div className="grid gap-2 md:grid-cols-2">
          {fields.map((field) => (
            <div key={field.key} className="rounded-xl bg-[#F8FAFC] p-3">
              <p className="text-[12px] text-[#94A3B8]">{field.label}</p>
              {editing ? renderFieldEditor(field) : <p className="text-[14px] font-medium">{profile[field.key]}</p>}
            </div>
          ))}
        </div>
      </article>
    </div>
  );
}
