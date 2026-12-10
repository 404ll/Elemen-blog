'use client';
import ArticleList from "@/components/card/ArticleList";
import DoodleIcon from "@/components/ui/DoodleIcon";
import BlogCategories from "@/components/blog/BlogCategories";
import Link from "next/link";
import { useState, useMemo, useDeferredValue } from "react";
import Fuse from "fuse.js";
import { Search, X } from "lucide-react";
import type { Post } from "@/types";
import styles from "./BlogClient.module.css";

type BlogClientProps = {
  posts: Post[];
  initialSearchTerm?: string;
};

const PAGE_SIZE = 24;

export default function BlogClient({ posts, initialSearchTerm = "" }: BlogClientProps) {
  const [searchTerm, setSearchTerm] = useState(initialSearchTerm);
  const [category, setCategory] = useState("all");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [searchOpen, setSearchOpen] = useState(Boolean(initialSearchTerm));
  const deferredSearch = useDeferredValue(searchTerm);
  const fuse = useMemo(() => new Fuse(posts, {
    keys: ['title', 'subtitle', 'excerpt', 'category', 'tags'],
    threshold: 0.3,
    ignoreLocation: true,
  }), [posts]);
  const filteredPosts = useMemo(() => {
    const results = deferredSearch.trim() ? fuse.search(deferredSearch).map((result) => result.item) : posts;
    return category === "all" ? results : results.filter((post) => post.category === category);
  }, [deferredSearch, fuse, posts, category]);
  const visiblePosts = filteredPosts.slice(0, visibleCount);
  const isFiltered = category !== "all" || searchTerm.trim().length > 0;

  return (
    <main id="main-content" className={styles.page}>
      <div className={styles.container}>
        <header className={styles.intro}>
          <DoodleIcon name="blog" className={styles.headingIcon} />
          <div><h1 lang="en">blog</h1><p className={styles.deck}>写代码，也记下一点自己的想法。</p></div>
          <button type="button" className={styles.searchToggle} aria-label="搜索文章" aria-expanded={searchOpen} aria-controls="archive-search" onClick={() => setSearchOpen((open) => !open)}>{searchOpen ? <X size={20} aria-hidden="true" /> : <Search size={20} aria-hidden="true" />}{searchTerm.trim() && <span className="sr-only">（搜索已启用）</span>}</button>
        </header>
        {searchOpen && (
          <div id="archive-search" className={styles.searchPanel}>
            <div className={styles.search}><Search size={17} aria-hidden="true" /><label htmlFor="article-search" className="sr-only">搜索文章</label><input id="article-search" name="q" type="search" placeholder="搜索文章…" autoComplete="off" value={searchTerm} onChange={(event) => { setSearchTerm(event.target.value); setVisibleCount(PAGE_SIZE); }} />{searchTerm && <button type="button" aria-label="清空搜索" onClick={() => { setSearchTerm(""); setVisibleCount(PAGE_SIZE); }}><X size={16} aria-hidden="true" /></button>}</div>
          </div>
        )}
        <BlogCategories posts={posts} activeCategory={category} onCategoryChange={(key) => { setCategory(key); setVisibleCount(PAGE_SIZE); }} />
        <section aria-label="文章列表" aria-busy={searchTerm !== deferredSearch}>
          {isFiltered && <p className={styles.resultCount} role="status">找到 {filteredPosts.length} 篇文章</p>}
          {visiblePosts.length > 0 ? <ArticleList posts={visiblePosts} /> : <div className={styles.empty}><h2>没有找到相关文章</h2><p>换一个关键词，或清除筛选。</p><button type="button" onClick={() => { setSearchTerm(""); setCategory("all"); setVisibleCount(PAGE_SIZE); }}>查看全部文章</button></div>}
          {visibleCount < filteredPosts.length ? <div className={styles.more}><button type="button" onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}>继续翻阅</button><span>已展示 {visiblePosts.length} / {filteredPosts.length} 篇</span></div> : null}
        </section>
        <footer className={styles.footer}><Link href="/" lang="en">back home</Link><span lang="en">copyright © {new Date().getFullYear()}, elemen.</span></footer>
      </div>
    </main>
  );
}
