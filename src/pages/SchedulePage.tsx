import { useEffect, useMemo, useState } from "react";
import { addMonths, addWeeks, eachDayOfInterval, endOfMonth, endOfWeek, format, isSameDay, startOfMonth, startOfWeek, subMonths, subWeeks } from "date-fns";
import { enUS, kk as kkLocale, ru } from "date-fns/locale";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { Modal } from "../components/Modal";
import { useAppContext } from "../context/AppContext";
import { SCHEDULE_LESSONS, scheduleUi } from "../i18n/catalog";
import { createId } from "../lib/id";
import { api, type ScheduleLesson } from "../lib/api";

type Lesson = {
  id: string;
  day: number;
  hour: string;
  type: "lecture" | "practice";
  color: string;
  title?: string;
};

const times = Array.from({ length: 10 }, (_, i) => `${String(i + 8).padStart(2, "0")}:00`);
const fallbackLessons: Lesson[] = [
  { id: "l1", day: 1, hour: "09:00", type: "lecture", color: "bg-[#EDE9FE]" },
  { id: "l2", day: 4, hour: "09:00", type: "lecture", color: "bg-[#EDE9FE]" },
  { id: "l3", day: 1, hour: "10:00", type: "practice", color: "bg-[#FCE7F3]" },
  { id: "l4", day: 4, hour: "10:00", type: "practice", color: "bg-[#FCE7F3]" },
  { id: "l5", day: 1, hour: "13:00", type: "practice", color: "bg-[#DBEAFE]" },
  { id: "l6", day: 1, hour: "15:00", type: "lecture", color: "bg-[#FFEDD5]" },
  { id: "l7", day: 4, hour: "15:00", type: "lecture", color: "bg-[#FFEDD5]" },
];

type Props = {
  showToast?: (text: string, type?: "success" | "error" | "info", title?: string) => void;
};

