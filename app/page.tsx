import { CtaBand } from "@/components/cta-band";
import { HomeCover, HomeTitle } from "@/components/home/hero";
import { Manifesto, Wall, Workflow } from "@/components/home/sections";

export default function Page() {
  return (
    <>
      <HomeCover />
      <HomeTitle />
      <Manifesto />
      <Wall />
      <Workflow />
      <div className="pt-20 lg:pt-32">
        {/* <CtaBand
          lines={["Submissions", "are open", "for VOL. 001."]}
          buttonLabel="Send your artwork"
          href="/submit"
          note="One design per ticket. Rolling until full; February 27 is the target."
        /> */}
      </div>
    </>
  );
}
