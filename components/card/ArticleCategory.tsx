import ArticleList from "./ArticleList";
import DoodleIcon from "@/components/ui/DoodleIcon";
import BlogCategories from "@/components/blog/BlogCategories";
import { CATEGORIES } from "@/constant";
import Link from "next/link";
import type { Post } from "@/types";
import styles from "@/app/(site)/blog/BlogClient.module.css";

export default function ArticleCategory({ name, posts, allPosts }: { name: string; posts: Post[]; allPosts: Post[] }) {
  const category = Object.entries(CATEGORIES).find(([, meta]) => meta.name === name)?.[0];
  return (
    <main id="main-content" className={styles.page}>
      <div className={styles.container}>
        <header className={styles.intro}>
          <DoodleIcon name="blog" className={styles.headingIcon} />
          <div><h1 lang="en">blog</h1><p className={styles.deck}>写代码，也记下一点自己的想法。</p></div>
        </header>
        <BlogCategories posts={allPosts} activeCategory={category} />
        <p className={styles.resultCount}>{name} · {posts.length} 篇文章</p>
        <h2 className="sr-only">{name} 文章列表</h2>
        <ArticleList posts={posts} />
        <footer className={styles.footer}><Link href="/blog" lang="en">all posts</Link><span lang="en">copyright © {new Date().getFullYear()}, elemen.</span></footer>
      </div>
    </main>
  );
}
