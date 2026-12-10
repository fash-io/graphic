import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function BrandStory() {
  return (
    <section className="grid min-h-155 grid-cols-[40%_60%] bg-ink text-paper max-md:min-h-142.5 max-md:grid-cols-[28%_72%]">
      <div className="grid place-items-center border-r border-[#3a3a3a] font-display text-[clamp(180px,24vw,340px)] leading-0 tracking-[-.12em] max-md:flex max-md:justify-center max-md:text-[74px] max-md:tracking-[-.08em] max-md:[writing-mode:vertical-rl]">
        G
        <span className="-translate-y-2.5 text-purple max-md:translate-y-0">#</span>
      </div>
      <div className="flex flex-col justify-center px-[10%] py-17.5 max-md:px-[8%] max-md:py-13.75">
        <p className="mb-5.5 text-[10px] font-bold uppercase tracking-[0.16em]">
          THE IDEA
        </p>
        <h2 className="mb-8 font-display text-[clamp(58px,7vw,104px)] font-normal leading-[.88] tracking-[-.07em] max-md:text-[clamp(44px,12.5vw,62px)]">
          The world is
          <br />
          the designer.
        </h2>
        <p className="mb-8.5 max-w-150 text-[clamp(17px,1.5vw,21px)] leading-[1.55] text-[#d8d6cf] max-md:text-[15px]">
          We bring interesting ideas and original artwork together, then turn
          them into tees worth wearing. Different artists. Different
          perspectives. Not another plain tee.
        </p>
        <Link
          href="/creators"
          className="inline-flex items-center gap-2 self-start border-b border-current pb-1.25 text-[11px] uppercase tracking-[.08em]"
        >
          Meet the creators <ArrowRight size={16} />
        </Link>
      </div>
    </section>
  );
}
