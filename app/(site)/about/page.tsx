import Image from "next/image";
import Link from "next/link";
import { PROFILE } from "@/config/profile";
import DoodleIcon from "@/components/ui/DoodleIcon";
import AbilityRadar from "@/components/about/AbilityRadar";
import styles from "./About.module.css";

export default function AboutPage() {
  return (
    <main id="main-content" className={styles.page}>
      <header className={styles.intro}><DoodleIcon name="whoami" /><div><h1 lang="en">whoami</h1><p>关于这个小站，也关于我。</p></div></header>
      <section className={styles.profile} aria-labelledby="profile-title">
        {PROFILE.avatar && <Image src={PROFILE.avatar} alt={PROFILE.name} width={76} height={76} className={styles.avatar} />}
        <div><h2 id="profile-title">hello, i&apos;m {PROFILE.name.toLowerCase()}.</h2><p>{PROFILE.location} · <a href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a></p></div>
      </section>
      <p className={styles.bio}>{PROFILE.bio}</p>
      <p className={styles.tags}>{PROFILE.tags.map((tag) => <span key={tag.label}>{tag.label}</span>)}</p>
      <div className={styles.expertise}>
        <section className={styles.section} aria-labelledby="skills-title">
          <h2 id="skills-title" lang="en">tech stack</h2>
          <p className={styles.sectionNote} lang="en">Things I build with.</p>
          <div className={styles.skillGroups}>
            {PROFILE.skills.map((group) => <div key={group.name} className={styles.techGroup} data-upside="entry" data-color={group.color} lang="en"><DoodleIcon name={group.icon} className={styles.stackIcon} /><div><h3>{group.name}</h3><ul className={styles.skills} aria-label={group.name}>{group.items.map((skill) => <li key={skill}>{skill}</li>)}</ul></div></div>)}
          </div>
        </section>
        <section className={styles.section} aria-labelledby="radar-title">
          <h2 id="radar-title" lang="en">skills radar</h2>
          <p className={styles.sectionNote} lang="en">A little map of what I do.</p>
          <AbilityRadar abilities={PROFILE.abilities} />
        </section>
      </div>
      <footer className={styles.footer}><Link href="/" lang="en">back home</Link><span lang="en">copyright © {new Date().getFullYear()}, elemen.</span></footer>
    </main>
  );
}
