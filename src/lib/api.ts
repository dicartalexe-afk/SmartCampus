import type { AdminUser, AppItem, NotificationItem, SessionUser, UserRole } from "../types";
import type { KnowledgeArticle, KnowledgeTagId } from "../data/mockData";

export const API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? "http://localhost:4000/api";
export const API_ORIGIN = API_BASE.replace(/\/api\/?$/, "");

export type ChatItem = {
  id: string;
  time: string;
  unread: number;
  customName?: string | null;
  isGroup?: boolean;
  memberCount?: number;
  peerName?: string | null;
};
export type MessageItem = {
  id: string;
  chatId: string;
  text: string;
  mine: boolean;
  author: string;
  senderId?: string;
  time: string;
  attachmentName?: string;
  attachmentMime?: string;
  attachmentData?: string;
};
type ScheduleLesson = {
  id: string;
  day: number;
  hour: string;
  type: "lecture" | "practice";
  color: string;
  lessonDate?: string;
  updatedBy?: string;
  title?: string;
};
type KnowledgeCategory = { tagId: KnowledgeTagId; count: number; color: string };
type KnowledgeArticleApi = KnowledgeArticle;
export type GradeItem = { id: string; studentId: string; studentName: string; lessonId?: string; date: string; value: number; teacherId: string; createdAt?: string };
type SessionState = { currentUser: SessionUser | null };

export class ApiError extends Error {
  status: number;
  body: unknown;
  constructor(status: number, body: unknown) {
    super(`API ${status}`);
    this.status = status;
    this.body = body;
  }
}

const REQUEST_TIMEOUT_MS = 8000;

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
      ...init,
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timeout);
  }
  let body: unknown = null;
  try {
    body = await res.json();
  } catch {
    body = null;
  }
  if (!res.ok) {
    throw new ApiError(res.status, body);
  }
  return body as T;
}

