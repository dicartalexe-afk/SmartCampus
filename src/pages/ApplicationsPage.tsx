import { formatISO } from "date-fns";
import { type Dispatch, type SetStateAction, useEffect, useMemo, useRef, useState } from "react";
import type { AppItem, ApplicationStatus } from "../types";
import { Modal } from "../components/Modal";
import { useAppContext } from "../context/AppContext";
import {
  appTitle,
  applicationsUi,
  applicationStatusLabel,
  formTypeOptionLabel,
  formatAppDate,
  newApplicationTitle,
  resolveAppComment,
  translateTimeline,
} from "../i18n/catalog";
import { createId } from "../lib/id";
import { api } from "../lib/api";
import { APPLICATION_TYPES_BY_ROLE } from "../lib/applicationTypes";
import { downloadDataUrl, resolveFileUrl, uploadFileToServer } from "../lib/attachments";

type Props = {
  applications: AppItem[];
  setApplications: Dispatch<SetStateAction<AppItem[]>>;
  showToast: (text: string, type?: "success" | "error" | "info") => void;
};

type AppFilter = "all" | ApplicationStatus;

export function ApplicationsPage({ applications, setApplications, showToast }: Props) {
  const { language, role, sessionUser } = useAppContext();
  const t = applicationsUi[language];
  const st = applicationStatusLabel[language];
  const formTypeKeys = APPLICATION_TYPES_BY_ROLE[role];
  const [activeFilter, setActiveFilter] = useState<AppFilter>("all");
  const [createModal, setCreateModal] = useState(false);
  const [detail, setDetail] = useState<AppItem | null>(null);
  const [formType, setFormType] = useState(formTypeKeys[0] ?? "certificate");
  const [formDesc, setFormDesc] = useState("");
  const [formFile, setFormFile] = useState<File | null>(null);
  const [decisionComment, setDecisionComment] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const reload = () => {
    if (!sessionUser) return;
    api
      .getApplications(sessionUser.id, role)
      .then(setApplications)
      .catch(() => undefined);
  };

  useEffect(() => {
    reload();
  }, [sessionUser?.id, role]);

  const list = useMemo(() => {
    const base = applications;
    if (activeFilter === "all") return base;
    return base.filter((a) => a.status === activeFilter);
  }, [activeFilter, applications]);

  const canReview = (item: AppItem) =>
    item.status === "pending" && (role === "admin" || role === "teacher");

  const submitNew = async () => {
    if (!sessionUser) return;
    let attachmentName = "";
    let attachmentData = "";
    if (formFile) {
      const up = await uploadFileToServer(formFile);
      attachmentName = up.name;
      attachmentData = up.url;
    }
    const iso = formatISO(new Date(), { representation: "date" });
    const newItem: AppItem = {
      id: createId(),
      userId: sessionUser.id,
      assignedTo: role === "teacher" ? "u_admin" : "u_teacher",
      typeKey: formType,
      title: newApplicationTitle(language, formType),
      date: iso,
      status: "pending",
      statusColor: "bg-[#FFF7ED] text-[#F97316]",
      timeline: ["tl_created", "tl_pending_review"],
      comments: formDesc.trim() || t.noComment,
      attachmentName,
      attachmentData,
    };
    await api.createApplication(newItem);
    setCreateModal(false);
    setFormDesc("");
    setFormFile(null);
    showToast(t.toastSent, "success");
    reload();
  };

  const decide = async (status: "approved" | "rejected") => {
    if (!detail || !sessionUser) return;
    await api.decideApplication(detail.id, { status, actorId: sessionUser.id, comment: decisionComment || undefined });
    const statusColor =
      status === "approved" ? "bg-[#F0FDF4] text-[#22C55E]" : "bg-[#FEF2F2] text-[#EF4444]";
    setApplications((prev) =>
      prev.map((a) => (a.id === detail.id ? { ...a, status, statusColor, comments: decisionComment || a.comments } : a)),
    );
    setDetail(null);
    setDecisionComment("");
    showToast(status === "approved" ? "Заявка одобрена" : "Заявка отклонена", "success");
    reload();
  };

  return (
    <div className="surface rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-[0_1px_3px_rgba(0,0,0,0.08)]">
      <h1 className="mb-4 text-[24px] font-bold">{t.pageTitle}</h1>

      <div className="mb-4 flex flex-wrap gap-2">
        {(["all", "pending", "approved", "rejected"] as const).map((filter) => (
          <button
            key={filter}
            type="button"
            className={`rounded-full px-3 py-1.5 text-[14px] ${activeFilter === filter ? "bg-[#EFF6FF] text-[#3B82F6]" : "bg-[#F8FAFC] text-[#64748B]"}`}
            onClick={() => setActiveFilter(filter)}
          >
            {filter === "all" ? t.filterAll : filter === "pending" ? t.filterPending : filter === "approved" ? t.filterApproved : t.filterRejected}
          </button>
        ))}
      </div>

      <div className="space-y-1">
        {list.map((item) => (
          <button
            key={item.id}
            type="button"
            className="flex h-14 w-full items-center justify-between border-b border-[#F1F5F9] text-left hover:bg-[#F8FAFC]"
            onClick={() => {
              setDecisionComment("");
              api.getApplication(item.id).then(setDetail).catch(() => setDetail(item));
            }}
          >
            <div>
              <p className="text-[14px] font-medium">{appTitle(item, language)}</p>
              <p className="text-[12px] text-[#94A3B8]">
                {formatAppDate(language, item.date)}
                {item.typeKey ? ` · ${formTypeOptionLabel(language, item.typeKey)}` : ""}
              </p>
            </div>
            <span className={`rounded-full px-[10px] py-[3px] text-[11px] ${item.statusColor}`}>{st[item.status]}</span>
          </button>
        ))}
        {!list.length ? <p className="py-8 text-center text-[14px] text-[#94A3B8]">Нет заявок</p> : null}
      </div>

      {role !== "admin" ? (
        <button type="button" className="mt-4 h-11 w-full rounded-[10px] bg-[#3B82F6] px-4 text-[15px] font-semibold text-white" onClick={() => setCreateModal(true)}>
          {t.newRequest}
        </button>
      ) : null}

      <Modal open={createModal} title={t.modalTitle} onClose={() => setCreateModal(false)}>
        <div className="space-y-3">
          <div>
            <label className="mb-1 block text-[12px] text-[#64748B]">{t.typeLabel}</label>
            <select value={formType} onChange={(e) => setFormType(e.target.value)} className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-[14px]">
              {formTypeKeys.map((k) => (
                <option key={k} value={k}>
                  {formTypeOptionLabel(language, k)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-[12px] text-[#64748B]">{t.descLabel}</label>
            <textarea value={formDesc} onChange={(e) => setFormDesc(e.target.value)} className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-[14px]" rows={4} />
          </div>
          <div>
            <label className="mb-1 block text-[12px] text-[#64748B]">{t.attachLabel}</label>
            <input ref={fileInputRef} type="file" className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-[12px]" onChange={(e) => setFormFile(e.target.files?.[0] ?? null)} />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" className="rounded-lg border border-[#E2E8F0] px-3 py-2 text-[14px]" onClick={() => setCreateModal(false)}>
              {t.cancel}
            </button>
            <button
              type="button"
              className="rounded-lg bg-[#3B82F6] px-3 py-2 text-[14px] text-white"
              onClick={() =>
                submitNew().catch((err: Error) =>
                  showToast(
                    err.message === "FILE_TOO_LARGE"
                      ? "Файл слишком большой (макс. 800 КБ)"
                      : err.message === "FILE_UPLOAD_UNAVAILABLE"
                        ? "Перезапустите backend (npm run server) для загрузки файлов"
                        : "Ошибка отправки",
                    "error",
                  ),
                )
              }
            >
              {t.submit}
            </button>
          </div>
        </div>
      </Modal>

      <Modal open={Boolean(detail)} title={detail ? appTitle(detail, language) : ""} onClose={() => setDetail(null)}>
        {detail ? (
          <div className="space-y-3 text-[14px]">
            <p>
              <b>{t.stages}:</b> {translateTimeline(detail.timeline, language)}
            </p>
            <p>
              <b>{t.dateLabel}:</b> {formatAppDate(language, detail.date)}
            </p>
            <p>
              <b>Тип:</b> {detail.typeKey ? formTypeOptionLabel(language, detail.typeKey) : "—"}
            </p>
            <p>
              <b>{t.commentLabel}:</b> {resolveAppComment(detail.comments, language)}
            </p>
            {detail.attachmentName ? (
              <div className="rounded-lg border border-[#E2E8F0] p-3">
                <p className="mb-2 text-[12px] text-[#64748B]">Вложение</p>
                {(detail.attachmentData?.startsWith("data:image/") ||
                  detail.attachmentName?.match(/\.(jpg|jpeg|png|gif|webp)$/i)) &&
                detail.attachmentData ? (
                  <img src={resolveFileUrl(detail.attachmentData)} alt={detail.attachmentName} className="max-h-48 rounded-lg" />
                ) : null}
                <button
                  type="button"
                  className="mt-2 text-[13px] font-medium text-[#3B82F6] disabled:opacity-50"
                  disabled={!detail.attachmentData}
                  onClick={() => downloadDataUrl(detail.attachmentData!, detail.attachmentName ?? "file")}
                >
                  Скачать: {detail.attachmentName}
                </button>
              </div>
            ) : null}
            {canReview(detail) && detail.status === "pending" ? (
              <div className="space-y-2 border-t border-[#F1F5F9] pt-3">
                <textarea
                  className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-[13px]"
                  placeholder="Комментарий к решению"
                  value={decisionComment}
                  onChange={(e) => setDecisionComment(e.target.value)}
                  rows={2}
                />
                <div className="flex gap-2">
                  <button type="button" className="flex-1 rounded-lg bg-[#22C55E] py-2 text-white" onClick={() => decide("approved")}>
                    Одобрить
                  </button>
                  <button type="button" className="flex-1 rounded-lg bg-[#EF4444] py-2 text-white" onClick={() => decide("rejected")}>
                    Отклонить
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
