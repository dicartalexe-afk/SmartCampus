import { useEffect, useMemo, useRef, useState } from "react";
import { Download, Inbox, Paperclip, Plus, Search, Send, UserPlus, Users } from "lucide-react";
import { Modal } from "../components/Modal";
import { useAppContext } from "../context/AppContext";
import { chatPreset, chatsUi } from "../i18n/catalog";
import { createId } from "../lib/id";
import { api, type ChatItem, type MessageItem } from "../lib/api";
import { downloadDataUrl, isImageAttachment, resolveFileUrl, uploadFileToServer } from "../lib/attachments";
import type { SessionUser } from "../types";

type Props = {
  showToast: (text: string, type?: "success" | "error" | "info") => void;
};

type Chat = ChatItem & { customName?: string | null };

function AttachmentBlock({ msg, mine }: { msg: MessageItem; mine: boolean }) {
  if (!msg.attachmentName) return null;
  const img =
    msg.attachmentData &&
    (isImageAttachment(msg.attachmentMime, msg.attachmentData) || /\.(jpg|jpeg|png|gif|webp)$/i.test(msg.attachmentName ?? ""));
  return (
    <div className={`mt-2 rounded-lg border p-2 ${mine ? "border-blue-300 bg-blue-500/20" : "border-[#E2E8F0] bg-white"}`}>
      {img && msg.attachmentData ? (
        <img src={resolveFileUrl(msg.attachmentData)} alt={msg.attachmentName} className="max-h-40 rounded-md" />
      ) : null}
      <button
        type="button"
        disabled={!msg.attachmentData}
        onClick={() => msg.attachmentData && downloadDataUrl(msg.attachmentData, msg.attachmentName!)}
        className={`mt-2 inline-flex items-center gap-1 text-[12px] font-medium disabled:opacity-50 ${mine ? "text-blue-100" : "text-[#3B82F6]"}`}
      >
        <Download className="h-3.5 w-3.5" />
        {msg.attachmentData ? msg.attachmentName : `${msg.attachmentName} (нет данных)`}
      </button>
    </div>
  );
}

