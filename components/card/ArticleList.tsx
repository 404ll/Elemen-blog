import ArticleCard from "./ArticleCard";
import type { Post } from "@/types";

export default function ArticleList({ posts }: { posts: Post[] }) {
  if (!posts.length) {
    return <p className="border-t border-[var(--site-line)] py-12 text-center text-sm text-[var(--site-muted)]">这里暂时还没有文章。</p>;
  }

  return (
    <ol className="border-t border-[var(--site-line)] pt-1">
      {posts.map((post) => <li key={post.slug} className="min-w-0"><ArticleCard post={post} /></li>)}
    </ol>
  );
}
