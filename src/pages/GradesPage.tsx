import { formatISO } from "date-fns";
import { useEffect, useMemo, useState } from "react";
import { useAppContext } from "../context/AppContext";
import { GRADE_SUBJECTS } from "../data/gradeSubjects";
import { api, type GradeItem } from "../lib/api";
import { createId } from "../lib/id";

const GROUPS = [
  { id: "kvtp-22-9", label: "КВТп-22-9 (Разработка ПО)" },
  { id: "kvtp-21-5", label: "КВТп-21-5 (Информационные системы)" },
];

const STUDENTS_BY_GROUP: Record<string, { id: string; name: string }[]> = {
  "kvtp-22-9": [
    { id: "u_student", name: "Отарбай Санжар" },
    { id: "u_student2", name: "Айгуль Нурланова" },
  ],
  "kvtp-21-5": [
    { id: "u_student", name: "Отарбай Санжар" },
  ],
};

type Props = {
  showToast: (text: string, type?: "success" | "error" | "info", title?: string) => void;
};

export function GradesPage({ showToast }: Props) {
  const { language, sessionUser } = useAppContext();
  const today = formatISO(new Date(), { representation: "date" });
  const [groupId, setGroupId] = useState(GROUPS[0].id);
  const [studentId, setStudentId] = useState("");
  const [lessonId, setLessonId] = useState(GRADE_SUBJECTS[0].id);
  const [gradeDate, setGradeDate] = useState(today);
  const [gradeValue, setGradeValue] = useState(5);
  const [grades, setGrades] = useState<GradeItem[]>([]);

  const students = STUDENTS_BY_GROUP[groupId] ?? [];

  useEffect(() => {
    if (students[0]) setStudentId(students[0].id);
  }, [groupId]);

  useEffect(() => {
    api.getGrades(undefined, gradeDate).then(setGrades).catch(() => setGrades([]));
  }, [gradeDate]);

  const myGrades = useMemo(
    () => grades.filter((g) => g.teacherId === sessionUser?.id || !sessionUser),
    [grades, sessionUser?.id],
  );

  const lessonOptions = GRADE_SUBJECTS;

  const submit = () => {
    const student = students.find((s) => s.id === studentId);
    if (!student || !sessionUser) return;
    const payload: GradeItem = {
      id: createId(),
      studentId: student.id,
      studentName: student.name,
      lessonId,
      date: gradeDate,
      value: gradeValue,
      teacherId: sessionUser.id,
    };
    api
      .createGrade(payload)
      .then(() => api.getGrades(undefined, gradeDate))
      .then(setGrades)
      .then(() => showToast(`Оценка ${gradeValue} выставлена студенту ${student.name}`, "success", "Оценка сохранена"))
      .catch(() => showToast("Не удалось сохранить оценку", "error"));
  };

  return (
    <div className="space-y-4">
      <section className="surface rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-[0_1px_3px_rgba(0,0,0,0.08)]">
        <h1 className="text-[24px] font-bold">Выставление оценок</h1>
        <p className="mt-1 text-[13px] text-[#64748B]">Выберите группу, студента и предмет — оценка сохраняется за выбранную дату.</p>

        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <div>
            <label className="mb-1 block text-[12px] text-[#64748B]">Группа</label>
            <select className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-[14px]" value={groupId} onChange={(e) => setGroupId(e.target.value)}>
              {GROUPS.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-[12px] text-[#64748B]">Студент</label>
            <select className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-[14px]" value={studentId} onChange={(e) => setStudentId(e.target.value)}>
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-[12px] text-[#64748B]">Предмет (пара)</label>
            <select className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-[14px]" value={lessonId} onChange={(e) => setLessonId(e.target.value)}>
              {lessonOptions.map((sub) => (
                <option key={sub.id} value={sub.id}>
                  {sub.title[language]}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-[12px] text-[#64748B]">Дата</label>
            <input type="date" className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-[14px]" value={gradeDate} onChange={(e) => setGradeDate(e.target.value)} />
          </div>
          <div>
            <label className="mb-1 block text-[12px] text-[#64748B]">Оценка</label>
            <select className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-[14px]" value={gradeValue} onChange={(e) => setGradeValue(Number(e.target.value))}>
              {[5, 4, 3, 2].map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
          </div>
        </div>

        <button type="button" className="mt-4 rounded-lg bg-[#3B82F6] px-5 py-2.5 text-[14px] font-semibold text-white" onClick={submit}>
          Выставить оценку
        </button>
      </section>

      <section className="surface rounded-xl border border-[#E2E8F0] bg-white p-5">
        <h2 className="mb-3 text-[16px] font-semibold">Оценки за {gradeDate}</h2>
        <div className="space-y-2">
          {myGrades.length ? (
            myGrades.map((g) => (
              <div key={g.id} className="flex items-center justify-between rounded-lg bg-[#F8FAFC] px-3 py-2 text-[14px]">
                <span>
                  {g.studentName} — {GRADE_SUBJECTS.find((s) => s.id === g.lessonId)?.title[language] ?? "Пара"}
                </span>
                <span className="font-semibold text-[#3B82F6]">{g.value}</span>
              </div>
            ))
          ) : (
            <p className="text-[13px] text-[#94A3B8]">На эту дату оценок пока нет</p>
          )}
        </div>
      </section>
    </div>
  );
}