export function ChatsPage({ showToast }: Props) {
  const { language, sessionUser } = useAppContext();
  const t = chatsUi[language];
  const uid = sessionUser?.id ?? "";
  const [chats, setChats] = useState<Chat[]>([]);
  const [messages, setMessages] = useState<MessageItem[]>([]);
  const [activeChatId, setActiveChatId] = useState("");
  const [query, setQuery] = useState("");
  const [text, setText] = useState("");
  const [newGroupModal, setNewGroupModal] = useState(false);
  const [dmModal, setDmModal] = useState(false);
  const [membersModal, setMembersModal] = useState(false);
  const [addMemberModal, setAddMemberModal] = useState(false);
  const [newChatName, setNewChatName] = useState("");
  const [allUsers, setAllUsers] = useState<SessionUser[]>([]);
  const [members, setMembers] = useState<SessionUser[]>([]);
  const [pickUserId, setPickUserId] = useState("");
  const [chatTitles, setChatTitles] = useState<Record<string, string>>({});
  const fileInputRef = useRef<HTMLInputElement>(null);

  const reloadChats = async () => {
    if (!uid) return [];
    try {
      const rows = await api.getChats(uid);
      setChats(rows);
      return rows;
    } catch {
      return [];
    }
  };

  useEffect(() => {
    reloadChats().then((rows) => {
      if (rows.length) setActiveChatId((prev) => prev || rows[0].id);
    });
    api.getUsers().then(setAllUsers).catch(() => undefined);
  }, [uid]);

  useEffect(() => {
    if (!activeChatId || !sessionUser?.id) return;
    const loadMembers = () => {
      api
        .getChatMembers(activeChatId)
        .then((m) => {
          setMembers(m);
          if (m.length === 2) {
            const other = m.find((x) => x.id !== sessionUser.id);
            if (other) setChatTitles((prev) => ({ ...prev, [activeChatId]: other.name }));
          }
        })
        .catch(() => setMembers([]));
    };
    const loadMessages = () => {
      api
        .getMessages(activeChatId, sessionUser.id)
        .then((rows) => {
          setMessages((prev) => {
            if (prev.length === rows.length && prev.every((m, i) => m.id === rows[i]?.id)) return prev;
            return rows;
          });
        })
        .catch(() => undefined);
    };
    loadMembers();
    loadMessages();
    const timer = setInterval(() => {
      loadMessages();
      reloadChats();
    }, 2500);
    return () => clearInterval(timer);
  }, [activeChatId, sessionUser?.id]);

  const chatLabel = (c: Chat) => {
    if (c.customName) return c.customName;
    if (c.peerName) return c.peerName;
    if (chatTitles[c.id]) return chatTitles[c.id];
    const preset = chatPreset(c.id, language);
    if (preset?.name) return preset.name;
    return c.isGroup ? "Групповой чат" : "Личные сообщения";
  };

  const isGroupChat = (c: Chat) => {
    if (c.isGroup === false) return false;
    if (c.customName) return true;
    if (c.id === "c1") return true;
    return Boolean(c.isGroup) || (c.memberCount ?? 0) > 2;
  };

  const chatSubtitle = (c: Chat) => {
    if (!isGroupChat(c)) {
      const name = c.peerName || chatTitles[c.id];
      return name ? `ЛС · ${name}` : "Личные сообщения";
    }
    if (c.customName) return t.newChatCreated;
    const preset = chatPreset(c.id, language);
    if (preset?.message) return preset.message;
    return t.members(c.memberCount ?? 0);
  };

  const filteredChats = useMemo(
    () => chats.filter((c) => chatLabel(c).toLowerCase().includes(query.toLowerCase())),
    [chats, query, language, members],
  );

  const activeChat = chats.find((c) => c.id === activeChatId) ?? chats[0];
  const activeMessages = messages.filter((m) => m.chatId === activeChat?.id);

  const sendMessage = async (payload: Partial<MessageItem> & { text: string }) => {
    if (!activeChat || !sessionUser) return;
    const message: MessageItem = {
      id: createId(),
      chatId: activeChat.id,
      text: payload.text,
      mine: true,
      author: sessionUser.name,
      time: t.now,
      attachmentName: payload.attachmentName,
      attachmentMime: payload.attachmentMime,
      attachmentData: payload.attachmentData,
    };
    setMessages((prev) => [...prev, message]);
    await api.createMessage(activeChat.id, { ...message, senderId: sessionUser.id }).catch(() => undefined);
  };

  const send = () => {
    if (!text.trim()) return;
    sendMessage({ text: text.trim() });
    setText("");
  };

  const onPickFiles = async (list: FileList | null) => {
    if (!list?.length || !activeChat) return;
    try {
      for (let i = 0; i < list.length; i += 1) {
        const f = list.item(i);
        if (!f) continue;
        const up = await uploadFileToServer(f);
        await sendMessage({
          text: up.name,
          attachmentName: up.name,
          attachmentMime: up.mime,
          attachmentData: up.url,
        });
      }
      showToast(list.length > 1 ? t.attachMany(list.length) : t.attachOne, "success");
    } catch {
      showToast("Файл слишком большой или не поддерживается", "error");
    }
  };

  const openDm = async (otherUserId: string) => {
    if (!uid) return;
    try {
      const other = allUsers.find((u) => u.id === otherUserId);
      const { id } = await api.createDm(uid, otherUserId);
      if (other) setChatTitles((prev) => ({ ...prev, [id]: other.name }));
      setDmModal(false);
      setPickUserId("");
      const rows = await reloadChats();
      if (!rows.some((c) => c.id === id)) {
        setChats((prev) => [{ id, time: t.now, unread: 0, isGroup: false, memberCount: 2 }, ...prev]);
      }
      setActiveChatId(id);
    } catch {
      showToast("Не удалось открыть чат", "error");
    }
  };

  const createGroup = async () => {
    if (!newChatName.trim() || !sessionUser) return;
    const id = createId();
    try {
      await api.createChat({
        id,
        time: t.now,
        unread: 0,
        customName: newChatName.trim(),
        createdBy: sessionUser.id,
        isGroup: true,
        memberIds: [sessionUser.id],
      });
      setNewChatName("");
      setNewGroupModal(false);
      await reloadChats();
      setActiveChatId(id);
      showToast("Группа создана", "success");
    } catch {
      showToast("Не удалось создать группу. Перезапустите backend: npm run server", "error");
    }
  };

  const addMember = async () => {
    if (!activeChat || !pickUserId || !sessionUser) return;
    try {
      await api.addChatMember(activeChat.id, pickUserId, {
        createdBy: sessionUser.id,
        chatName: activeChat.customName ?? "Группа",
      });
      const updated = await api.getChatMembers(activeChat.id);
      setMembers(updated);
      setChats((prev) =>
        prev.map((c) => (c.id === activeChat.id ? { ...c, memberCount: updated.length, isGroup: true } : c)),
      );
      setAddMemberModal(false);
      setPickUserId("");
      showToast("Участник добавлен", "success");
    } catch {
      showToast("Ошибка. Перезапустите backend (npm run server)", "error");
    }
  };

  const otherUsers = allUsers.filter((u) => u.id !== uid);

  return (
    <div className="grid min-h-[calc(100vh-88px)] gap-4 lg:grid-cols-[300px_1fr]">
      <aside className="surface flex h-full flex-col rounded-xl border border-[#E2E8F0] bg-white p-3 shadow-[0_1px_3px_rgba(0,0,0,0.08)]">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h1 className="text-[24px] font-bold">{t.pageTitle}</h1>
          <div className="flex gap-1">
            <button type="button" className="rounded-[8px] border border-[#E2E8F0] p-2" title="Личное сообщение" onClick={() => setDmModal(true)}>
              <Send className="h-4 w-4 text-[#64748B]" />
            </button>
            <button type="button" className="rounded-[8px] bg-[#3B82F6] p-2 text-white" onClick={() => setNewGroupModal(true)}>
              <Plus className="h-4 w-4" />
            </button>
          </div>
        </div>
        <div className="relative mb-3">
          <input
            className="h-10 w-full rounded-[10px] border border-[#E2E8F0] py-2 pl-3 pr-9 text-[14px]"
            placeholder={t.searchPh}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <Search className="pointer-events-none absolute right-3 top-3 h-4 w-4 text-[#94A3B8]" />
        </div>
        <div className="space-y-1 overflow-y-auto pr-1">
          {filteredChats.map((chat) => (
            <button
              key={chat.id}
              type="button"
              className={`flex h-16 w-full items-center justify-between rounded-[8px] px-3 text-left ${activeChat?.id === chat.id ? "bg-[#EFF6FF]" : "hover:bg-[#F8FAFC]"}`}
              onClick={() => {
                setActiveChatId(chat.id);
                setChats((prev) => prev.map((c) => (c.id === chat.id ? { ...c, unread: 0 } : c)));
                api.markChatRead(chat.id).catch(() => undefined);
              }}
            >
              <div className="flex min-w-0 items-center gap-2">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#DBEAFE] text-[12px] font-semibold text-[#3B82F6]">
                  {chatLabel(chat).slice(0, 2)}
                </span>
                <div className="min-w-0">
                  <p className="text-[14px] font-semibold">{chatLabel(chat)}</p>
                  <p className="truncate text-[12px] text-[#64748B]">{chatSubtitle(chat)}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-[11px] text-[#94A3B8]">{chat.time}</p>
                {chat.unread ? (
                  <span className="mt-1 inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#3B82F6] text-[10px] text-white">
                    {chat.unread}
                  </span>
                ) : null}
              </div>
            </button>
          ))}
          {!filteredChats.length ? (
            <div className="flex flex-col items-center justify-center gap-2 py-10 text-center text-[#64748B]">
              <Inbox className="h-10 w-10 text-[#94A3B8] opacity-80" aria-hidden strokeWidth={1.25} />
              <p className="text-[13px]">{t.notFound}</p>
            </div>
          ) : null}
        </div>
      </aside>

      <section className="surface flex h-full flex-col rounded-xl border border-[#E2E8F0] bg-white p-3 shadow-[0_1px_3px_rgba(0,0,0,0.08)]">
        {activeChat ? (
          <>
            <div className="mb-3 flex items-start justify-between border-b border-[#F1F5F9] pb-3">
              <div>
                <h2 className="text-[16px] font-semibold">{chatLabel(activeChat)}</h2>
                <p className="text-[12px] text-[#64748B]">
                  {isGroupChat(activeChat) ? t.members(activeChat.memberCount ?? members.length) : "Личные сообщения"}
                </p>
              </div>
              <div className="flex gap-1">
                <button
                  type="button"
                  className="rounded-lg border border-[#E2E8F0] p-2"
                  title="Участники"
                  onClick={() => setMembersModal(true)}
                >
                  <Users className="h-4 w-4 text-[#64748B]" />
                </button>
                {isGroupChat(activeChat) ? (
                  <button
                    type="button"
                    className="rounded-lg border border-[#3B82F6] bg-[#EFF6FF] px-3 py-2 text-[12px] font-medium text-[#3B82F6]"
                    onClick={() => setAddMemberModal(true)}
                  >
                    <UserPlus className="mr-1 inline h-4 w-4" />
                    В группу
                  </button>
                ) : null}
              </div>
            </div>
            <div className="flex-1 space-y-3 overflow-y-auto pr-1">
              {activeMessages.map((msg) => (
                <div key={msg.id} className={`flex ${msg.mine ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`max-w-md px-3 py-2 ${msg.mine ? "rounded-[12px_0_12px_12px] bg-[#3B82F6] text-white" : "rounded-[0_12px_12px_12px] bg-[#F1F5F9] text-[#1E293B]"}`}
                  >
                    <p className={`text-[11px] ${msg.mine ? "text-blue-100" : "text-[#94A3B8]"}`}>
                      {msg.mine ? `Вы · ${msg.time}` : `${msg.author || "Участник"} · ${msg.time}`}
                    </p>
                    {msg.text && !msg.attachmentData ? <p className="text-[14px]">{msg.text}</p> : null}
                    {msg.text && msg.attachmentData && !msg.text.startsWith("📎") ? (
                      <p className="text-[14px]">{msg.text}</p>
                    ) : null}
                    <AttachmentBlock msg={msg} mine={msg.mine} />
                  </div>
                </div>
              ))}
              {!activeMessages.length ? (
                <div className="flex h-full min-h-[220px] flex-col items-center justify-center gap-2 text-center text-[#64748B]">
                  <Inbox className="h-10 w-10 text-[#94A3B8] opacity-80" aria-hidden strokeWidth={1.25} />
                  <p className="text-[13px]">{t.emptyChat}</p>
                </div>
              ) : null}
            </div>
            <div className="mt-3 flex items-center gap-2 border-t border-[#F1F5F9] pt-3">
              <input
                ref={fileInputRef}
                type="file"
                className="hidden"
                multiple
                onChange={(e) => {
                  onPickFiles(e.target.files).catch(() => showToast("Ошибка загрузки", "error"));
                  e.target.value = "";
                }}
              />
              <input
                className="h-12 flex-1 rounded-[24px] border-none bg-[#F8FAFC] px-4 text-[14px] outline-none"
                placeholder={t.inputPh}
                value={text}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && send()}
              />
              <button type="button" className="rounded-full border border-[#E2E8F0] p-2" aria-label={t.attachAria} onClick={() => fileInputRef.current?.click()}>
                <Paperclip className="h-4 w-4 text-[#64748B]" />
              </button>
              <button type="button" className="rounded-full bg-[#3B82F6] p-2 text-white" onClick={send}>
                <Send className="h-4 w-4" />
              </button>
            </div>
          </>
        ) : (
          <div className="flex flex-1 items-center justify-center text-[14px] text-[#94A3B8]">Выберите чат</div>
        )}
      </section>

      <Modal open={newGroupModal} title={t.newChatTitle} onClose={() => setNewGroupModal(false)}>
        <input
          className="mb-3 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-[14px]"
          placeholder={t.chatNamePh}
          value={newChatName}
          onChange={(e) => setNewChatName(e.target.value)}
        />
        <div className="flex justify-end gap-2">
          <button type="button" className="rounded-lg border border-[#E2E8F0] px-3 py-2 text-[14px]" onClick={() => setNewGroupModal(false)}>
            {t.cancel}
          </button>
          <button type="button" className="rounded-lg bg-[#3B82F6] px-3 py-2 text-[14px] text-white" onClick={() => createGroup().catch(() => showToast("Ошибка", "error"))}>
            {t.create}
          </button>
        </div>
      </Modal>

      <Modal open={dmModal} title="Новое личное сообщение" onClose={() => setDmModal(false)}>
        <select className="mb-3 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-[14px]" value={pickUserId} onChange={(e) => setPickUserId(e.target.value)}>
          <option value="">Выберите пользователя</option>
          {otherUsers.map((u) => (
            <option key={u.id} value={u.id}>
              {u.name} ({u.email}) — {u.role}
            </option>
          ))}
        </select>
        <div className="flex justify-end gap-2">
          <button type="button" className="rounded-lg border border-[#E2E8F0] px-3 py-2 text-[14px]" onClick={() => setDmModal(false)}>
            {t.cancel}
          </button>
          <button
            type="button"
            className="rounded-lg bg-[#3B82F6] px-3 py-2 text-[14px] text-white disabled:opacity-50"
            disabled={!pickUserId}
            onClick={() => openDm(pickUserId).catch(() => showToast("Ошибка", "error"))}
          >
            Открыть чат
          </button>
        </div>
      </Modal>

      <Modal open={membersModal} title="Участники чата" onClose={() => setMembersModal(false)}>
        <p className="mb-2 text-[12px] text-[#64748B]">{t.members(members.length)}</p>
        <ul className="mb-3 max-h-64 space-y-2 overflow-y-auto">
          {members.map((m) => (
            <li key={m.id} className="flex items-center justify-between rounded-lg bg-[#F8FAFC] px-3 py-2 text-[14px]">
              <span>{m.name}</span>
              <span className="text-[12px] text-[#94A3B8]">{m.role}</span>
            </li>
          ))}
          {!members.length ? <p className="text-[13px] text-[#94A3B8]">Нет данных</p> : null}
        </ul>
        {activeChat && isGroupChat(activeChat) ? (
          <button
            type="button"
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#3B82F6] py-2 text-[14px] font-medium text-[#3B82F6]"
            onClick={() => {
              setMembersModal(false);
              setAddMemberModal(true);
            }}
          >
            <UserPlus className="h-4 w-4" />
            Добавить участника
          </button>
        ) : null}
      </Modal>

      <Modal open={addMemberModal} title="Добавить в группу" onClose={() => setAddMemberModal(false)}>
        <select className="mb-3 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-[14px]" value={pickUserId} onChange={(e) => setPickUserId(e.target.value)}>
          <option value="">Выберите пользователя</option>
          {otherUsers
            .filter((u) => !members.some((m) => m.id === u.id))
            .map((u) => (
              <option key={u.id} value={u.id}>
                {u.name} ({u.email})
              </option>
            ))}
        </select>
        <div className="flex justify-end gap-2">
          <button type="button" className="rounded-lg border border-[#E2E8F0] px-3 py-2 text-[14px]" onClick={() => setAddMemberModal(false)}>
            {t.cancel}
          </button>
          <button
            type="button"
            className="rounded-lg bg-[#3B82F6] px-3 py-2 text-[14px] text-white disabled:opacity-50"
            disabled={!pickUserId}
            onClick={() => addMember().catch(() => showToast("Ошибка", "error"))}
          >
            Добавить
          </button>
        </div>
      </Modal>
    </div>
  );
}
