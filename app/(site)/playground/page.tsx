import type { Metadata } from "next";
import Link from "next/link";
import DoodleIcon from "@/components/ui/DoodleIcon";
import PixelTurntable from "@/components/playground/PixelTurntable";
import styles from "./Playground.module.css";

export const metadata: Metadata = {
  title: "Playground · 有趣的小玩意",
  description: "Elemen 的小小游乐场，收纳像素唱机、交互实验和有趣的小玩意。",
};

export default function PlaygroundPage() {
  return (
    <main id="main-content" className={styles.page}>
      <header className={styles.intro}>
        <DoodleIcon name="playground" className={styles.headingIcon} />
        <div lang="en"><h1>playground</h1><p>Little things, just for fun.</p></div>
      </header>
      <section aria-label="有趣的小玩意">
        <article id="pixel-turntable" className={styles.toy}>
          <header className={styles.toyHeading} lang="en">
            <span className={styles.number}>01</span>
            <div><h2>pixel turntable</h2><p>Drop the needle. Stay for a song.</p></div>
          </header>
          <div className={styles.toyStage}><PixelTurntable /></div>
          <p className={styles.hint} lang="en">Click to play. Keep it on while you explore.</p>
        </article>
      </section>
      <footer className={styles.footer}><Link href="/" lang="en">back home</Link><span lang="en">copyright © {new Date().getFullYear()}, elemen.</span></footer>
    </main>
  );
}
