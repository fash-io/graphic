"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

export function ScrollToTop() {
  const pathname = usePathname();
  const previousPathname = useRef(pathname);
  const isHistoryNavigation = useRef(false);

  useEffect(() => {
    const onPopState = () => {
      isHistoryNavigation.current = true;
      window.setTimeout(() => {
        isHistoryNavigation.current = false;
      }, 100);
    };

    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useEffect(() => {
    if (previousPathname.current === pathname) return;
    previousPathname.current = pathname;

    if (isHistoryNavigation.current) {
      isHistoryNavigation.current = false;
      return;
    }

    const root = document.documentElement;
    const previousBehavior = root.style.scrollBehavior;
    root.style.scrollBehavior = "auto";

    const scrollTop = () =>
      window.scrollTo({ top: 0, left: 0, behavior: "auto" });

    scrollTop();
    window.requestAnimationFrame(() => {
      scrollTop();
      window.requestAnimationFrame(() => {
        root.style.scrollBehavior = previousBehavior;
      });
    });
  }, [pathname]);

  return null;
}
