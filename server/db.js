import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import Database from "better-sqlite3";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
import {
  seedApplications,
  seedChatMembers,
  seedChats,
  seedGrades,
  seedKnowledgeArticles,
  seedKnowledgeCategories,
  seedMessages,
  seedNotifications,
  seedScheduleLessons,
  seedUsers,
} from "./seedData.js";

const dataDir = path.join(__dirname, "data");
const dbFile = path.join(dataDir, "smartcampus.db");

if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const db = new Database(dbFile);
db.pragma("journal_mode = WAL");

function createSchema() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      role TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id TEXT PRIMARY KEY,
      userId TEXT,
      category TEXT NOT NULL,
      read INTEGER NOT NULL DEFAULT 0,
      color TEXT NOT NULL,
      title TEXT DEFAULT '',
      text TEXT DEFAULT '',
      time TEXT DEFAULT '',
      createdBy TEXT DEFAULT 'system'
    );

    CREATE TABLE IF NOT EXISTS applications (
      id TEXT PRIMARY KEY,
      title TEXT,
      titleKey TEXT,
      date TEXT NOT NULL,
      status TEXT NOT NULL,
      statusColor TEXT NOT NULL,
      timeline TEXT NOT NULL,
      comments TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS schedule_lessons (
      id TEXT PRIMARY KEY,
      day INTEGER NOT NULL,
      hour TEXT NOT NULL,
      type TEXT NOT NULL,
      color TEXT NOT NULL,
      lessonDate TEXT DEFAULT '',
      updatedBy TEXT DEFAULT ''
    );

    CREATE TABLE IF NOT EXISTS knowledge_categories (
      tagId TEXT PRIMARY KEY,
      count INTEGER NOT NULL,
      color TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS knowledge_articles (
      id TEXT PRIMARY KEY,
      date TEXT NOT NULL,
      tagId TEXT NOT NULL,
      views TEXT NOT NULL,
      titleKey TEXT NOT NULL,
      bodyKey TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS chats (
      id TEXT PRIMARY KEY,
      time TEXT NOT NULL,
      unread INTEGER NOT NULL DEFAULT 0,
      customName TEXT
    );

    CREATE TABLE IF NOT EXISTS chat_members (
      chatId TEXT NOT NULL,
      userId TEXT NOT NULL,
      PRIMARY KEY (chatId, userId)
    );

    CREATE TABLE IF NOT EXISTS messages (
      id TEXT PRIMARY KEY,
      chatId TEXT NOT NULL,
      text TEXT NOT NULL,
      mine INTEGER NOT NULL DEFAULT 0,
      author TEXT NOT NULL,
      time TEXT NOT NULL,
      createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(chatId) REFERENCES chats(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS grades (
      id TEXT PRIMARY KEY,
      studentId TEXT NOT NULL,
      studentName TEXT NOT NULL,
      lessonId TEXT,
      date TEXT NOT NULL,
      value INTEGER NOT NULL,
      teacherId TEXT NOT NULL,
      createdAt TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS application_actions (
      id TEXT PRIMARY KEY,
      applicationId TEXT NOT NULL,
      actorId TEXT NOT NULL,
      action TEXT NOT NULL,
      comment TEXT DEFAULT '',
      createdAt TEXT DEFAULT CURRENT_TIMESTAMP
    );
  `);
}

function ensureColumn(tableName, columnName, ddl) {
  const columns = db.prepare(`PRAGMA table_info(${tableName})`).all();
  if (columns.some((column) => column.name === columnName)) return;
  db.exec(`ALTER TABLE ${tableName} ADD COLUMN ${ddl}`);
}

function seedTable(tableName, rows, insertFn) {
  const count = db.prepare(`SELECT COUNT(*) as count FROM ${tableName}`).get().count;
  if (count > 0) return;
  const insertMany = db.transaction((items) => {
    for (const item of items) insertFn.run(item);
  });
  insertMany(rows);
}

/** Добавляет демо-пользователей только если их ещё нет. Не перезаписывает бан/пароль/правки админа. */
function upsertUsers() {
  const insertMissing = db.prepare(`
    INSERT OR IGNORE INTO users (id, name, email, role, groupName, course, phone, password, banned, subtitle, faculty, birth, prefsLanguage, prefsNotifications)
    VALUES (@id, @name, @email, @role, @groupName, @course, @phone, @password, @banned, @subtitle, @faculty, @birth, @prefsLanguage, @prefsNotifications)
  `);
  for (const user of seedUsers) insertMissing.run(user);
}

function migrate() {
  ensureColumn("notifications", "userId", "userId TEXT");
  ensureColumn("notifications", "title", "title TEXT DEFAULT ''");
  ensureColumn("notifications", "text", "text TEXT DEFAULT ''");
  ensureColumn("notifications", "time", "time TEXT DEFAULT ''");
  ensureColumn("notifications", "createdBy", "createdBy TEXT DEFAULT 'system'");

  ensureColumn("applications", "userId", "userId TEXT DEFAULT ''");
  ensureColumn("applications", "assignedTo", "assignedTo TEXT DEFAULT 'u_teacher'");
  ensureColumn("applications", "typeKey", "typeKey TEXT DEFAULT ''");
  ensureColumn("applications", "attachmentName", "attachmentName TEXT DEFAULT ''");
  ensureColumn("applications", "attachmentData", "attachmentData TEXT DEFAULT ''");

  ensureColumn("schedule_lessons", "lessonDate", "lessonDate TEXT DEFAULT ''");
  ensureColumn("schedule_lessons", "updatedBy", "updatedBy TEXT DEFAULT ''");
  ensureColumn("schedule_lessons", "title", "title TEXT DEFAULT ''");

  ensureColumn("chats", "isGroup", "isGroup INTEGER DEFAULT 1");
  ensureColumn("chats", "createdBy", "createdBy TEXT DEFAULT ''");

  ensureColumn("messages", "attachmentName", "attachmentName TEXT DEFAULT ''");
  ensureColumn("messages", "attachmentMime", "attachmentMime TEXT DEFAULT ''");
  ensureColumn("messages", "attachmentData", "attachmentData TEXT DEFAULT ''");
  ensureColumn("messages", "senderId", "senderId TEXT DEFAULT ''");

  ensureColumn("users", "groupName", "groupName TEXT DEFAULT ''");
  ensureColumn("users", "course", "course TEXT DEFAULT ''");
  ensureColumn("users", "phone", "phone TEXT DEFAULT ''");
  ensureColumn("users", "password", "password TEXT DEFAULT '123456'");
  ensureColumn("users", "banned", "banned INTEGER DEFAULT 0");
  ensureColumn("users", "subtitle", "subtitle TEXT DEFAULT ''");
  ensureColumn("users", "faculty", "faculty TEXT DEFAULT ''");
  ensureColumn("users", "birth", "birth TEXT DEFAULT ''");
  ensureColumn("users", "prefsLanguage", "prefsLanguage TEXT DEFAULT ''");
  ensureColumn("users", "prefsNotifications", "prefsNotifications TEXT DEFAULT ''");

  db.prepare("UPDATE notifications SET userId = 'u_student' WHERE userId IS NULL OR userId = ''").run();
  db.prepare("UPDATE applications SET userId = 'u_student' WHERE userId IS NULL OR userId = ''").run();
  db.prepare("UPDATE applications SET assignedTo = 'u_teacher' WHERE assignedTo IS NULL OR assignedTo = ''").run();

  const fillProfile = db.prepare(`
    UPDATE users SET
      subtitle = @subtitle,
      faculty = @faculty,
      birth = @birth,
      prefsLanguage = @prefsLanguage,
      prefsNotifications = @prefsNotifications
    WHERE id = @id AND (subtitle IS NULL OR subtitle = '')
  `);
  for (const user of seedUsers) fillProfile.run(user);
}

function seedData() {
  migrate();
  upsertUsers();

  seedTable(
    "notifications",
    seedNotifications,
    db.prepare(
      "INSERT INTO notifications (id, userId, category, read, color, title, text, time, createdBy) VALUES (@id, @userId, @category, @read, @color, @title, @text, @time, @createdBy)",
    ),
  );
  seedTable(
    "applications",
    seedApplications.map((item) => ({ ...item, timeline: JSON.stringify(item.timeline) })),
    db.prepare(
      "INSERT INTO applications (id, userId, assignedTo, typeKey, title, titleKey, date, status, statusColor, timeline, comments, attachmentName, attachmentData) VALUES (@id, @userId, @assignedTo, @typeKey, @title, @titleKey, @date, @status, @statusColor, @timeline, @comments, @attachmentName, @attachmentData)",
    ),
  );
  seedTable(
    "schedule_lessons",
    seedScheduleLessons.map((lesson) => ({ ...lesson, lessonDate: "", updatedBy: "", title: lesson.title ?? "" })),
    db.prepare(
      "INSERT INTO schedule_lessons (id, day, hour, type, color, lessonDate, updatedBy, title) VALUES (@id, @day, @hour, @type, @color, @lessonDate, @updatedBy, @title)",
    ),
  );
  seedTable(
    "knowledge_categories",
    seedKnowledgeCategories,
    db.prepare("INSERT INTO knowledge_categories (tagId, count, color) VALUES (@tagId, @count, @color)"),
  );
  seedTable(
    "knowledge_articles",
    seedKnowledgeArticles,
    db.prepare("INSERT INTO knowledge_articles (id, date, tagId, views, titleKey, bodyKey) VALUES (@id, @date, @tagId, @views, @titleKey, @bodyKey)"),
  );
  seedTable(
    "chats",
    seedChats,
    db.prepare("INSERT INTO chats (id, time, unread, customName, isGroup, createdBy) VALUES (@id, @time, @unread, @customName, @isGroup, @createdBy)"),
  );
  seedTable(
    "chat_members",
    seedChatMembers,
    db.prepare("INSERT OR IGNORE INTO chat_members (chatId, userId) VALUES (@chatId, @userId)"),
  );
  seedTable(
    "messages",
    seedMessages,
    db.prepare(
      "INSERT INTO messages (id, chatId, text, mine, author, time, attachmentName, attachmentMime, attachmentData) VALUES (@id, @chatId, @text, @mine, @author, @time, @attachmentName, @attachmentMime, @attachmentData)",
    ),
  );
  seedTable(
    "grades",
    seedGrades,
    db.prepare("INSERT INTO grades (id, studentId, studentName, lessonId, date, value, teacherId) VALUES (@id, @studentId, @studentName, @lessonId, @date, @value, @teacherId)"),
  );

  const articleCount = db.prepare("SELECT COUNT(*) as c FROM knowledge_articles").get().c;
  if (articleCount < seedKnowledgeArticles.length) {
    const insertKa = db.prepare(
      "INSERT OR IGNORE INTO knowledge_articles (id, date, tagId, views, titleKey, bodyKey) VALUES (@id, @date, @tagId, @views, @titleKey, @bodyKey)",
    );
    for (const ka of seedKnowledgeArticles) insertKa.run(ka);
  }
}

createSchema();
seedData();

export { db, upsertUsers };
