import type { Metadata } from "next";
import Link from "next/link";
import DoodleIcon from "@/components/ui/DoodleIcon";
import ProjectCard from "@/components/card/ProjectCard";
import { PROJECTS } from "@/config/projects";
import styles from "./Projects.module.css";

export const metadata: Metadata = {
  title: "项目",
  description: "Elemen 的个人项目、小工具与实验。",
};

export default function ProjectsPage() {
  return (
    <main id="main-content" className={styles.page}>
      <header className={styles.intro}>
        <DoodleIcon name="projects" className={styles.headingIcon} />
        <div><h1 lang="en">projects</h1><p>把想法，慢慢做成东西。</p></div>
      </header>
      <section aria-label="项目列表">
        {PROJECTS.length > 0 ? PROJECTS.map((project) => <ProjectCard key={project.name} project={project} />) : (
          <div className={styles.empty}>
            <h2>项目正在整理中</h2>
            <p>做过的小工具和实验，会陆续放在这里。</p>
            <a href="https://github.com/404ll" target="_blank" rel="noreferrer" lang="en">find me on github</a>
          </div>
        )}
      </section>
      <footer className={styles.footer}><Link href="/" lang="en">back home</Link><span lang="en">copyright © {new Date().getFullYear()}, elemen.</span></footer>
    </main>
  );
}
