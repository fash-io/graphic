"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowRight } from "@/components/icons";

export function SubmitCta() {
  const pathname = usePathname();
  const [homeReady, setHomeReady] = useState(false);
  const isSubmitPage = pathname === "/submit" || pathname.startsWith("/submit/");

  useEffect(() => {
    if (pathname !== "/") {
      setHomeReady(false);
      return;
    }

    setHomeReady(false);
    const target = document.getElementById("home-send-artwork");
    if (!target) return;

    const checkPosition = () => {
      if (target.getBoundingClientRect().bottom <= 0) {
        setHomeReady(true);
      }
    };

    checkPosition();
    window.addEventListener("scroll", checkPosition, { passive: true });
    window.addEventListener("resize", checkPosition);

    return () => {
      window.removeEventListener("scroll", checkPosition);
      window.removeEventListener("resize", checkPosition);
    };
  }, [pathname]);

  if (isSubmitPage || (pathname === "/" && !homeReady)) {
    return null;
  }

  return (
    <Link href="/submit" className="submit-float">
      <span>Submit artwork</span>
      <ArrowRight className="h-[1.1rem] w-[1.1rem]" />
    </Link>
  );
}