export function SchedulePage({ showToast }: Props) {
  const { language, role, sessionUser } = useAppContext();
  const t = scheduleUi[language];
  const loc = language === "en" ? enUS : language === "kk" ? kkLocale : ru;
  const canEdit = role === "teacher" || role === "admin";
  const [mode, setMode] = useState<"week" | "month">("week");
  const [anchorDate, setAnchorDate] = useState(new Date(2024, 4, 21));
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);
  const [lessons, setLessons] = useState<Lesson[]>(fallbackLessons);
  const [dragLessonId, setDragLessonId] = useState<string | null>(null);
  const [newTitle, setNewTitle] = useState("");
  const [newDay, setNewDay] = useState(1);
  const [newHour, setNewHour] = useState("09:00");
  const [newType, setNewType] = useState<"lecture" | "practice">("lecture");

  const loadSchedule = () => {
    api
      .getSchedule()
      .then((rows: ScheduleLesson[]) => setLessons(rows))
      .catch(() => setLessons(fallbackLessons));
  };

  useEffect(() => {
    loadSchedule();
  }, []);

  const weekStart = startOfWeek(anchorDate, { weekStartsOn: 1 });
  const weekDays = eachDayOfInterval({ start: weekStart, end: endOfWeek(anchorDate, { weekStartsOn: 1 }) });
  const monthDays = eachDayOfInterval({
    start: startOfWeek(startOfMonth(anchorDate), { weekStartsOn: 1 }),
    end: endOfWeek(endOfMonth(anchorDate), { weekStartsOn: 1 }),
  });
  const title =
    mode === "week"
      ? `${format(weekDays[0], "d", { locale: loc })} - ${format(weekDays[6], "d MMMM yyyy", { locale: loc })}`
      : format(anchorDate, "LLLL yyyy", { locale: loc });

  const monthLessonMap = useMemo(() => {
    const map = new Map<string, number>();
    monthDays.forEach((date, i) => {
      map.set(format(date, "yyyy-MM-dd"), i);
    });
    return map;
  }, [monthDays]);

  const lessonText = (lesson: Lesson) => {
    if (lesson.title) return { title: lesson.title, room: "", teacher: "" };
    return SCHEDULE_LESSONS[lesson.id]?.[language] ?? { title: lesson.id, room: "", teacher: "" };
  };
  const typeLabel = (lesson: Lesson) => (lesson.type === "lecture" ? t.lecture : t.practice);

  const moveLesson = (lessonId: string, day: number, hour: string) => {
    const prev = lessons.find((l) => l.id === lessonId);
    if (!prev || (prev.day === day && prev.hour === hour)) return;
    setLessons((list) => list.map((l) => (l.id === lessonId ? { ...l, day, hour } : l)));
    api
      .updateScheduleLesson(lessonId, { day, hour, updatedBy: sessionUser?.id })
      .then(() => showToast?.("Пара перенесена", "success"))
      .catch(() => {
        loadSchedule();
        showToast?.("Не удалось сохранить", "error");
      });
  };

  const createLesson = () => {
    if (!newTitle.trim()) {
      showToast?.("Укажите название пары", "error");
      return;
    }
    const id = createId();
    const lesson: Lesson = {
      id,
      day: newDay,
      hour: newHour,
      type: newType,
      color: newType === "lecture" ? "bg-[#EDE9FE]" : "bg-[#FCE7F3]",
      title: newTitle.trim(),
    };
    api
      .createScheduleLesson({ ...lesson, updatedBy: sessionUser?.id, title: lesson.title })
      .then(() => {
        setLessons((prev) => [...prev, lesson]);
        setNewTitle("");
        showToast?.("Пара добавлена", "success");
      })
      .catch(() => showToast?.("Ошибка создания. Перезапустите backend: npm run server", "error"));
  };

  return (
    <div className="surface rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-[0_1px_3px_rgba(0,0,0,0.08)]">
      {canEdit ? (
        <section className="mb-4 rounded-xl border border-[#DBEAFE] bg-[#EFF6FF] p-4">
          <h2 className="mb-2 flex items-center gap-2 text-[16px] font-semibold text-[#1E40AF]">
            <Plus className="h-4 w-4" />
            Создать новую пару
          </h2>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
            <input
              className="rounded-lg border border-[#E2E8F0] px-3 py-2 text-[14px] lg:col-span-2"
              placeholder="Название предмета"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
            />
            <select className="rounded-lg border border-[#E2E8F0] px-3 py-2 text-[14px]" value={newDay} onChange={(e) => setNewDay(Number(e.target.value))}>
              {weekDays.map((d, i) => (
                <option key={d.toISOString()} value={i}>
                  {format(d, "EEEE", { locale: loc })}
                </option>
              ))}
            </select>
            <select className="rounded-lg border border-[#E2E8F0] px-3 py-2 text-[14px]" value={newHour} onChange={(e) => setNewHour(e.target.value)}>
              {times.map((tm) => (
                <option key={tm} value={tm}>
                  {tm}
                </option>
              ))}
            </select>
            <select className="rounded-lg border border-[#E2E8F0] px-3 py-2 text-[14px]" value={newType} onChange={(e) => setNewType(e.target.value as "lecture" | "practice")}>
              <option value="lecture">{t.lecture}</option>
              <option value="practice">{t.practice}</option>
            </select>
          </div>
          <button type="button" className="mt-3 rounded-lg bg-[#3B82F6] px-4 py-2 text-[14px] font-medium text-white" onClick={createLesson}>
            Добавить пару
          </button>
          <p className="mt-2 text-[12px] text-[#64748B]">Подсказка: перетащите пару в сетке на другой день или время.</p>
        </section>
      ) : null}

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-[24px] font-bold">{t.pageTitle}</h1>
        <div className="flex items-center gap-2">
          <div className="rounded-[8px] border border-[#E2E8F0] p-1">
            <button
              type="button"
              className={`rounded-[8px] px-3 py-1.5 text-[14px] ${mode === "week" ? "bg-[#3B82F6] text-white" : "text-[#64748B]"}`}
              onClick={() => setMode("week")}
            >
              {t.week}
            </button>
            <button
              type="button"
              className={`rounded-[8px] px-3 py-1.5 text-[14px] ${mode === "month" ? "bg-[#3B82F6] text-white" : "text-[#64748B]"}`}
              onClick={() => setMode("month")}
            >
              {t.month}
            </button>
          </div>
          <button type="button" className="rounded-[8px] border border-[#E2E8F0] px-3 py-1.5 text-[14px]" onClick={() => setAnchorDate(new Date(2024, 4, 21))}>
            {t.today}
          </button>
        </div>
      </div>
      <div className="mb-3 flex items-center gap-2 text-[14px] text-[#64748B]">
        <button type="button" onClick={() => setAnchorDate((d) => (mode === "week" ? subWeeks(d, 1) : subMonths(d, 1)))}>
          <ChevronLeft className="h-4 w-4" />
        </button>
        <span className="font-medium capitalize">{title}</span>
        <button type="button" onClick={() => setAnchorDate((d) => (mode === "week" ? addWeeks(d, 1) : addMonths(d, 1)))}>
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      {mode === "week" ? (
        <div className="overflow-x-auto rounded-xl border border-[#E2E8F0]">
          <div className="grid min-w-[980px] grid-cols-[56px_repeat(7,minmax(120px,1fr))]">
            <div className="border-r border-b border-[#F1F5F9]" />
            {weekDays.map((d) => (
              <div key={d.toISOString()} className="border-r border-b border-[#F1F5F9] py-2 text-center">
                <p className="text-[11px] text-[#94A3B8]">{format(d, "EEE", { locale: loc })}</p>
                <div className={`mx-auto mt-1 flex h-8 w-8 items-center justify-center text-[20px] ${isSameDay(d, new Date(2024, 4, 21)) ? "rounded-full bg-[#3B82F6] text-white" : ""}`}>{format(d, "d")}</div>
              </div>
            ))}
            {times.map((time) => (
              <div key={time} className="contents">
                <div className="border-r border-b border-[#F1F5F9] p-2 text-right text-[11px] text-[#94A3B8]">{time}</div>
                {weekDays.map((_, dayIdx) => {
                  const item = lessons.find((c) => c.day === dayIdx && c.hour === time);
                  const lt = item ? lessonText(item) : null;
                  const dropHighlight = dragLessonId && canEdit;
                  return (
                    <div
                      key={`${time}-${dayIdx}`}
                      className={`h-16 border-r border-b border-[#F1F5F9] p-1 ${dropHighlight ? "bg-[#F8FAFC]" : ""}`}
                      onDragOver={(e) => {
                        if (!canEdit || !dragLessonId) return;
                        e.preventDefault();
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        if (!dragLessonId) return;
                        moveLesson(dragLessonId, dayIdx, time);
                        setDragLessonId(null);
                      }}
                    >
                      {item && lt ? (
                        <div
                          draggable={canEdit}
                          onDragStart={() => setDragLessonId(item.id)}
                          onDragEnd={() => setDragLessonId(null)}
                          className={`h-full w-full ${canEdit ? "cursor-grab" : "cursor-default"}`}
                        >
                          <button
                            type="button"
                            className={`h-full w-full rounded-[8px] p-[6px] text-left text-[12px] transition-transform hover:scale-[1.02] hover:shadow ${item.color} ${dragLessonId === item.id ? "ring-2 ring-[#3B82F6]" : ""}`}
                            onClick={() => setSelectedLesson(item)}
                          >
                            <p className="font-semibold">{lt.title}</p>
                            <p className="text-[11px] text-[#64748B]">{lt.room || typeLabel(item)}</p>
                          </button>
                        </div>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-7 gap-2 rounded-xl border border-[#E2E8F0] p-3">
          {monthDays.map((d) => {
            const lessonCount = lessons.filter((l) => (monthLessonMap.get(format(d, "yyyy-MM-dd")) ?? 0) % 7 === l.day).length;
            return (
              <div key={d.toISOString()} className="min-h-20 rounded-lg border border-[#F1F5F9] p-2">
                <p className={`text-[12px] ${format(d, "M") === format(anchorDate, "M") ? "text-[#1E293B]" : "text-[#CBD5E1]"}`}>{format(d, "d")}</p>
                {lessonCount ? <p className="mt-1 text-[11px] text-[#3B82F6]">{t.lessonsCount(lessonCount)}</p> : null}
              </div>
            );
          })}
        </div>
      )}

      <Modal open={Boolean(selectedLesson)} title={t.lessonModal} onClose={() => setSelectedLesson(null)}>
        {selectedLesson ? (
          <div className="space-y-2 text-[14px]">
            <p>
              <b>{t.subject}:</b> {lessonText(selectedLesson).title}
            </p>
            <p>
              <b>{t.type}:</b> {typeLabel(selectedLesson)}
            </p>
            <p>
              <b>{t.room}:</b> {lessonText(selectedLesson).room || "—"}
            </p>
            <p>
              <b>{t.time}:</b> {selectedLesson.hour}
            </p>
            <p>
              <b>{t.teacher}:</b> {lessonText(selectedLesson).teacher || "—"}
            </p>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
