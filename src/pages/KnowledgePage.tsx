import { Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { builtInKnowledgeArticles, type KnowledgeArticleMeta } from "../data/knowledgeArticles";
import { knowledgeCategories, type KnowledgeTagId } from "../data/mockData";
import { Modal } from "../components/Modal";
import { useAppContext } from "../context/AppContext";
import { knowledgeArticleDisplay, knowledgeUi } from "../i18n/catalog";
import { api } from "../lib/api";

const tabScopes: Array<"all" | KnowledgeTagId> = ["all", "study", "documents", "services", "instructions", "faq"];

export function KnowledgePage() {
  const { language } = useAppContext();
  const ku = knowledgeUi[language];
  const [scope, setScope] = useState<"all" | KnowledgeTagId>("all");
  const [query, setQuery] = useState("");
  const [selectedArticle, setSelectedArticle] = useState<KnowledgeArticleMeta | null>(null);
  const [articles, setArticles] = useState<KnowledgeArticleMeta[]>(builtInKnowledgeArticles);
  const [categoryColors, setCategoryColors] = useState<Record<KnowledgeTagId, string>>(
    Object.fromEntries(knowledgeCategories.map((item) => [item.tagId, item.color])) as Record<KnowledgeTagId, string>,
  );

  useEffect(() => {
    api
      .getKnowledgeArticles()
      .then((rows) => {
        const byId = new Map(rows.map((r) => [r.id, r]));
        setArticles(builtInKnowledgeArticles.map((b) => byId.get(b.id) ?? b));
      })
      .catch(() => setArticles(builtInKnowledgeArticles));
    api
      .getKnowledgeCategories()
      .then((rows) => {
        const next = { ...categoryColors };
        rows.forEach((row) => {
          next[row.tagId] = row.color;
        });
        setCategoryColors(next);
      })
      .catch(() => undefined);
  }, []);

  const categories = useMemo(() => {
    return knowledgeCategories.map((base) => ({
      ...base,
      color: categoryColors[base.tagId] ?? base.color,
      count: articles.filter((article) => article.tagId === base.tagId).length,
    }));
  }, [articles, categoryColors]);

  const shownArticles = useMemo(() => {
    return articles.filter((a) => {
      const passScope = scope === "all" || a.tagId === scope;
      const loc = knowledgeArticleDisplay(a.id, language).title.toLowerCase();
      const passQuery = loc.includes(query.toLowerCase());
      return passScope && passQuery;
    });
  }, [articles, language, query, scope]);

  const articleTitle = (a: KnowledgeArticleMeta) => knowledgeArticleDisplay(a.id, language).title;
  const articleBody = (a: KnowledgeArticleMeta) => knowledgeArticleDisplay(a.id, language).body;

  const viewsLine = (a: KnowledgeArticleMeta) => {
    if (!a.views) return "";
    if (a.views === "1.3k") return ku.views1k;
    return ku.viewsN(a.views);
  };

  return (
    <div className="surface rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-[0_1px_3px_rgba(0,0,0,0.08)]">
      <h1 className="mb-3 text-[24px] font-bold">База знаний</h1>
      <p className="mb-4 text-[13px] text-[#64748B]">{articles.length} статей по учёбе, документам, сервисам и FAQ</p>
      <div className="relative mb-4 max-w-lg">
        <input
          className="h-[38px] w-full rounded-[20px] border-none bg-[#F1F5F9] py-2 pl-4 pr-9 text-[14px]"
          placeholder={ku.searchPh}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <Search className="pointer-events-none absolute right-3 top-2.5 h-4 w-4 text-[#94A3B8]" />
      </div>
      <div className="mb-4 flex flex-wrap gap-2">
        {tabScopes.map((s) => (
          <button
            key={s}
            type="button"
            className={`rounded-[8px] px-3 py-1.5 text-[14px] ${scope === s ? "bg-[#3B82F6] text-white" : "bg-[#F8FAFC] text-[#64748B] hover:bg-[#EFF6FF]"}`}
            onClick={() => setScope(s)}
          >
            {s === "all" ? ku.tabAll : ku.tags[s]}
          </button>
        ))}
      </div>
      <div className="grid gap-4 xl:grid-cols-2">
        <article className="rounded-xl border border-[#E2E8F0] bg-white p-4">
          <h2 className="mb-3 text-[16px] font-semibold">{ku.popular}</h2>
          {shownArticles.length === 0 ? (
            <p className="text-[14px] text-[#94A3B8]">{ku.none}</p>
          ) : (
            <div className="max-h-[520px] space-y-2 overflow-y-auto">
              {shownArticles.map((article) => (
                <button
                  key={article.id}
                  type="button"
                  className="w-full rounded-xl border border-[#E2E8F0] p-3 text-left hover:bg-[#F8FAFC]"
                  onClick={() => setSelectedArticle(article)}
                >
                  <p className="text-[14px] font-medium">{articleTitle(article)}</p>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-[12px] text-[#64748B]">
                    <span>{article.date}</span>
                    <span>{ku.tags[article.tagId]}</span>
                    {viewsLine(article) ? <span>{viewsLine(article)}</span> : null}
                  </div>
                </button>
              ))}
            </div>
          )}
        </article>
        <article className="rounded-xl border border-[#E2E8F0] bg-white p-4">
          <h2 className="mb-3 text-[16px] font-semibold">{ku.categories}</h2>
          <div className="grid gap-2 sm:grid-cols-2">
            {categories.map(({ tagId, count, icon: Icon, color }) => (
              <button
                key={tagId}
                type="button"
                className={`rounded-xl border p-3 text-left ${scope === tagId ? "border-[#3B82F6]" : "border-[#E2E8F0]"}`}
                onClick={() => setScope(tagId)}
              >
                <div className={`mb-2 h-fit w-fit rounded-lg p-2 ${color}`}>
                  <Icon className="h-4 w-4" />
                </div>
                <p className="text-[14px] font-medium">{ku.tags[tagId]}</p>
                <p className="text-[12px] text-[#64748B]">{ku.articlesCount(count)}</p>
              </button>
            ))}
          </div>
        </article>
      </div>

      <Modal open={Boolean(selectedArticle)} title={selectedArticle ? articleTitle(selectedArticle) : ""} onClose={() => setSelectedArticle(null)}>
        {selectedArticle ? (
          <div className="space-y-2 text-[14px]">
            <span className="rounded-full bg-[#EFF6FF] px-2 py-1 text-[11px] text-[#3B82F6]">{ku.tags[selectedArticle.tagId]}</span>
            <p className="text-[12px] text-[#94A3B8]">{selectedArticle.date}</p>
            <div className="max-h-[60vh] overflow-y-auto whitespace-pre-wrap leading-relaxed text-[#475569]">{articleBody(selectedArticle)}</div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
