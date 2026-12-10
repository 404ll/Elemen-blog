import Link from "next/link";
import { PROFILE } from "@/config/profile";
import DoodleIcon from "@/components/ui/DoodleIcon";
import { HOME_LINKS } from "@/components/home/links";
import styles from "./HomeClient.module.css";

export default function HomeClient() {
  const title = <>elemen&apos;s <em>utopia</em>.</>;
  return (
    <main id="main-content" className={styles.page}>
      <section className={styles.center} aria-labelledby="home-title">
        <h1 id="home-title" data-upside="headline" lang="en" aria-label="elemen 的乌托邦">{title}<span className={styles.titleReflection} data-upside="title-reflection" aria-hidden="true"><span>{title}</span></span></h1>
        <nav className={styles.directory} aria-label="探索我的小站">
          {HOME_LINKS.map((item) => (
            <Link key={item.href} href={item.href} className={styles.item} data-upside="portal" data-color={item.color} aria-label={`${item.label} · ${item.title}`}>
              <DoodleIcon name={item.icon} />
              <span lang="en">{item.label}</span>
              <span className={styles.hint} aria-hidden="true">{item.title}</span>
              <span className={styles.reflection} data-upside="icon-reflection" aria-hidden="true"><DoodleIcon name={item.icon} /></span>
            </Link>
          ))}
        </nav>
      </section>
      <footer className={styles.footer} aria-label="社交链接" lang="en">
        <a href="https://github.com/404ll" target="_blank" rel="noreferrer">github</a>
        <a href={`mailto:${PROFILE.email}`}>email</a>
        <a href="https://github.com/404ll/Elemen-blog" target="_blank" rel="noreferrer">source</a>
      </footer>
    </main>
  );
}
