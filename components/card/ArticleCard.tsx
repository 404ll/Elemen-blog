import Link from "next/link";
import type { Post } from "@/types";
import styles from "./ArticleCard.module.css";

const dateFormatter = new Intl.DateTimeFormat("en-CA", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  timeZone: "Asia/Shanghai",
});

export default function ArticleCard({ post, displayDate = post.date }: { post: Post; displayDate?: string }) {
  return (
    <article className={styles.card} data-upside="entry">
      <div className={styles.date}>{displayDate && <time dateTime={displayDate}>{dateFormatter.format(new Date(displayDate))}</time>}</div>
      <h3 className={styles.title}><Link href={`/blog/${post.slug}`} className={styles.articleLink}>{post.title}</Link></h3>
    </article>
  );
}
