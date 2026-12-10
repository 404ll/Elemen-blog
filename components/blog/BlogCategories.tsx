import Link from "next/link";
import { CATEGORIES } from "@/constant";
import type { Post } from "@/types";
import styles from "@/app/(site)/blog/BlogClient.module.css";

const categoryOrder = ["frontend", "backend", "ai", "algorithm", "web3", "note"] as const;

export default function BlogCategories({ posts, activeCategory = "all", onCategoryChange }: {
  posts: Post[];
  activeCategory?: string;
  onCategoryChange?: (category: string) => void;
}) {
  const topics = [
    { key: "all", name: "all", count: posts.length },
    ...categoryOrder.map((key) => ({ key, name: CATEGORIES[key].name.toLowerCase(), count: posts.filter((post) => post.category === key).length })).filter((topic) => topic.count > 0 || topic.key === activeCategory),
  ];

  return (
    <nav className={styles.filters} data-upside="filters" aria-label="博客分类">
      {topics.map((topic) => {
        const label = <><span>{topic.name}</span><span>{topic.count}</span></>;
        return onCategoryChange
          ? <button key={topic.key} type="button" aria-pressed={activeCategory === topic.key} onClick={() => onCategoryChange(topic.key)}>{label}</button>
          : <Link key={topic.key} href={topic.key === "all" ? "/blog" : `/blog/${topic.key}`} aria-current={activeCategory === topic.key ? "page" : undefined}>{label}</Link>;
      })}
    </nav>
  );
}
