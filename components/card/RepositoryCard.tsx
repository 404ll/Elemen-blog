import type { StarredRepository } from "@/config/mystar";
import DoodleIcon from "@/components/ui/DoodleIcon";
import styles from "./RepositoryCard.module.css";

export default function RepositoryCard({ repository }: { repository: StarredRepository }) {
  return (
    <article className={styles.card} data-upside="panel">
      <a className={styles.link} href={`https://github.com/${repository.repo}`} target="_blank" rel="noreferrer" aria-label={`${repository.name} · ${repository.repo} GitHub 仓库（新窗口）`}>
        <div className={styles.heading}>
          <DoodleIcon name="mystar" className={styles.marker} />
          <h2 lang="en">{repository.name}</h2>
          <svg className={styles.arrow} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 18 12-12M6 6l12-.5L18 18" /></svg>
        </div>
        <p className={styles.path} lang="en">{repository.repo}</p>
        {repository.tags && repository.tags.length > 0 && <ul className={styles.tags} aria-label="仓库标签" lang="en">{repository.tags.map((tag) => <li key={tag}>{tag}</li>)}</ul>}
      </a>
    </article>
  );
}
