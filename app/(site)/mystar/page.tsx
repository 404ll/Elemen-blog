import type { Metadata } from "next";
import Link from "next/link";
import DoodleIcon from "@/components/ui/DoodleIcon";
import RepositoryCard from "@/components/card/RepositoryCard";
import { MYSTAR_REPOSITORIES } from "@/config/mystar";
import styles from "./Mystar.module.css";

export const metadata: Metadata = {
  title: "Mystar · GitHub 仓库收藏",
  description: "收藏值得学习和反复翻看的 GitHub 仓库，记下推荐理由。",
};

export default function MystarPage() {
  return (
    <main id="main-content" className={styles.page}>
      <header className={styles.intro}>
        <DoodleIcon name="mystar" className={styles.headingIcon} />
        <div lang="en"><h1>Mystar</h1><div className={styles.shelfMeta}><span className={styles.topic}>AI</span><span>{MYSTAR_REPOSITORIES.length} repos</span></div></div>
      </header>
      <section className={styles.grid} aria-label="GitHub 仓库收藏">
        {MYSTAR_REPOSITORIES.map((repository) => <RepositoryCard key={repository.repo} repository={repository} />)}
      </section>
      <footer className={styles.footer}><Link href="/" lang="en">back home</Link><span lang="en">copyright © {new Date().getFullYear()}, elemen.</span></footer>
    </main>
  );
}
