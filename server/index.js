import express from "express";
import cors from "cors";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { db, upsertUsers } from "./db.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const UPLOAD_DIR = path.resolve(__dirname, "data", "uploads");
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const app = express();
const PORT = Number(process.env.PORT || 4000);
const session = { currentUserId: "u_student" };

app.use(cors());
app.use(express.json({ limit: "50mb" }));

const mapApp = (item) => ({
  ...item,
  userId: item.userId ?? "",
  assignedTo: item.assignedTo ?? "",
  typeKey: item.typeKey ?? "",
  attachmentName: item.attachmentName ?? "",
  attachmentData: item.attachmentData ?? "",
  timeline: JSON.parse(item.timeline),
});
const mapMsg = (item, viewerId) => ({
  ...item,
  senderId: item.senderId || "",
  mine: viewerId ? item.senderId === viewerId : Boolean(item.mine),
  attachmentName: item.attachmentName || "",
  attachmentMime: item.attachmentMime || "",
  attachmentData: item.attachmentData || "",
});

const USER_SELECT =
  "id, name, email, role, groupName, course, phone, password, banned, subtitle, faculty, birth, prefsLanguage, prefsNotifications";

const usersAll = db.prepare(`SELECT ${USER_SELECT} FROM users ORDER BY name`);
const userById = db.prepare(`SELECT ${USER_SELECT} FROM users WHERE id = ?`);
const userByEmail = db.prepare(`SELECT ${USER_SELECT} FROM users WHERE lower(email) = lower(?)`);
const userInsert = db.prepare(
  `INSERT INTO users (${USER_SELECT}) VALUES (@id, @name, @email, @role, @groupName, @course, @phone, @password, @banned, @subtitle, @faculty, @birth, @prefsLanguage, @prefsNotifications)`,
);
const userUpdate = db.prepare(
  "UPDATE users SET name = @name, email = @email, role = @role, groupName = @groupName, course = @course, phone = @phone, subtitle = @subtitle, faculty = @faculty, birth = @birth, prefsLanguage = @prefsLanguage, prefsNotifications = @prefsNotifications WHERE id = @id",
);
const userBanUpdate = db.prepare("UPDATE users SET banned = @banned WHERE id = @id");
const userPasswordUpdate = db.prepare("UPDATE users SET password = @password WHERE id = @id");
const userDelete = db.prepare("DELETE FROM users WHERE id = @id");

const mapUser = (row) =>
  row
    ? {
        id: row.id,
        name: row.name,
        email: row.email,
        role: row.role,
        groupName: row.groupName ?? "",
        course: row.course ?? "",
        phone: row.phone ?? "",
        banned: Boolean(row.banned),
        subtitle: row.subtitle ?? "",
        faculty: row.faculty ?? "",
        birth: row.birth ?? "",
        prefsLanguage: row.prefsLanguage ?? "",
        prefsNotifications: row.prefsNotifications ?? "",
      }
    : null;

const pickProfileFields = (row, patch = {}) => ({
  name: patch.name ?? row.name,
  email: patch.email ?? row.email,
  role: patch.role ?? row.role,
  groupName: patch.groupName ?? row.groupName ?? "",
  course: patch.course ?? row.course ?? "",
  phone: patch.phone ?? row.phone ?? "",
  subtitle: patch.subtitle ?? row.subtitle ?? "",
  faculty: patch.faculty ?? row.faculty ?? "",
  birth: patch.birth ?? row.birth ?? "",
  prefsLanguage: patch.prefsLanguage ?? row.prefsLanguage ?? "",
  prefsNotifications: patch.prefsNotifications ?? row.prefsNotifications ?? "",
});

const notifAll = db.prepare(
  "SELECT id, userId, category, read, color, title, text, time, createdBy FROM notifications WHERE (@userId IS NULL OR userId = @userId) ORDER BY rowid DESC",
);
const notifMarkOne = db.prepare("UPDATE notifications SET read = @read WHERE id = @id");
const notifMarkAll = db.prepare("UPDATE notifications SET read = 1 WHERE (@userId IS NULL OR userId = @userId)");
const notifInsert = db.prepare(
  "INSERT INTO notifications (id, userId, category, read, color, title, text, time, createdBy) VALUES (@id, @userId, @category, @read, @color, @title, @text, @time, @createdBy)",
);

