"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Mail, MapPin, X } from "lucide-react";
import { useTheme } from "next-themes";
import { useRef, useSyncExternalStore } from "react";
import { PROFILE } from "@/config/profile";
import { AnimatedThemeToggler } from "@/components/magicui/animated-theme-toggler";
import styles from "./Navbar.module.css";

const subscribe = () => () => {};
const clientSnapshot = () => true;
const serverSnapshot = () => false;

export default function Navbar() {
  const pathname = usePathname();
  const { resolvedTheme, setTheme } = useTheme();
  const cardRef = useRef<HTMLDialogElement>(null);
  const mounted = useSyncExternalStore(subscribe, clientSnapshot, serverSnapshot);

  if (pathname === "/admin" || pathname.startsWith("/admin/")) return null;

  const isHome = pathname === "/";
  const section = pathname.startsWith("/blog") ? { label: "blog", href: "/blog" }
    : pathname.startsWith("/projects") ? { label: "projects", href: "/projects" }
    : pathname.startsWith("/mystar") ? { label: "Mystar", href: "/mystar" }
    : pathname.startsWith("/playground") ? { label: "playground", href: "/playground" }
    : pathname.startsWith("/practice") ? { label: "snippets", href: "/practice" }
    : { label: "whoami", href: "/about" };

  return (
    <>
      <a href={pathname.startsWith("/practice") ? "#practice-content" : "#main-content"} className={styles.skip}>跳到内容</a>
      {!isHome && (
        <header className={styles.header}>
          <nav aria-label="主导航" lang="en">
            <Link href="/">elemen</Link><span className={styles.slash} aria-hidden="true">/</span><Link href={section.href}>{section.label}.</Link>
          </nav>
        </header>
      )}
      <AnimatedThemeToggler theme={mounted && resolvedTheme === "dark" ? "dark" : "light"} onThemeChange={setTheme} aria-label="切换主题" title="切换主题" className={`${styles.theme} ${isHome ? styles.homeTheme : ""}`} />
      <button type="button" className={styles.cardToggle} data-upside="control" onClick={() => cardRef.current?.showModal()} aria-haspopup="dialog" aria-controls="profile-card" lang="en">h-card</button>
      <dialog ref={cardRef} id="profile-card" className={styles.card} data-upside="panel" aria-labelledby="profile-card-title" onClick={(event) => { if (event.target === event.currentTarget) cardRef.current?.close(); }}>
        <article className={styles.cardContent}>
          <button type="button" className={styles.close} aria-label="关闭个人名片" onClick={() => cardRef.current?.close()} autoFocus><X size={18} aria-hidden="true" /></button>
          <div className={styles.identity}>
            {PROFILE.avatar && <Image src={PROFILE.avatar} alt={PROFILE.name} width={64} height={64} className={styles.avatar} />}
            <div><h2 id="profile-card-title">{PROFILE.name}</h2><Link href="/about" onClick={() => cardRef.current?.close()}>elemen 的乌托邦</Link></div>
          </div>
          <p className={styles.bio}>前端开发者，正在学习 AI 和全栈开发。</p>
          <p className={styles.contact}><MapPin size={16} aria-hidden="true" />{PROFILE.location}</p>
          <p className={styles.contact}><Mail size={16} aria-hidden="true" /><a href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a></p>
          <div className={styles.cardLinks} lang="en"><a href="https://github.com/404ll" target="_blank" rel="noreferrer">github</a><a href={`mailto:${PROFILE.email}`}>email</a><Link href="/about" onClick={() => cardRef.current?.close()}>whoami</Link></div>
        </article>
      </dialog>
    </>
  );
}
