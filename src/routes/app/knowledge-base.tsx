import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Trash2, Pencil, Plus, X, BookOpen } from "lucide-react";
import {
  getCategories,
  saveCategory,
  deleteCategory,
  getArticles,
  saveArticle,
  deleteArticle,
  type KbCategory,
  type KbArticle,
} from "../../lib/knowledge-base";

export const Route = createFileRoute("/app/knowledge-base")({
  component: KnowledgeBasePage,
});

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function KnowledgeBasePage() {
  const [categories, setCategories] = useState<KbCategory[]>(() => getCategories());
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [articles, setArticles] = useState<KbArticle[]>(() => getArticles());
  const [showNewCat, setShowNewCat] = useState(false);
  const [newCatName, setNewCatName] = useState("");
  const [editingArticle, setEditingArticle] = useState<KbArticle | null>(null);
  const [isCreatingArticle, setIsCreatingArticle] = useState(false);

  const [articleTitle, setArticleTitle] = useState("");
  const [articleBody, setArticleBody] = useState("");
  const [articlePublished, setArticlePublished] = useState(false);

  const selectedCategory = categories.find((c) => c.id === selectedCategoryId) ?? null;
  const categoryArticles = articles.filter((a) => a.categoryId === selectedCategoryId);

  function handleAddCategory() {
    if (!newCatName.trim()) return;
    const cat: KbCategory = {
      id: Date.now().toString(),
      name: newCatName.trim(),
      icon: "📁",
      createdAt: new Date().toISOString(),
    };
    saveCategory(cat);
    setCategories(getCategories());
    setNewCatName("");
    setShowNewCat(false);
  }

  function handleDeleteCategory(id: string) {
    deleteCategory(id);
    setCategories(getCategories());
    setArticles(getArticles());
    if (selectedCategoryId === id) {
      setSelectedCategoryId(null);
      setEditingArticle(null);
      setIsCreatingArticle(false);
    }
  }

  function startNewArticle() {
    setEditingArticle(null);
    setArticleTitle("");
    setArticleBody("");
    setArticlePublished(false);
    setIsCreatingArticle(true);
  }

  function startEditArticle(article: KbArticle) {
    setEditingArticle(article);
    setArticleTitle(article.title);
    setArticleBody(article.body);
    setArticlePublished(article.published);
    setIsCreatingArticle(false);
  }

  function handleSaveArticle() {
    if (!articleTitle.trim() || !selectedCategoryId) return;
    const now = new Date().toISOString();
    const art: KbArticle = editingArticle
      ? { ...editingArticle, title: articleTitle.trim(), body: articleBody.trim(), published: articlePublished, updatedAt: now }
      : {
          id: Date.now().toString(),
          categoryId: selectedCategoryId,
          title: articleTitle.trim(),
          body: articleBody.trim(),
          published: articlePublished,
          createdAt: now,
          updatedAt: now,
        };
    saveArticle(art);
    setArticles(getArticles());
    setEditingArticle(null);
    setIsCreatingArticle(false);
  }

  function handleDeleteArticle(id: string) {
    deleteArticle(id);
    setArticles(getArticles());
    setEditingArticle(null);
    setIsCreatingArticle(false);
  }

  function cancelArticleEdit() {
    setEditingArticle(null);
    setIsCreatingArticle(false);
  }

  const showEditor = editingArticle !== null || isCreatingArticle;

  return (
    <div className="flex h-full overflow-hidden">
      {/* Left panel: categories */}
      <div className="flex w-60 shrink-0 flex-col border-r border-border bg-white">
        <div className="flex h-14 items-center justify-between border-b border-border px-4">
          <span className="font-mono text-xs font-bold uppercase tracking-widest text-foreground">
            Knowledge Base
          </span>
        </div>
        <div className="flex-1 overflow-y-auto p-2">
          <div className="mb-2">
            {showNewCat ? (
              <div className="space-y-1.5 rounded-lg border border-border p-2">
                <input
                  autoFocus
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") handleAddCategory(); if (e.key === "Escape") { setShowNewCat(false); setNewCatName(""); } }}
                  placeholder="Category name…"
                  className="w-full rounded border border-border bg-zinc-50 px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-primary"
                />
                <div className="flex gap-1">
                  <button onClick={handleAddCategory} className="flex-1 rounded bg-primary px-2 py-1 text-[10px] font-semibold text-primary-foreground hover:opacity-90">
                    Save
                  </button>
                  <button onClick={() => { setShowNewCat(false); setNewCatName(""); }} className="flex-1 rounded border border-border px-2 py-1 text-[10px] text-muted-foreground hover:bg-zinc-50">
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setShowNewCat(true)}
                className="flex w-full items-center gap-1.5 rounded-md px-2 py-1.5 text-xs text-muted-foreground hover:bg-zinc-50 hover:text-foreground"
              >
                <Plus className="size-3.5" />
                New Category
              </button>
            )}
          </div>

          <ul className="space-y-0.5">
            {categories.map((cat) => {
              const count = articles.filter((a) => a.categoryId === cat.id).length;
              return (
                <li key={cat.id} className="group relative">
                  <button
                    onClick={() => { setSelectedCategoryId(cat.id); setEditingArticle(null); setIsCreatingArticle(false); }}
                    className={`flex w-full items-center gap-2 rounded-md px-2 py-2 text-left text-sm transition-colors hover:bg-zinc-50 ${selectedCategoryId === cat.id ? "bg-primary/8 font-semibold text-primary" : "text-foreground"}`}
                  >
                    <BookOpen className="size-3.5 shrink-0 text-muted-foreground" />
                    <span className="flex-1 truncate">{cat.name}</span>
                    <span className="font-mono text-[10px] text-muted-foreground">{count}</span>
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); handleDeleteCategory(cat.id); }}
                    className="absolute right-1 top-1/2 -translate-y-1/2 hidden size-5 items-center justify-center rounded text-muted-foreground hover:bg-zinc-100 hover:text-destructive group-hover:flex"
                  >
                    <X className="size-3" />
                  </button>
                </li>
              );
            })}
            {categories.length === 0 && !showNewCat && (
              <p className="px-2 py-4 text-center text-xs text-muted-foreground">No categories yet.</p>
            )}
          </ul>
        </div>
      </div>

      {/* Right panel */}
      <div className="flex min-w-0 flex-1 flex-col">
        {!selectedCategory ? (
          <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
            <div className="grid size-14 place-items-center rounded-2xl border border-border bg-white shadow-sm">
              <BookOpen className="size-6 text-muted-foreground" />
            </div>
            <div>
              <p className="font-semibold text-foreground">Select a category</p>
              <p className="mt-1 text-sm text-muted-foreground">Choose a category from the left to manage articles.</p>
            </div>
          </div>
        ) : showEditor ? (
          <div className="flex h-full flex-col">
            <div className="flex h-14 items-center gap-3 border-b border-border bg-white px-5">
              <button
                onClick={cancelArticleEdit}
                className="font-mono text-[10px] text-muted-foreground hover:text-foreground"
              >
                ← Back
              </button>
              <span className="font-mono text-xs font-bold uppercase tracking-widest text-foreground">
                {editingArticle ? "Edit Article" : "New Article"}
              </span>
            </div>
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              <input
                autoFocus
                value={articleTitle}
                onChange={(e) => setArticleTitle(e.target.value)}
                placeholder="Article title…"
                className="w-full rounded-xl border border-border bg-white px-4 py-3 text-lg font-semibold text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
              <div className="flex items-center gap-3">
                <label className="flex cursor-pointer items-center gap-2">
                  <div
                    onClick={() => setArticlePublished((p) => !p)}
                    className={`relative h-5 w-9 rounded-full transition-colors ${articlePublished ? "bg-primary" : "bg-zinc-200"}`}
                  >
                    <span className={`absolute top-0.5 size-4 rounded-full bg-white shadow transition-transform ${articlePublished ? "translate-x-4" : "translate-x-0.5"}`} />
                  </div>
                  <span className="text-xs font-semibold text-foreground">{articlePublished ? "Published" : "Draft"}</span>
                </label>
              </div>
              <textarea
                value={articleBody}
                onChange={(e) => setArticleBody(e.target.value)}
                placeholder="Write article content…"
                rows={12}
                className="w-full resize-none rounded-xl border border-border bg-white px-4 py-3 font-mono text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>
            <div className="flex items-center justify-between border-t border-border bg-white px-5 py-3">
              <div>
                {editingArticle && (
                  <button
                    onClick={() => handleDeleteArticle(editingArticle.id)}
                    className="flex items-center gap-1.5 rounded-lg border border-destructive/30 px-3 py-1.5 text-xs text-destructive hover:bg-destructive/5"
                  >
                    <Trash2 className="size-3.5" />
                    Delete Article
                  </button>
                )}
              </div>
              <div className="flex gap-2">
                <button onClick={cancelArticleEdit} className="rounded-lg border border-border px-4 py-2 text-sm text-muted-foreground hover:bg-zinc-50">
                  Cancel
                </button>
                <button
                  onClick={handleSaveArticle}
                  disabled={!articleTitle.trim()}
                  className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-40"
                >
                  Save Article
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex h-full flex-col">
            <div className="flex h-14 items-center gap-3 border-b border-border bg-white px-5">
              <h2 className="font-mono text-xs font-bold uppercase tracking-widest text-foreground">
                {selectedCategory.name}
              </h2>
              <span className="rounded bg-primary/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-primary">
                {categoryArticles.length}
              </span>
              <button
                onClick={startNewArticle}
                className="ml-auto flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground hover:opacity-90"
              >
                <Plus className="size-3.5" />
                New Article
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5">
              {categoryArticles.length === 0 ? (
                <div className="flex flex-col items-center gap-3 py-16 text-center">
                  <p className="text-sm font-semibold text-foreground">No articles yet</p>
                  <p className="text-xs text-muted-foreground">Create your first article in this category.</p>
                  <button
                    onClick={startNewArticle}
                    className="flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground hover:opacity-90"
                  >
                    <Plus className="size-3.5" />
                    New Article
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  {categoryArticles.map((article) => (
                    <div key={article.id} className="flex items-start gap-3 rounded-xl border border-border bg-white p-4 transition-colors hover:border-primary/20">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <p className="text-sm font-semibold text-foreground truncate">{article.title}</p>
                          <span className={`shrink-0 rounded border px-1 py-0.5 font-mono text-[9px] font-bold uppercase ${article.published ? "border-green-200 bg-green-50 text-green-700" : "border-zinc-200 bg-zinc-100 text-zinc-500"}`}>
                            {article.published ? "Published" : "Draft"}
                          </span>
                        </div>
                        <p className="font-mono text-[10px] text-muted-foreground">
                          Updated {formatDate(article.updatedAt)}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          onClick={() => startEditArticle(article)}
                          className="flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-zinc-100 hover:text-foreground"
                        >
                          <Pencil className="size-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteArticle(article.id)}
                          className="flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-zinc-100 hover:text-destructive"
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