const appsAll = db.prepare("SELECT * FROM applications ORDER BY date DESC, id DESC");
const appsByUser = db.prepare("SELECT * FROM applications WHERE userId = @userId ORDER BY date DESC");
const appsForTeacher = db.prepare(
  "SELECT * FROM applications WHERE assignedTo = @teacherId OR (userId != @teacherId AND status = 'pending') ORDER BY date DESC",
);
const appInsert = db.prepare(
  "INSERT INTO applications (id, userId, assignedTo, typeKey, title, titleKey, date, status, statusColor, timeline, comments, attachmentName, attachmentData) VALUES (@id, @userId, @assignedTo, @typeKey, @title, @titleKey, @date, @status, @statusColor, @timeline, @comments, @attachmentName, @attachmentData)",
);
const appStatusUpdate = db.prepare("UPDATE applications SET status = @status, statusColor = @statusColor, comments = @comments WHERE id = @id");
const appActionInsert = db.prepare(
  "INSERT INTO application_actions (id, applicationId, actorId, action, comment) VALUES (@id, @applicationId, @actorId, @action, @comment)",
);

const scheduleAll = db.prepare(
  "SELECT id, day, hour, type, color, lessonDate, updatedBy, title FROM schedule_lessons ORDER BY hour, day",
);
const scheduleInsert = db.prepare(
  "INSERT INTO schedule_lessons (id, day, hour, type, color, lessonDate, updatedBy, title) VALUES (@id, @day, @hour, @type, @color, @lessonDate, @updatedBy, @title)",
);
const scheduleUpdate = db.prepare(
  "UPDATE schedule_lessons SET day = COALESCE(@day, day), hour = COALESCE(@hour, hour), type = COALESCE(@type, type), color = COALESCE(@color, color), lessonDate = COALESCE(@lessonDate, lessonDate), updatedBy = COALESCE(@updatedBy, updatedBy), title = COALESCE(@title, title) WHERE id = @id",
);

const categoriesAll = db.prepare(`
  SELECT kc.tagId, kc.color, COUNT(ka.id) as count
  FROM knowledge_categories kc
  LEFT JOIN knowledge_articles ka ON ka.tagId = kc.tagId
  GROUP BY kc.tagId
  ORDER BY kc.tagId
`);
const knowledgeAll = db.prepare("SELECT id, date, tagId, views, titleKey, bodyKey FROM knowledge_articles ORDER BY id");

const gradesAll = db.prepare(
  "SELECT id, studentId, studentName, lessonId, date, value, teacherId, createdAt FROM grades WHERE (@studentId = '' OR studentId = @studentId) AND (@date = '' OR date = @date) ORDER BY createdAt DESC",
);
const gradeInsert = db.prepare(
  "INSERT INTO grades (id, studentId, studentName, lessonId, date, value, teacherId) VALUES (@id, @studentId, @studentName, @lessonId, @date, @value, @teacherId)",
);

const chatsForUser = db.prepare(`
  SELECT c.id, c.time, c.unread, c.customName, c.isGroup, c.createdBy,
    (SELECT COUNT(*) FROM chat_members cm WHERE cm.chatId = c.id) as memberCount
  FROM chats c
  INNER JOIN chat_members m ON m.chatId = c.id AND m.userId = @userId
  ORDER BY c.rowid DESC
`);
const chatById = db.prepare("SELECT id FROM chats WHERE id = ?");
const chatInsert = db.prepare("INSERT INTO chats (id, time, unread, customName, isGroup, createdBy) VALUES (@id, @time, @unread, @customName, @isGroup, @createdBy)");
const chatMemberInsert = db.prepare("INSERT OR IGNORE INTO chat_members (chatId, userId) VALUES (@chatId, @userId)");
const chatMembers = db.prepare(`
  SELECT u.id, u.name, u.email, u.role FROM chat_members cm
  JOIN users u ON u.id = cm.userId
  WHERE cm.chatId = ?
`);
const chatMemberCount = db.prepare("SELECT COUNT(*) as c FROM chat_members WHERE chatId = ?");

