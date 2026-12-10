import ArticleCategory from "@/components/card/ArticleCategory";
import { CATEGORIES } from "@/constant";
import { allBlogPosts } from "@/server/cms/posts";
export const dynamic = "force-dynamic";
import { notFound } from "next/navigation";


export default async function BlogCategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category: categoryKey } = await params;
  const meta = CATEGORIES[categoryKey as keyof typeof CATEGORIES];

  if (!meta) {
    return notFound();
  }

  const allPosts = await allBlogPosts();
  const posts = allPosts.filter((post) => post.category === categoryKey);

  return <ArticleCategory name={meta.name} posts={posts} allPosts={allPosts} />;
}