export const api = {
  health: () =>
    request<{ ok: boolean; version?: number; features?: string[]; service?: string }>("/health"),
  login: (payload: { email: string; name?: string; role?: UserRole; password?: string }) =>
    request<{ user: SessionUser }>("/session/login", { method: "POST", body: JSON.stringify(payload) }),
  getSession: () => request<SessionState>("/session/me"),
  getUsers: () => request<AdminUser[]>("/users"),
  getUser: (id: string) => request<AdminUser>(`/users/${id}`),
  updateUser: (id: string, payload: Partial<AdminUser>) =>
    request<{ ok: true; user: AdminUser }>(`/users/${id}`, { method: "PATCH", body: JSON.stringify(payload) }),
  updateUserRole: (id: string, role: UserRole) => request<{ ok: true }>(`/users/${id}/role`, { method: "PATCH", body: JSON.stringify({ role }) }),
  banUser: (id: string, banned: boolean) =>
    request<{ ok: true; user: AdminUser }>(`/users/${id}/ban`, { method: "PATCH", body: JSON.stringify({ banned }) }),
  resetUserPassword: (id: string, password: string) =>
    request<{ ok: true }>(`/users/${id}/reset-password`, { method: "POST", body: JSON.stringify({ password }) }),
  deleteUser: (id: string) => request<{ ok: true }>(`/users/${id}`, { method: "DELETE" }),
  getNotifications: (userId?: string) => request<NotificationItem[]>(`/notifications${userId ? `?userId=${encodeURIComponent(userId)}` : ""}`),
  createNotification: (payload: { title: string; text: string; category: string; userId?: string | null; color?: string; createdBy?: string }) =>
    request<{ ok: true; id: string }>("/notifications", { method: "POST", body: JSON.stringify(payload) }),
  toggleNotificationRead: (id: string, read: boolean) => request<{ ok: true }>(`/notifications/${id}/read`, { method: "PATCH", body: JSON.stringify({ read }) }),
  markAllNotificationsRead: (userId?: string) => request<{ ok: true }>("/notifications/read-all", { method: "PATCH", body: JSON.stringify({ userId }) }),
  getApplications: (userId?: string, role?: UserRole) => {
    const q = new URLSearchParams();
    if (userId) q.set("userId", userId);
    if (role) q.set("role", role);
    const qs = q.toString();
    return request<AppItem[]>(`/applications${qs ? `?${qs}` : ""}`);
  },
  getApplication: (id: string) => request<AppItem>(`/applications/${id}`),
  createApplication: (item: AppItem) => request<{ ok: true }>("/applications", { method: "POST", body: JSON.stringify(item) }),
  decideApplication: (id: string, payload: { status: "approved" | "rejected"; actorId: string; comment?: string }) =>
    request<{ ok: true }>(`/applications/${id}/decision`, { method: "POST", body: JSON.stringify(payload) }),
  uploadFile: (payload: { name: string; data: string; mime: string }) =>
    request<{ url: string; name: string; mime: string }>("/files", { method: "POST", body: JSON.stringify(payload) }),
  getSchedule: () => request<ScheduleLesson[]>("/schedule"),
  createScheduleLesson: (lesson: ScheduleLesson) => request<{ ok: true }>("/schedule", { method: "POST", body: JSON.stringify(lesson) }),
  updateScheduleLesson: (id: string, payload: Partial<ScheduleLesson>) => request<{ ok: true }>(`/schedule/${id}`, { method: "PATCH", body: JSON.stringify(payload) }),
  getGrades: (studentId?: string, date?: string) =>
    request<GradeItem[]>(`/grades?${new URLSearchParams({ ...(studentId ? { studentId } : {}), ...(date ? { date } : {}) }).toString()}`),
  createGrade: (grade: GradeItem) => request<{ ok: true }>("/grades", { method: "POST", body: JSON.stringify(grade) }),
  getKnowledgeCategories: () => request<KnowledgeCategory[]>("/knowledge/categories"),
  getKnowledgeArticles: () => request<KnowledgeArticleApi[]>("/knowledge/articles"),
  getChats: (userId: string) => request<ChatItem[]>(`/chats?userId=${encodeURIComponent(userId)}`),
  createChat: (chat: ChatItem & { createdBy: string; isGroup: boolean; memberIds: string[] }) =>
    request<{ ok: true }>("/chats", { method: "POST", body: JSON.stringify(chat) }),
  createDm: async (userId: string, otherUserId: string) => {
    try {
      return await request<{ id: string; existing: boolean }>("/chats/dm", {
        method: "POST",
        body: JSON.stringify({ userId, otherUserId }),
      });
    } catch {
      const id = `dm_${Date.now()}`;
      await request<{ ok: true }>("/chats", {
        method: "POST",
        body: JSON.stringify({
          id,
          time: "сейчас",
          unread: 0,
          customName: null,
          isGroup: false,
          createdBy: userId,
          memberIds: [userId, otherUserId],
        }),
      });
      return { id, existing: false };
    }
  },
  getChatMembers: (chatId: string) => request<SessionUser[]>(`/chats/${chatId}/members`),
  addChatMember: (chatId: string, userId: string, meta?: { createdBy?: string; chatName?: string }) =>
    request<{ ok: true; memberCount: number }>(`/chats/${chatId}/members`, {
      method: "POST",
      body: JSON.stringify({ userId, createdBy: meta?.createdBy, chatName: meta?.chatName }),
    }),
  markChatRead: (id: string) => request<{ ok: true }>(`/chats/${id}/read`, { method: "POST" }),
  getMessages: (chatId: string, viewerId?: string) =>
    request<MessageItem[]>(`/chats/${chatId}/messages${viewerId ? `?viewerId=${encodeURIComponent(viewerId)}` : ""}`),
  createMessage: (chatId: string, message: MessageItem & { senderId?: string }) =>
    request<{ ok: true }>(`/chats/${chatId}/messages`, { method: "POST", body: JSON.stringify(message) }),
};

export type { ScheduleLesson, KnowledgeCategory, KnowledgeArticleApi };