const messagesByChat = db.prepare(
  "SELECT id, chatId, text, mine, author, time, senderId, attachmentName, attachmentMime, attachmentData FROM messages WHERE chatId = ? ORDER BY COALESCE(createdAt, '') ASC, rowid ASC",
);
const messageInsert = db.prepare(
  "INSERT INTO messages (id, chatId, text, mine, author, time, senderId, attachmentName, attachmentMime, attachmentData) VALUES (@id, @chatId, @text, @mine, @author, @time, @senderId, @attachmentName, @attachmentMime, @attachmentData)",
);

function defaultAssignee(creatorRole) {
  if (creatorRole === "teacher") return "u_admin";
  return "u_teacher";
}

function notifyUser(userId, title, text, category = "system", createdBy = "system") {
  notifInsert.run({
    id: `n_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    userId,
    category,
    read: 0,
    color: "bg-[#EFF6FF] text-[#3B82F6]",
    title,
    text,
    time: "только что",
    createdBy,
  });
}

function notifyChatMembers(chatId, senderId, authorName, preview) {
  const members = chatMembers.all(chatId);
  for (const member of members) {
    if (member.id === senderId) continue;
    notifyUser(member.id, `Новое сообщение в чате`, `${authorName}: ${preview.slice(0, 80)}`, "system", senderId);
  }
}

app.get("/api/health", (_req, res) => {
  res.json({
    ok: true,
    version: 2,
    service: "smartcampus-backend",
    features: [
      "files",
      "schedule-post",
      "chats-dm",
      "chats-members",
      "message-senderId",
      "admin-users",
    ],
  });
});

function ensureUser(id) {
  upsertUsers();
  return userById.get(id) ?? null;
}

app.post("/api/files", (req, res) => {
  const { name, data, mime } = req.body ?? {};
  if (!name || !data) {
    res.status(400).json({ error: "name and data required" });
    return;
  }
  const b64 = String(data).includes(",") ? String(data).split(",")[1] : String(data);
  const buf = Buffer.from(b64, "base64");
  if (buf.length > 8 * 1024 * 1024) {
    res.status(413).json({ error: "file too large" });
    return;
  }
  const safeName = String(name).replace(/[^a-zA-Z0-9._-]/g, "_");
  const filename = `f_${Date.now()}_${Math.random().toString(36).slice(2, 8)}_${safeName}`;
  fs.writeFileSync(path.join(UPLOAD_DIR, filename), buf);
  res.status(201).json({ url: `/api/files/${filename}`, name: safeName, mime: mime || "application/octet-stream" });
});

app.get("/api/files/:filename", (req, res) => {
  const filePath = path.join(UPLOAD_DIR, req.params.filename);
  if (!fs.existsSync(filePath)) {
    res.status(404).json({ error: "not found" });
    return;
  }
  res.sendFile(filePath);
});

app.post("/api/session/login", (req, res) => {
  upsertUsers();
  const { email, name, role, password } = req.body ?? {};
  if (!email) {
    res.status(400).json({ error: "email required" });
    return;
  }
  let row = userByEmail.get(email);
  if (!row) {
    const nextRole = role ?? "student";
    const isStudent = nextRole === "student";
    userInsert.run({
      id: `u_${Date.now()}`,
      name: name ?? email.split("@")[0],
      email,
      role: nextRole,
      groupName: isStudent ? "КВТп-24-1" : "Кафедра программной инженерии",
      course: isStudent ? "1 курс" : "Преподаватель",
      phone: isStudent ? "+7 777 100 10 10" : "+7 777 200 20 20",
      password: password ?? "123456",
      banned: 0,
      subtitle: isStudent ? "1 курс, Факультет информационных технологий" : "Преподаватель, кафедра программной инженерии",
      faculty: "Факультет информационных технологий",
      birth: isStudent ? "01.09.2005" : "12.04.1987",
      prefsLanguage: "Русский",
      prefsNotifications: "Email, Push",
    });
    row = userByEmail.get(email);
  }
  if (row.banned) {
    res.status(403).json({ error: "account_banned", message: "Аккаунт заблокирован администратором" });
    return;
  }
  if (password && row.password && row.password !== password) {
    res.status(401).json({ error: "wrong_password" });
    return;
  }
  session.currentUserId = row.id;
  res.json({ user: mapUser(row) });
});

app.get("/api/session/me", (_req, res) => {
  const user = userById.get(session.currentUserId) ?? null;
  res.json({ currentUser: user });
});

app.get("/api/users", (_req, res) => {
  res.json(usersAll.all().map(mapUser));
});

app.get("/api/users/:id", (req, res) => {
  const existing = ensureUser(req.params.id);
  if (!existing) {
    res.status(404).json({ error: "user_not_found", id: req.params.id });
    return;
  }
  res.json(mapUser(existing));
});

app.patch("/api/users/:id", (req, res) => {
  const p = req.body ?? {};
  const existing = ensureUser(req.params.id);
  if (!existing) {
    res.status(404).json({ error: "user_not_found", id: req.params.id });
    return;
  }
  userUpdate.run({ id: req.params.id, ...pickProfileFields(existing, p) });
  res.json({ ok: true, user: mapUser(userById.get(req.params.id)) });
});

app.patch("/api/users/:id/role", (req, res) => {
  const role = req.body?.role;
  if (!role) {
    res.status(400).json({ error: "role required" });
    return;
  }
  const existing = ensureUser(req.params.id);
  if (!existing) {
    res.status(404).json({ error: "user_not_found", id: req.params.id });
    return;
  }
  userUpdate.run({ id: req.params.id, ...pickProfileFields(existing, { role }) });
  res.json({ ok: true });
});

app.patch("/api/users/:id/ban", (req, res) => {
  const existing = ensureUser(req.params.id);
  if (!existing) {
    res.status(404).json({ error: "user_not_found", id: req.params.id });
    return;
  }
  const banned = req.body?.banned === undefined ? true : Boolean(req.body.banned);
  userBanUpdate.run({ id: req.params.id, banned: banned ? 1 : 0 });
  res.json({ ok: true, user: mapUser(userById.get(req.params.id)) });
});

app.post("/api/users/:id/reset-password", (req, res) => {
  const existing = ensureUser(req.params.id);
  if (!existing) {
    res.status(404).json({ error: "user_not_found", id: req.params.id });
    return;
  }
  const password = req.body?.password;
  if (!password || String(password).length < 4) {
    res.status(400).json({ error: "password min 4 chars" });
    return;
  }
  userPasswordUpdate.run({ id: req.params.id, password: String(password) });
  res.json({ ok: true });
});

app.delete("/api/users/:id", (req, res) => {
  const id = req.params.id;
  if (id === session.currentUserId) {
    res.status(400).json({ error: "cannot_delete_self" });
    return;
  }
  const existing = ensureUser(id);
  if (!existing) {
    res.status(404).json({ error: "user_not_found", id });
    return;
  }
  db.prepare("DELETE FROM chat_members WHERE userId = ?").run(id);
  userDelete.run({ id });
  res.json({ ok: true });
});

app.get("/api/notifications", (req, res) => {
  const userId = typeof req.query.userId === "string" ? req.query.userId : null;
  const rows = notifAll.all({ userId }).map((item) => ({ ...item, read: Boolean(item.read) }));
  res.json(rows);
});

app.post("/api/notifications", (req, res) => {
  const payload = req.body ?? {};
  if (!payload.title || !payload.text || !payload.category) {
    res.status(400).json({ error: "title, text, category required" });
    return;
  }
  const id = `n_${Date.now()}`;
  notifInsert.run({
    id,
    userId: payload.userId ?? null,
    category: payload.category,
    read: 0,
    color: payload.color ?? "bg-[#EFF6FF] text-[#3B82F6]",
    title: payload.title,
    text: payload.text,
    time: "только что",
    createdBy: payload.createdBy ?? "system",
  });
  res.status(201).json({ ok: true, id });
});

app.patch("/api/notifications/:id/read", (req, res) => {
  const nextRead = req.body?.read === undefined ? true : Boolean(req.body.read);
  notifMarkOne.run({ id: req.params.id, read: nextRead ? 1 : 0 });
  res.json({ ok: true });
});

app.patch("/api/notifications/read-all", (req, res) => {
  notifMarkAll.run({ userId: req.body?.userId ?? null });
  res.json({ ok: true });
});

app.get("/api/applications", (req, res) => {
  const userId = typeof req.query.userId === "string" ? req.query.userId : "";
  const role = typeof req.query.role === "string" ? req.query.role : "";
  const withFiles = req.query.withFiles === "1";
  let rows;
  if (role === "admin") rows = appsAll.all();
  else if (role === "teacher" && userId) rows = appsForTeacher.all({ teacherId: userId });
  else if (userId) rows = appsByUser.all({ userId });
  else rows = appsAll.all();
  res.json(
    rows.map((row) => {
      const mapped = mapApp(row);
      if (!withFiles && mapped.attachmentData && !mapped.attachmentData.startsWith("data:")) {
        return { ...mapped, attachmentData: mapped.attachmentData };
      }
      if (!withFiles && mapped.attachmentData?.startsWith("data:")) {
        return { ...mapped, attachmentData: "" };
      }
      return mapped;
    }),
  );
});

app.get("/api/applications/:id", (req, res) => {
  const row = db.prepare("SELECT * FROM applications WHERE id = ?").get(req.params.id);
  if (!row) {
    res.status(404).json({ error: "not found" });
    return;
  }
  res.json(mapApp(row));
});

app.post("/api/applications", (req, res) => {
  const payload = req.body ?? {};
  if (!payload.id || !payload.date || !payload.status || !payload.statusColor || !Array.isArray(payload.timeline)) {
    res.status(400).json({ error: "Invalid application payload" });
    return;
  }
  const creator = userById.get(payload.userId) ?? { role: "student" };
  const assignedTo = payload.assignedTo ?? defaultAssignee(creator.role);
  appInsert.run({
    id: payload.id,
    userId: payload.userId ?? "",
    assignedTo,
    typeKey: payload.typeKey ?? "",
    title: payload.title ?? null,
    titleKey: payload.titleKey ?? null,
    date: payload.date,
    status: payload.status,
    statusColor: payload.statusColor,
    timeline: JSON.stringify(payload.timeline),
    comments: payload.comments ?? "",
    attachmentName: payload.attachmentName ?? "",
    attachmentData: payload.attachmentData ?? "",
  });
  notifyUser(assignedTo, "Новая заявка", payload.title ?? "Поступила заявка на рассмотрение", "important", payload.userId);
  res.status(201).json({ ok: true });
});

app.post("/api/applications/:id/decision", (req, res) => {
  const { status, actorId, comment } = req.body ?? {};
  if (!status || !actorId) {
    res.status(400).json({ error: "status and actorId required" });
    return;
  }
  const appRow = db.prepare("SELECT * FROM applications WHERE id = ?").get(req.params.id);
  if (!appRow) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  const statusColor =
    status === "approved"
      ? "bg-[#F0FDF4] text-[#22C55E]"
      : status === "rejected"
        ? "bg-[#FEF2F2] text-[#EF4444]"
        : "bg-[#FFF7ED] text-[#F97316]";
  appStatusUpdate.run({ id: req.params.id, status, statusColor, comments: comment ?? "" });
  appActionInsert.run({
    id: `aa_${Date.now()}`,
    applicationId: req.params.id,
    actorId,
    action: status,
    comment: comment ?? "",
  });
  if (appRow.userId) {
    notifyUser(
      appRow.userId,
      status === "approved" ? "Заявка одобрена" : "Заявка отклонена",
      comment ?? `Статус заявки: ${status}`,
      "important",
      actorId,
    );
  }
  res.json({ ok: true });
});

app.get("/api/schedule", (_req, res) => {
  res.json(scheduleAll.all());
});

app.post("/api/schedule", (req, res) => {
  const payload = req.body ?? {};
  if (!payload.id || payload.day === undefined || !payload.hour || !payload.type) {
    res.status(400).json({ error: "id, day, hour, type required" });
    return;
  }
  try {
    scheduleInsert.run({
      id: payload.id,
      day: payload.day,
      hour: payload.hour,
      type: payload.type,
      color: payload.color ?? "bg-[#EDE9FE]",
      lessonDate: payload.lessonDate ?? "",
      updatedBy: payload.updatedBy ?? "",
      title: payload.title ?? "",
    });
    res.status(201).json({ ok: true });
  } catch (e) {
    res.status(409).json({ error: "lesson exists" });
  }
});

app.patch("/api/schedule/:id", (req, res) => {
  const payload = req.body ?? {};
  scheduleUpdate.run({
    id: req.params.id,
    day: payload.day ?? null,
    hour: payload.hour ?? null,
    type: payload.type ?? null,
    color: payload.color ?? null,
    lessonDate: payload.lessonDate ?? null,
    updatedBy: payload.updatedBy ?? null,
    title: payload.title ?? null,
  });
  res.json({ ok: true });
});

app.get("/api/grades", (req, res) => {
  const studentId = typeof req.query.studentId === "string" ? req.query.studentId : "";
  const date = typeof req.query.date === "string" ? req.query.date : "";
  res.json(gradesAll.all({ studentId, date }));
});

app.post("/api/grades", (req, res) => {
  const payload = req.body ?? {};
  if (!payload.id || !payload.studentId || !payload.studentName || !payload.date || !payload.teacherId) {
    res.status(400).json({ error: "Invalid grade payload" });
    return;
  }
  gradeInsert.run({
    id: payload.id,
    studentId: payload.studentId,
    studentName: payload.studentName,
    lessonId: payload.lessonId ?? null,
    date: payload.date,
    value: Number(payload.value ?? 0),
    teacherId: payload.teacherId,
  });
  notifyUser(payload.studentId, "Оценка выставлена", `Вам выставлена оценка: ${payload.value}`, "system", payload.teacherId);
  res.status(201).json({ ok: true });
});

app.get("/api/knowledge/categories", (_req, res) => {
  res.json(categoriesAll.all());
});

app.get("/api/knowledge/articles", (_req, res) => {
  res.json(knowledgeAll.all());
});

app.post("/api/chats/dm", (req, res) => {
  const { userId, otherUserId } = req.body ?? {};
  if (!userId || !otherUserId) {
    res.status(400).json({ error: "userId and otherUserId required" });
    return;
  }
  const existing = db
    .prepare(
      `
    SELECT c.id FROM chats c
    WHERE c.isGroup = 0 AND EXISTS (SELECT 1 FROM chat_members m1 WHERE m1.chatId = c.id AND m1.userId = @userId)
    AND EXISTS (SELECT 1 FROM chat_members m2 WHERE m2.chatId = c.id AND m2.userId = @otherUserId)
  `,
    )
    .get({ userId, otherUserId });
  if (existing) {
    res.json({ id: existing.id, existing: true });
    return;
  }
  const id = `dm_${Date.now()}`;
  chatInsert.run({ id, time: "сейчас", unread: 0, customName: null, isGroup: 0, createdBy: userId });
  chatMemberInsert.run({ chatId: id, userId });
  chatMemberInsert.run({ chatId: id, userId: otherUserId });
  res.status(201).json({ id, existing: false });
});

app.get("/api/chats", (req, res) => {
  const userId = typeof req.query.userId === "string" ? req.query.userId : session.currentUserId;
  if (!userId) {
    res.json([]);
    return;
  }
  const peerNameStmt = db.prepare(`
    SELECT u.name FROM chat_members cm
    JOIN users u ON u.id = cm.userId
    WHERE cm.chatId = ? AND cm.userId != ?
    LIMIT 1
  `);
  const rows = chatsForUser.all({ userId }).map((c) => {
    let peerName = null;
    if (!c.isGroup && c.memberCount === 2) {
      peerName = peerNameStmt.get(c.id, userId)?.name ?? null;
    }
    return {
      id: c.id,
      time: c.time,
      unread: c.unread,
      customName: c.customName,
      isGroup: Boolean(c.isGroup),
      memberCount: c.memberCount,
      peerName,
    };
  });
  res.json(rows);
});

app.post("/api/chats", (req, res) => {
  const payload = req.body ?? {};
  if (!payload.id || !payload.time || !payload.createdBy) {
    res.status(400).json({ error: "Invalid chat payload" });
    return;
  }
  chatInsert.run({
    id: payload.id,
    time: payload.time,
    unread: payload.unread ?? 0,
    customName: payload.customName ?? null,
    isGroup: payload.isGroup ? 1 : 0,
    createdBy: payload.createdBy,
  });
  const members = payload.memberIds ?? [payload.createdBy];
  for (const uid of members) chatMemberInsert.run({ chatId: payload.id, userId: uid });
  res.status(201).json({ ok: true });
});

app.get("/api/chats/:id/members", (req, res) => {
  res.json(chatMembers.all(req.params.id));
});

app.post("/api/chats/:id/members", (req, res) => {
  const { userId, createdBy, chatName } = req.body ?? {};
  if (!userId) {
    res.status(400).json({ error: "userId required" });
    return;
  }
  const chatId = req.params.id;
  if (!chatById.get(chatId)) {
    chatInsert.run({
      id: chatId,
      time: "сейчас",
      unread: 0,
      customName: chatName ?? "Группа",
      isGroup: 1,
      createdBy: createdBy ?? userId,
    });
    if (createdBy) chatMemberInsert.run({ chatId, userId: createdBy });
  }
  chatMemberInsert.run({ chatId, userId });
  res.json({ ok: true, memberCount: chatMemberCount.get(chatId).c });
});

app.post("/api/chats/:id/read", (req, res) => {
  db.prepare("UPDATE chats SET unread = 0 WHERE id = ?").run(req.params.id);
  res.json({ ok: true });
});

app.get("/api/chats/:id/messages", (req, res) => {
  const chatId = req.params.id;
  const viewerId = typeof req.query.viewerId === "string" ? req.query.viewerId : "";
  if (!chatById.get(chatId)) {
    res.json([]);
    return;
  }
  res.json(messagesByChat.all(chatId).map((row) => mapMsg(row, viewerId)));
});

app.post("/api/chats/:id/messages", (req, res) => {
  const { id } = req.params;
  const payload = req.body ?? {};
  const exists = chatById.get(id);
  if (!exists) {
    res.status(404).json({ error: "Chat not found" });
    return;
  }
  if (!payload.id || !payload.author || !payload.time) {
    res.status(400).json({ error: "Invalid message payload" });
    return;
  }
  const senderId = payload.senderId ?? "";
  messageInsert.run({
    id: payload.id,
    chatId: id,
    text: payload.text ?? "",
    mine: 0,
    author: payload.author,
    time: payload.time,
    senderId,
    attachmentName: payload.attachmentName ?? "",
    attachmentMime: payload.attachmentMime ?? "",
    attachmentData: payload.attachmentData ?? "",
  });
  const preview = payload.attachmentName ? `📎 ${payload.attachmentName}` : payload.text ?? "";
  if (payload.senderId) notifyChatMembers(id, payload.senderId, payload.author, preview);
  res.status(201).json({ ok: true });
});

app.use("/api", (_req, res) => {
  res.status(404).json({ error: "unknown_api_route", hint: "Restart backend: npm run server" });
});

app.listen(PORT, () => {
  console.log(`SmartCampus backend v2 on http://localhost:${PORT}`);
  console.log(`Health: http://localhost:${PORT}/api/health`);
  console.log(`Admin: PATCH /api/users/:id, /ban, POST /reset-password, DELETE`);
});
