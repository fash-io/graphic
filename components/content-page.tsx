import type { ReactNode } from "react";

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
      <section className="min-h-145 px-[7%] py-17.5 max-md:py-14.5">
        <p className="text-[9px] tracking-[.12em] text-purple">{label}</p>
        <h1 className="mb-7 mt-4.5 font-display text-[clamp(64px,8vw,112px)] font-normal leading-[.84] tracking-[-.075em] max-md:text-[clamp(54px,14vw,72px)]">
          {title}
        </h1>
        <div className="max-w-190 text-base leading-[1.7]">{children}</div>
      </section>
    </main>
  );
}
