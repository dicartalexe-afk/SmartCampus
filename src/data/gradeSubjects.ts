import type { Language } from "../types";

export const GRADE_SUBJECTS: { id: string; title: Record<Language, string> }[] = [
  { id: "sub_algo", title: { ru: "Алгоритмы", en: "Algorithms", kk: "Алгоритмдер" } },
  { id: "sub_discrete", title: { ru: "Дискретная математика", en: "Discrete math", kk: "Дискретті математика" } },
  { id: "sub_english", title: { ru: "Английский язык", en: "English", kk: "Ағылшын тілі" } },
  { id: "sub_philosophy", title: { ru: "Философия", en: "Philosophy", kk: "Философия" } },
  { id: "sub_db", title: { ru: "Базы данных", en: "Databases", kk: "Дерекқорлар" } },
  { id: "sub_web", title: { ru: "Веб-разработка", en: "Web development", kk: "Веб-дамыту" } },
];
