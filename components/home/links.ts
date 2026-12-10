import type { DoodleName } from "@/components/ui/DoodleIcon";

// 首页只放一级入口，文章分类收在博客里。
export const HOME_LINKS: { label: string; title: string; href: string; icon: DoodleName; color: "green" | "blue" | "aqua" | "olive" | "orange" | "yellow" }[] = [
  { label: "whoami", title: "关于我", href: "/about", icon: "whoami", color: "green" },
  { label: "blog", title: "全部文章", href: "/blog", icon: "blog", color: "blue" },
  { label: "projects", title: "我的项目", href: "/projects", icon: "projects", color: "aqua" },
  { label: "snippets", title: "代码片段与练习", href: "/practice", icon: "snippets", color: "orange" },
  { label: "Mystar", title: "GitHub 仓库收藏", href: "/mystar", icon: "mystar", color: "yellow" },
  { label: "playground", title: "有趣的小玩意", href: "/playground", icon: "playground", color: "orange" },
];
