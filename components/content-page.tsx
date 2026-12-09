import type { ReactNode } from "react";
import InteriorHeader from "@/components/interior-header";

type ContentPageProps = {
  label: string;
  title: string;
  children: ReactNode;
};

export default function ContentPage({
  label,
  title,
  children,
}: ContentPageProps) {
  return (
    <main className="overflow-hidden bg-paper">
      <InteriorHeader label="Site navigation" />
      <section className="min-h-[580px] px-[7%] py-[70px] max-md:py-14.5">
        <p className="text-[9px] tracking-[.12em] text-purple">{label}</p>
        <h1 className="mb-7 mt-4.5 font-display text-[clamp(64px,8vw,112px)] font-normal leading-[.84] tracking-[-.075em] max-md:text-[clamp(54px,14vw,72px)]">
          {title}
        </h1>
        <div className="max-w-190 text-base leading-[1.7]">{children}</div>
      </section>
    </main>
  );
}
