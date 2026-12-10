"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import { usePathname } from "next/navigation";

export default function PageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const contentRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const content = contentRef.current;
    if (!content?.animate || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const animation = content.animate([
      { opacity: .35, transform: "translateY(6px)" },
      { opacity: 1, transform: "none" },
    ], { duration: 220, easing: "cubic-bezier(.22, .61, .36, 1)" });
    return () => animation.cancel();
  }, [pathname]);

  return <div ref={contentRef} data-page-transition="">{children}</div>;
}
