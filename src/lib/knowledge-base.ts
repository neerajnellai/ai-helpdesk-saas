const CAT_KEY = "ptd_kb_categories";
const ART_KEY = "ptd_kb_articles";

export interface KbCategory {
  id: string;
  name: string;
  icon: string;
  createdAt: string;
}

export interface KbArticle {
  id: string;
  categoryId: string;
  title: string;
  body: string;
  published: boolean;
  createdAt: string;
  updatedAt: string;
}

export function getCategories(): KbCategory[] {
  if (typeof window === "undefined") return [];
  try { return JSON.parse(localStorage.getItem(CAT_KEY) ?? "[]"); }
  catch { return []; }
}

export function saveCategory(cat: KbCategory): void {
  const all = getCategories();
  const idx = all.findIndex((c) => c.id === cat.id);
  if (idx >= 0) all[idx] = cat; else all.push(cat);
  localStorage.setItem(CAT_KEY, JSON.stringify(all));
}

export function deleteCategory(id: string): void {
  localStorage.setItem(CAT_KEY, JSON.stringify(getCategories().filter((c) => c.id !== id)));
  localStorage.setItem(ART_KEY, JSON.stringify(getArticles().filter((a) => a.categoryId !== id)));
}

export function getArticles(categoryId?: string): KbArticle[] {
  if (typeof window === "undefined") return [];
  try {
    const all = JSON.parse(localStorage.getItem(ART_KEY) ?? "[]") as KbArticle[];
    return categoryId ? all.filter((a) => a.categoryId === categoryId) : all;
  } catch { return []; }
}

export function saveArticle(art: KbArticle): void {
  const all = getArticles();
  const idx = all.findIndex((a) => a.id === art.id);
  if (idx >= 0) all[idx] = art; else all.push(art);
  localStorage.setItem(ART_KEY, JSON.stringify(all));
}

export function deleteArticle(id: string): void {
  localStorage.setItem(ART_KEY, JSON.stringify(getArticles().filter((a) => a.id !== id)));
}

export function searchArticles(q: string): KbArticle[] {
  const lower = q.toLowerCase();
  return getArticles().filter(
    (a) => a.published && (a.title.toLowerCase().includes(lower) || a.body.toLowerCase().includes(lower))
  );
}
