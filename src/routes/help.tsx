import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { BookOpen, Search, ArrowLeft } from "lucide-react";
import {
  getCategories,
  getArticles,
  searchArticles,
  type KbCategory,
  type KbArticle,
} from "../lib/knowledge-base";
import { ChatWidget } from "../components/ChatWidget";

export const Route = createFileRoute("/help")({
  component: HelpPage,
});

function HelpPage() {
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<KbCategory | null>(null);
  const [selectedArticle, setSelectedArticle] = useState<KbArticle | null>(null);

  const categories = getCategories();

  const searchResults = query.length > 0 ? searchArticles(query) : [];
  const categoryArticles = selectedCategory ? getArticles(selectedCategory.id).filter((a) => a.published) : [];

  function handleCategoryClick(cat: KbCategory) {
    setSelectedCategory(cat);
    setSelectedArticle(null);
    setQuery("");
  }

  function handleArticleClick(article: KbArticle) {
    setSelectedArticle(article);
  }

  function backToCategory() {
    setSelectedArticle(null);
  }

  function backToHome() {
    setSelectedCategory(null);
    setSelectedArticle(null);
    setQuery("");
  }

  return (
    <div className="min-h-screen bg-zinc-50">
      <header className="border-b border-border bg-white">
        <div className="mx-auto flex h-14 max-w-4xl items-center justify-between px-4">
          <button onClick={backToHome} className="font-mono text-xs font-bold uppercase italic tracking-tighter text-foreground hover:opacity-70">
            Patton Top Desk
          </button>
          <div className="flex items-center gap-4">
            <Link to="/portal" className="text-xs text-muted-foreground hover:text-foreground">Submit a ticket</Link>
            <Link to="/login" className="rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground hover:opacity-90">Agent Login</Link>
          </div>
        </div>
      </header>

      <div className="border-b border-border bg-white py-12">
        <div className="mx-auto max-w-2xl px-4 text-center">
          <h1 className="mb-6 text-3xl font-bold text-foreground">How can we help?</h1>
          <div className="relative">
            <Search className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={query}
              onChange={(e) => { setQuery(e.target.value); setSelectedCategory(null); setSelectedArticle(null); }}
              placeholder="Search help articles…"
              className="w-full rounded-xl border border-border bg-zinc-50 py-3 pl-11 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>
        </div>
      </div>

      <main className="mx-auto max-w-4xl px-4 py-10">
        {query.length > 0 ? (
          <div>
            <p className="mb-4 font-mono text-xs font-bold uppercase tracking-widest text-muted-foreground">
              {searchResults.length} result{searchResults.length !== 1 ? "s" : ""} for "{query}"
            </p>
            {searchResults.length === 0 ? (
              <div className="rounded-xl border border-border bg-white p-10 text-center">
                <p className="text-sm font-semibold text-foreground">No articles found</p>
                <p className="mt-1 text-xs text-muted-foreground">Try different keywords or browse by category below.</p>
                <button onClick={() => setQuery("")} className="mt-3 text-xs text-primary underline">Clear search</button>
              </div>
            ) : (
              <div className="space-y-2">
                {searchResults.map((article) => (
                  <button
                    key={article.id}
                    onClick={() => { setSelectedArticle(article); }}
                    className="w-full rounded-xl border border-border bg-white p-4 text-left transition-colors hover:border-primary/20 hover:bg-primary/5"
                  >
                    <p className="text-sm font-semibold text-foreground">{article.title}</p>
                    <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{article.body}</p>
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : selectedArticle ? (
          <div>
            <button
              onClick={selectedCategory ? backToCategory : backToHome}
              className="mb-5 flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="size-3.5" />
              Back
            </button>
            <div className="rounded-2xl border border-border bg-white p-8">
              <h2 className="mb-6 text-xl font-bold text-foreground">{selectedArticle.title}</h2>
              <div className="prose prose-sm max-w-none">
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground">{selectedArticle.body}</p>
              </div>
            </div>
          </div>
        ) : selectedCategory ? (
          <div>
            <button onClick={backToHome} className="mb-5 flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground">
              <ArrowLeft className="size-3.5" />
              All categories
            </button>
            <h2 className="mb-4 text-lg font-bold text-foreground">{selectedCategory.name}</h2>
            {categoryArticles.length === 0 ? (
              <div className="rounded-xl border border-border bg-white p-10 text-center">
                <p className="text-sm font-semibold text-foreground">No articles yet</p>
                <p className="mt-1 text-xs text-muted-foreground">Check back later for articles in this category.</p>
              </div>
            ) : (
              <div className="space-y-2">
                {categoryArticles.map((article) => (
                  <button
                    key={article.id}
                    onClick={() => handleArticleClick(article)}
                    className="w-full rounded-xl border border-border bg-white p-4 text-left transition-colors hover:border-primary/20 hover:bg-primary/5"
                  >
                    <p className="text-sm font-semibold text-foreground">{article.title}</p>
                    <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{article.body}</p>
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div>
            {categories.length === 0 ? (
              <div className="rounded-xl border border-border bg-white p-10 text-center">
                <p className="text-sm font-semibold text-foreground">Help content coming soon.</p>
                <p className="mt-1 text-xs text-muted-foreground">Check back later.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {categories.map((cat) => {
                  const count = getArticles(cat.id).filter((a) => a.published).length;
                  return (
                    <button
                      key={cat.id}
                      onClick={() => handleCategoryClick(cat)}
                      className="rounded-xl border border-border bg-white p-5 text-left transition-colors hover:border-primary/20 hover:bg-primary/5"
                    >
                      <div className="mb-3 grid size-10 place-items-center rounded-xl bg-primary/8">
                        <BookOpen className="size-5 text-primary" />
                      </div>
                      <p className="text-sm font-bold text-foreground">{cat.name}</p>
                      <p className="mt-1 font-mono text-[10px] text-muted-foreground">{count} article{count !== 1 ? "s" : ""}</p>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </main>
      <ChatWidget />
    </div>
  );
}
