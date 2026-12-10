import Link from "next/link";
import styles from "./ProjectCard.module.css";

export type Project = {
  name: string;
  description: string;
  url?: string;
  repo?: string;
  source?: string;
  article?: string;
  tags?: string[];
};

interface ProjectCardProps {
  project: Project;
}

export default function ProjectCard({ project }: ProjectCardProps) {
  const { name, description, url, repo, source, article, tags = [] } = project;

  return (
    <article className={styles.card} data-upside="panel">
      {source && <p className={styles.source}>{source}</p>}
      <h2>{name}</h2>
      <p className={styles.description}>{description}</p>
      {tags.length > 0 && <ul className={styles.tags} aria-label="技术栈">{tags.map((tag) => <li key={tag}>{tag}</li>)}</ul>}
      {(url || repo || article) && <div className={styles.links}>
        {url && <a href={url} target="_blank" rel="noreferrer">查看项目</a>}
        {repo && <a href={repo} target="_blank" rel="noreferrer">源代码</a>}
        {article && <Link href={article}>开发记录</Link>}
      </div>}
    </article>
  );
}
