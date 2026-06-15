import type { KnowledgeTagId } from "./mockData";

export type KnowledgeArticleMeta = {
  id: string;
  date: string;
  tagId: KnowledgeTagId;
  views: string;
  titleKey: string;
  bodyKey: string;
};

/** Полный каталог статей — всегда показывается в UI (тексты в i18n/catalog KA) */
export const builtInKnowledgeArticles: KnowledgeArticleMeta[] = [
  { id: "ka1", date: "12.05.2024", tagId: "instructions", views: "890", titleKey: "ka1", bodyKey: "ka1" },
  { id: "ka2", date: "10.05.2024", tagId: "study", views: "412", titleKey: "ka2", bodyKey: "ka2" },
  { id: "ka3", date: "08.05.2024", tagId: "study", views: "1.3k", titleKey: "ka3", bodyKey: "ka3" },
  { id: "ka4", date: "03.05.2024", tagId: "documents", views: "502", titleKey: "ka4", bodyKey: "ka4" },
  { id: "ka5", date: "01.05.2024", tagId: "study", views: "320", titleKey: "ka5", bodyKey: "ka5" },
  { id: "ka6", date: "28.04.2024", tagId: "documents", views: "210", titleKey: "ka6", bodyKey: "ka6" },
  { id: "ka7", date: "25.04.2024", tagId: "services", views: "156", titleKey: "ka7", bodyKey: "ka7" },
  { id: "ka8", date: "22.04.2024", tagId: "instructions", views: "98", titleKey: "ka8", bodyKey: "ka8" },
  { id: "ka9", date: "20.04.2024", tagId: "faq", views: "445", titleKey: "ka9", bodyKey: "ka9" },
  { id: "ka10", date: "18.04.2024", tagId: "study", views: "267", titleKey: "ka10", bodyKey: "ka10" },
  { id: "ka11", date: "15.04.2024", tagId: "documents", views: "189", titleKey: "ka11", bodyKey: "ka11" },
  { id: "ka12", date: "12.04.2024", tagId: "services", views: "334", titleKey: "ka12", bodyKey: "ka12" },
  { id: "ka13", date: "10.04.2024", tagId: "instructions", views: "512", titleKey: "ka13", bodyKey: "ka13" },
  { id: "ka14", date: "08.04.2024", tagId: "faq", views: "178", titleKey: "ka14", bodyKey: "ka14" },
  { id: "ka15", date: "05.04.2024", tagId: "study", views: "623", titleKey: "ka15", bodyKey: "ka15" },
  { id: "ka16", date: "02.04.2024", tagId: "documents", views: "145", titleKey: "ka16", bodyKey: "ka16" },
  { id: "ka17", date: "30.03.2024", tagId: "study", views: "298", titleKey: "ka17", bodyKey: "ka17" },
  { id: "ka18", date: "28.03.2024", tagId: "services", views: "167", titleKey: "ka18", bodyKey: "ka18" },
  { id: "ka19", date: "25.03.2024", tagId: "instructions", views: "401", titleKey: "ka19", bodyKey: "ka19" },
  { id: "ka20", date: "22.03.2024", tagId: "faq", views: "512", titleKey: "ka20", bodyKey: "ka20" },
  { id: "ka21", date: "20.03.2024", tagId: "study", views: "189", titleKey: "ka21", bodyKey: "ka21" },
  { id: "ka22", date: "18.03.2024", tagId: "documents", views: "234", titleKey: "ka22", bodyKey: "ka22" },
  { id: "ka23", date: "15.03.2024", tagId: "services", views: "356", titleKey: "ka23", bodyKey: "ka23" },
  { id: "ka24", date: "12.03.2024", tagId: "instructions", views: "278", titleKey: "ka24", bodyKey: "ka24" },
  { id: "ka25", date: "10.03.2024", tagId: "faq", views: "421", titleKey: "ka25", bodyKey: "ka25" },
];
